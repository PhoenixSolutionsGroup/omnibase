package migrations

import (
	"archive/zip"
	"bufio"
	"bytes"
	"context"
	"encoding/json"
	"errors"
	"fmt"
	"io"
	"net/url"
	"os"
	"os/exec"
	"path/filepath"
	"strconv"
	"strings"
	"time"

	"github.com/jackc/pgx/v5"
)

const (
	RevisionsSchema         = "migrations"
	PlatformRevisionsSchema = "migrations_platform"
	dirFormat               = "golang-migrate"
	maxFileSize             = 16 << 20
	maxTotalSize            = 128 << 20
)

var (
	ErrInvalidUpload  = errors.New("invalid migrations upload")
	ErrConflict       = errors.New("migration conflict")
	ErrLegacyDirty    = fmt.Errorf("%w: legacy golang-migrate history is dirty", ErrConflict)
	ErrBaselineAbsent = fmt.Errorf("%w: legacy migration version is missing from the upload", ErrConflict)
	ErrBaselineDirty  = fmt.Errorf("%w: cannot roll back past the Atlas baseline", ErrConflict)
)

type CommandError struct {
	Args   []string
	Err    error
	Stdout string
	Stderr string
}

func (e *CommandError) Error() string {
	msg := strings.TrimSpace(e.Stderr)
	if msg == "" {
		msg = strings.TrimSpace(e.Stdout)
	}
	if msg == "" {
		msg = e.Err.Error()
	}
	return msg
}

func (e *CommandError) Unwrap() error { return e.Err }

type Migration struct {
	Version  string
	Name     string
	UpFile   string
	DownFile string
	HasDown  bool
}

type Upload struct {
	Dir   string
	Files []Migration
	Sum   map[string]string
	clean func()
}

func (u *Upload) Close() {
	if u.clean != nil {
		u.clean()
	}
}

func (u *Upload) Find(version string) (Migration, bool) {
	for _, m := range u.Files {
		if m.Version == version {
			return m, true
		}
	}
	return Migration{}, false
}

func (u *Upload) dirURL() string {
	v := url.URL{Scheme: "file", Path: u.Dir, RawQuery: "format=" + dirFormat}
	return v.String()
}

type Runner struct {
	Bin             string
	DSN             string
	RevisionsSchema string
}

func (r Runner) revisionsSchema() string {
	if r.RevisionsSchema == "" {
		return RevisionsSchema
	}
	return r.RevisionsSchema
}

func (r Runner) revisionsTable() string {
	return pgx.Identifier{r.revisionsSchema(), "atlas_schema_revisions"}.Sanitize()
}

func (r Runner) baseSchemaMarkers() []string {
	markers := []string{
		"public._migrations",
		"migrations.init_migrations",
		`public."migrations.init_migrations"`,
	}
	if r.revisionsSchema() != PlatformRevisionsSchema {
		markers = append(markers, pgx.Identifier{PlatformRevisionsSchema, "atlas_schema_revisions"}.Sanitize())
	}
	return markers
}

func (r Runner) Apply(ctx context.Context, upload *Upload, baseline string, allowDirty bool) (*ApplyResult, error) {
	args := []string{
		"migrate", "apply",
		"--dir", upload.dirURL(),
		"--url", r.DSN,
		"--revisions-schema", r.revisionsSchema(),
		"--exec-order", "linear",
		"--tx-mode", "file",
		"--format", "{{ json . }}",
	}
	if baseline != "" {
		args = append(args, "--baseline", baseline)
	} else if allowDirty {
		args = append(args, "--allow-dirty")
	}
	var (
		out []byte
		err error
	)
	for attempt := 1; attempt <= 5; attempt++ {
		out, err = r.run(ctx, args...)
		if err == nil || !transient(err) {
			break
		}
		select {
		case <-time.After(time.Duration(attempt) * time.Second):
		case <-ctx.Done():
			return nil, ctx.Err()
		}
	}
	var report applyReport
	if jsonErr := json.Unmarshal(out, &report); jsonErr != nil {
		if err != nil {
			return nil, classify(err)
		}
		return nil, fmt.Errorf("decode atlas apply: %w", jsonErr)
	}
	if err != nil {
		if report.Error != "" {
			return nil, classify(errors.New(report.Error))
		}
		return nil, classify(err)
	}
	if report.Error != "" {
		return nil, classify(errors.New(report.Error))
	}
	res := &ApplyResult{
		Current: report.Current,
		Target:  report.Target,
		Message: report.Message,
	}
	for _, f := range report.Applied {
		if f.Error != nil {
			return nil, classify(errors.New(f.Error.Text))
		}
		res.Applied = append(res.Applied, AppliedMigration{
			Version:     f.Version,
			Description: f.Description,
		})
	}
	return res, nil
}

func (r Runner) Status(ctx context.Context, upload *Upload) (*StatusResult, error) {
	args := []string{
		"migrate", "status",
		"--dir", upload.dirURL(),
		"--url", r.DSN,
		"--revisions-schema", r.revisionsSchema(),
		"--format", "{{ json . }}",
	}
	out, err := r.run(ctx, args...)
	if err != nil {
		return nil, classify(err)
	}
	var report statusReport
	if err := json.Unmarshal(out, &report); err != nil {
		return nil, fmt.Errorf("decode atlas status: %w", err)
	}
	res := &StatusResult{
		Status:  report.Status,
		Current: report.Current,
		Next:    report.Next,
		Error:   report.Error,
	}
	for _, f := range report.Applied {
		res.Applied = append(res.Applied, AppliedMigration{
			Version:     f.Version,
			Description: f.Description,
			Type:        f.Type,
			Applied:     f.Applied,
			Total:       f.Total,
			ExecutedAt:  f.ExecutedAt,
			Error:       f.Error,
		})
	}
	for _, f := range report.OutOfOrder {
		res.OutOfOrder = append(res.OutOfOrder, PendingMigration{Version: f.Version, Description: f.Description})
	}
	for _, f := range report.Pending {
		res.Pending = append(res.Pending, PendingMigration{Version: f.Version, Description: f.Description})
	}
	return res, nil
}

func (r Runner) Down(ctx context.Context, upload *Upload, state *State, steps int) (*DownResult, error) {
	start := len(state.Atlas) - steps
	if start < 0 {
		return nil, ErrBaselineDirty
	}
	reverted := state.Atlas[start:]
	conn, err := pgx.Connect(ctx, r.DSN)
	if err != nil {
		return nil, fmt.Errorf("connect direct database: %w", err)
	}
	defer conn.Close(ctx)

	res := &DownResult{}
	for i := len(reverted) - 1; i >= 0; i-- {
		rev := reverted[i]
		if rev.Type&1 != 0 {
			return nil, ErrBaselineDirty
		}
		if rev.Total > 0 && rev.Applied != rev.Total {
			return nil, fmt.Errorf("%w: migration %s is partially applied", ErrConflict, rev.Version)
		}
		m, ok := upload.Find(rev.Version)
		if !ok {
			return nil, fmt.Errorf("%w: migration %s is missing from the upload", ErrConflict, rev.Version)
		}
		if !m.HasDown {
			return nil, fmt.Errorf("%w: migration %s has no down.sql", ErrConflict, rev.Version)
		}
		down, err := os.ReadFile(filepath.Join(upload.Dir, m.DownFile))
		if err != nil {
			return nil, fmt.Errorf("read %s: %w", m.DownFile, err)
		}
		tx, err := conn.Begin(ctx)
		if err != nil {
			return nil, fmt.Errorf("begin rollback of %s: %w", rev.Version, err)
		}
		if len(bytes.TrimSpace(down)) > 0 {
			if _, err := tx.Exec(ctx, string(down), pgx.QueryExecModeSimpleProtocol); err != nil {
				_ = tx.Rollback(ctx)
				return nil, fmt.Errorf("rollback %s: %w", rev.Version, err)
			}
		}
		if _, err := tx.Exec(ctx, `DELETE FROM `+r.revisionsTable()+` WHERE version = $1`, rev.Version); err != nil {
			_ = tx.Rollback(ctx)
			return nil, fmt.Errorf("delete revision %s: %w", rev.Version, err)
		}
		if err := tx.Commit(ctx); err != nil {
			return nil, fmt.Errorf("commit rollback of %s: %w", rev.Version, err)
		}
		res.Reverted = append(res.Reverted, rev.Version)
	}
	res.Total = len(res.Reverted)
	return res, nil
}

func (r Runner) Hash(ctx context.Context, upload *Upload) error {
	if _, err := r.run(ctx, "migrate", "hash", "--dir", upload.dirURL()); err != nil {
		return classify(err)
	}
	sum, err := readSum(filepath.Join(upload.Dir, "atlas.sum"))
	if err != nil {
		return fmt.Errorf("%w: read atlas.sum: %v", ErrInvalidUpload, err)
	}
	upload.Sum = sum
	return nil
}

func (r Runner) Validate(ctx context.Context, upload *Upload) error {
	if _, err := r.run(ctx, "migrate", "validate", "--dir", upload.dirURL()); err != nil {
		return classify(err)
	}
	return nil
}

type State struct {
	LegacyExists bool
	LegacyDirty  bool
	LegacyVer    int64
	Atlas        []Revision
	BaseSchema   bool
}

func (r Runner) Inspect(ctx context.Context) (*State, error) {
	conn, err := pgx.Connect(ctx, r.DSN)
	if err != nil {
		return nil, fmt.Errorf("connect direct database: %w", err)
	}
	defer conn.Close(ctx)

	st := &State{}
	var exists bool
	if r.revisionsSchema() == RevisionsSchema {
		var legacyTable string
		if err := conn.QueryRow(ctx, `SELECT to_regclass('migrations.schema_migrations') IS NOT NULL`).Scan(&exists); err != nil {
			return nil, err
		}
		if exists {
			legacyTable = "migrations.schema_migrations"
		} else if err := conn.QueryRow(ctx, `SELECT to_regclass('public."migrations.schema_migrations"') IS NOT NULL`).Scan(&exists); err != nil {
			return nil, err
		} else if exists {
			legacyTable = `public."migrations.schema_migrations"`
		}
		st.LegacyExists = legacyTable != ""
		if st.LegacyExists {
			err := conn.QueryRow(ctx, `SELECT version, dirty FROM `+legacyTable+` ORDER BY version DESC LIMIT 1`).Scan(&st.LegacyVer, &st.LegacyDirty)
			if err != nil && !errors.Is(err, pgx.ErrNoRows) {
				return nil, err
			}
		}
	}

	if err := conn.QueryRow(ctx, `SELECT coalesce(bool_or(to_regclass(m) IS NOT NULL), false) FROM unnest($1::text[]) AS m`, r.baseSchemaMarkers()).Scan(&st.BaseSchema); err != nil {
		return nil, err
	}

	if err := conn.QueryRow(ctx, `SELECT to_regclass($1) IS NOT NULL`, r.revisionsSchema()+".atlas_schema_revisions").Scan(&exists); err != nil {
		return nil, err
	}
	if !exists {
		return st, nil
	}
	rows, err := conn.Query(ctx, `SELECT version, description, type, applied, total, executed_at, coalesce(error, ''), hash FROM `+r.revisionsTable()+` WHERE version <> '.atlas_cloud_identifier' ORDER BY version`)
	if err != nil {
		return nil, err
	}
	defer rows.Close()
	for rows.Next() {
		var (
			rev Revision
			typ int
		)
		if err := rows.Scan(&rev.Version, &rev.Description, &typ, &rev.Applied, &rev.Total, &rev.ExecutedAt, &rev.Error, &rev.Hash); err != nil {
			return nil, err
		}
		rev.Type = typ
		st.Atlas = append(st.Atlas, rev)
	}
	return st, rows.Err()
}

func CheckChecksums(st *State, upload *Upload) error {
	for _, rev := range st.Atlas {
		if rev.Hash == "" {
			continue
		}
		m, ok := upload.Find(rev.Version)
		if !ok {
			return fmt.Errorf("%w: applied migration %s is missing from the upload", ErrConflict, rev.Version)
		}
		sum, ok := upload.Sum[m.UpFile]
		if !ok || sum != rev.Hash {
			return fmt.Errorf("%w: migration %s changed after it was applied", ErrConflict, rev.Version)
		}
	}
	return nil
}

func FirstRun(st *State, upload *Upload) (baseline string, allowDirty bool, err error) {
	if len(st.Atlas) > 0 {
		return "", false, nil
	}
	if st.LegacyExists {
		if st.LegacyDirty {
			return "", false, ErrLegacyDirty
		}
		if st.LegacyVer > 0 {
			version := strconv.FormatInt(st.LegacyVer, 10)
			if _, ok := upload.Find(version); !ok {
				return "", false, fmt.Errorf("%w: %s", ErrBaselineAbsent, version)
			}
			return version, false, nil
		}
	}
	if st.BaseSchema {
		return "", true, nil
	}
	return "", false, nil
}

func Prepare(zipFile io.Reader) (*Upload, error) {
	tmpZip, err := os.CreateTemp("", "migrations-*.zip")
	if err != nil {
		return nil, fmt.Errorf("%w: %v", ErrInvalidUpload, err)
	}
	cleanupZip := func() {
		_ = tmpZip.Close()
		_ = os.Remove(tmpZip.Name())
	}
	if _, err := io.Copy(tmpZip, zipFile); err != nil {
		cleanupZip()
		return nil, fmt.Errorf("%w: %v", ErrInvalidUpload, err)
	}
	if err := tmpZip.Close(); err != nil {
		cleanupZip()
		return nil, fmt.Errorf("%w: %v", ErrInvalidUpload, err)
	}
	reader, err := zip.OpenReader(tmpZip.Name())
	if err != nil {
		cleanupZip()
		return nil, fmt.Errorf("%w: open zip: %v", ErrInvalidUpload, err)
	}
	dir, err := os.MkdirTemp("", "migrations-*")
	if err != nil {
		_ = reader.Close()
		cleanupZip()
		return nil, fmt.Errorf("%w: %v", ErrInvalidUpload, err)
	}
	cleanup := func() {
		_ = reader.Close()
		_ = os.RemoveAll(dir)
		cleanupZip()
	}

	type entry struct {
		version string
		name    string
		up      []byte
		down    []byte
		hasUp   bool
		hasDown bool
	}
	entries := map[string]*entry{}
	versions := map[string]string{}
	var (
		versionWidth int
		total        int64
	)
	for _, f := range reader.File {
		if f.FileInfo().IsDir() {
			continue
		}
		name := strings.TrimPrefix(f.Name, "./")
		clean := filepath.ToSlash(filepath.Clean(name))
		if clean != name || strings.HasPrefix(clean, "../") || clean == ".." || strings.HasPrefix(clean, "/") || strings.Contains(clean, `\`) {
			cleanup()
			return nil, fmt.Errorf("%w: unsafe path %q", ErrInvalidUpload, f.Name)
		}
		parts := strings.Split(clean, "/")
		if len(parts) != 2 {
			cleanup()
			return nil, fmt.Errorf("%w: unexpected file %q", ErrInvalidUpload, f.Name)
		}
		dirName, base := parts[0], parts[1]
		if base != "migration.sql" && base != "down.sql" {
			cleanup()
			return nil, fmt.Errorf("%w: unexpected file %q", ErrInvalidUpload, f.Name)
		}
		version, desc, ok := strings.Cut(dirName, "_")
		if !ok || !digits(version) || desc == "" {
			cleanup()
			return nil, fmt.Errorf("%w: invalid migration directory %q", ErrInvalidUpload, dirName)
		}
		if versionWidth == 0 {
			versionWidth = len(version)
		} else if len(version) != versionWidth {
			cleanup()
			return nil, fmt.Errorf("%w: migration version widths differ (%q)", ErrInvalidUpload, version)
		}
		rc, err := f.Open()
		if err != nil {
			cleanup()
			return nil, fmt.Errorf("%w: open %q: %v", ErrInvalidUpload, f.Name, err)
		}
		content, err := io.ReadAll(io.LimitReader(rc, maxFileSize+1))
		_ = rc.Close()
		if err != nil {
			cleanup()
			return nil, fmt.Errorf("%w: read %q: %v", ErrInvalidUpload, f.Name, err)
		}
		if len(content) > maxFileSize {
			cleanup()
			return nil, fmt.Errorf("%w: file %q exceeds %d bytes", ErrInvalidUpload, f.Name, maxFileSize)
		}
		total += int64(len(content))
		if total > maxTotalSize {
			cleanup()
			return nil, fmt.Errorf("%w: upload exceeds %d bytes", ErrInvalidUpload, maxTotalSize)
		}
		e := entries[dirName]
		if e == nil {
			if other, ok := versions[version]; ok {
				cleanup()
				return nil, fmt.Errorf("%w: duplicate migration version %s (%s and %s)", ErrInvalidUpload, version, other, dirName)
			}
			versions[version] = dirName
			e = &entry{version: version, name: desc}
			entries[dirName] = e
		}
		if base == "migration.sql" {
			if e.hasUp {
				cleanup()
				return nil, fmt.Errorf("%w: duplicate migration.sql for %s", ErrInvalidUpload, dirName)
			}
			e.up = content
			e.hasUp = true
		} else {
			if e.hasDown {
				cleanup()
				return nil, fmt.Errorf("%w: duplicate down.sql for %s", ErrInvalidUpload, dirName)
			}
			e.down = content
			e.hasDown = true
		}
	}
	if len(entries) == 0 {
		cleanup()
		return nil, fmt.Errorf("%w: no migrations found", ErrInvalidUpload)
	}

	upload := &Upload{Dir: dir, clean: cleanup}
	for dirName, e := range entries {
		if !e.hasUp {
			cleanup()
			return nil, fmt.Errorf("%w: %s has no migration.sql", ErrInvalidUpload, dirName)
		}
		m := Migration{
			Version:  e.version,
			Name:     e.name,
			UpFile:   dirName + ".up.sql",
			DownFile: dirName + ".down.sql",
			HasDown:  e.hasDown,
		}
		if err := os.WriteFile(filepath.Join(dir, m.UpFile), e.up, 0644); err != nil {
			cleanup()
			return nil, fmt.Errorf("%w: write %s: %v", ErrInvalidUpload, m.UpFile, err)
		}
		if e.hasDown {
			if err := os.WriteFile(filepath.Join(dir, m.DownFile), e.down, 0644); err != nil {
				cleanup()
				return nil, fmt.Errorf("%w: write %s: %v", ErrInvalidUpload, m.DownFile, err)
			}
		}
		upload.Files = append(upload.Files, m)
	}
	sortUpload(upload.Files)
	upload.clean = cleanup
	return upload, nil
}

type AppliedMigration struct {
	Version     string    `json:"version"`
	Description string    `json:"description"`
	Type        string    `json:"type"`
	Applied     int       `json:"applied"`
	Total       int       `json:"total"`
	ExecutedAt  time.Time `json:"executed_at,omitempty"`
	Error       string    `json:"error,omitempty"`
}

type PendingMigration struct {
	Version     string `json:"version"`
	Description string `json:"description"`
}

type StatusResult struct {
	Status     string             `json:"status"`
	Current    string             `json:"current,omitempty"`
	Next       string             `json:"next,omitempty"`
	Baseline   string             `json:"baseline,omitempty"`
	Applied    []AppliedMigration `json:"applied"`
	Pending    []PendingMigration `json:"pending"`
	OutOfOrder []PendingMigration `json:"out_of_order,omitempty"`
	Error      string             `json:"error,omitempty"`
}

type ApplyResult struct {
	Current string
	Target  string
	Message string
	Applied []AppliedMigration
}

type DownResult struct {
	Total    int
	Reverted []string
}

type Revision struct {
	Version     string
	Description string
	Type        int
	Applied     int
	Total       int
	ExecutedAt  time.Time
	Error       string
	Hash        string
}

type applyReport struct {
	Applied []struct {
		Name        string     `json:"Name"`
		Version     string     `json:"Version"`
		Description string     `json:"Description"`
		Error       *stmtError `json:"Error"`
	} `json:"Applied"`
	Current string `json:"Current"`
	Target  string `json:"Target"`
	Error   string `json:"Error"`
	Message string `json:"Message"`
}

type stmtError struct {
	Stmt string `json:"Stmt"`
	Text string `json:"Text"`
}

type statusReport struct {
	OutOfOrder []fileReport `json:"OutOfOrder"`
	Pending    []fileReport `json:"Pending"`
	Applied    []struct {
		Version     string    `json:"Version"`
		Description string    `json:"Description"`
		Type        string    `json:"Type"`
		Applied     int       `json:"Applied"`
		Total       int       `json:"Total"`
		ExecutedAt  time.Time `json:"ExecutedAt"`
		Error       string    `json:"Error"`
	} `json:"Applied"`
	Current string `json:"Current"`
	Next    string `json:"Next"`
	Status  string `json:"Status"`
	Error   string `json:"Error"`
}

type fileReport struct {
	Version     string `json:"Version"`
	Description string `json:"Description"`
}

func (r Runner) run(ctx context.Context, args ...string) ([]byte, error) {
	cmd := exec.CommandContext(ctx, r.Bin, args...)
	var stdout, stderr bytes.Buffer
	cmd.Stdout = &stdout
	cmd.Stderr = &stderr
	if err := cmd.Run(); err != nil {
		return stdout.Bytes(), &CommandError{Args: args, Err: err, Stdout: stdout.String(), Stderr: stderr.String()}
	}
	return stdout.Bytes(), nil
}

func readSum(path string) (map[string]string, error) {
	f, err := os.Open(path)
	if err != nil {
		return nil, err
	}
	defer f.Close()
	sum := map[string]string{}
	sc := bufio.NewScanner(f)
	first := true
	for sc.Scan() {
		if first {
			first = false
			continue
		}
		parts := strings.SplitN(sc.Text(), " ", 2)
		if len(parts) != 2 {
			return nil, fmt.Errorf("invalid atlas.sum line %q", sc.Text())
		}
		sum[parts[0]] = strings.TrimPrefix(parts[1], "h1:")
	}
	return sum, sc.Err()
}

func transient(err error) bool {
	msg := strings.ToLower(err.Error())
	for _, fragment := range []string{"57p01", "08p01", "connection reset", "broken pipe", "server closed the connection"} {
		if strings.Contains(msg, fragment) {
			return true
		}
	}
	return false
}

func classify(err error) error {
	if err == nil {
		return nil
	}
	msg := strings.ToLower(err.Error())
	switch {
	case strings.Contains(msg, "checksum"):
		return fmt.Errorf("%w: %v", ErrConflict, err)
	case strings.Contains(msg, "out of order"):
		return fmt.Errorf("%w: %v", ErrConflict, err)
	case strings.Contains(msg, "not clean") || strings.Contains(msg, "allow-dirty") || strings.Contains(msg, "baseline"):
		return fmt.Errorf("%w: %v", ErrConflict, err)
	case strings.Contains(msg, "dirty"):
		return fmt.Errorf("%w: %v", ErrConflict, err)
	default:
		return err
	}
}

func digits(s string) bool {
	if s == "" {
		return false
	}
	for _, r := range s {
		if r < '0' || r > '9' {
			return false
		}
	}
	return true
}

func sortUpload(files []Migration) {
	for i := 1; i < len(files); i++ {
		for j := i; j > 0 && files[j].Version < files[j-1].Version; j-- {
			files[j], files[j-1] = files[j-1], files[j]
		}
	}
}
