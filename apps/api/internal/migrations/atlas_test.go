package migrations

import (
	"archive/zip"
	"bytes"
	"errors"
	"os"
	"path/filepath"
	"strings"
	"testing"

	"github.com/stretchr/testify/require"
)

func zipFiles(t *testing.T, files map[string]string) *bytes.Reader {
	t.Helper()
	var buf bytes.Buffer
	w := zip.NewWriter(&buf)
	for name, content := range files {
		f, err := w.Create(name)
		require.NoError(t, err)
		_, err = f.Write([]byte(content))
		require.NoError(t, err)
	}
	require.NoError(t, w.Close())
	return bytes.NewReader(buf.Bytes())
}

func TestPrepareWritesGolangMigrateFiles(t *testing.T) {
	upload, err := Prepare(zipFiles(t, map[string]string{
		"100_init/migration.sql": "CREATE TABLE a (id int);\n",
		"100_init/down.sql":      "DROP TABLE a;\n",
		"200_next/migration.sql": "CREATE TABLE b (id int);\n",
	}))
	require.NoError(t, err)
	defer upload.Close()

	require.Equal(t, []Migration{
		{Version: "100", Name: "init", UpFile: "100_init.up.sql", DownFile: "100_init.down.sql", HasDown: true},
		{Version: "200", Name: "next", UpFile: "200_next.up.sql", DownFile: "200_next.down.sql"},
	}, upload.Files)
	up, err := os.ReadFile(filepath.Join(upload.Dir, "100_init.up.sql"))
	require.NoError(t, err)
	require.Equal(t, "CREATE TABLE a (id int);\n", string(up))
	down, err := os.ReadFile(filepath.Join(upload.Dir, "100_init.down.sql"))
	require.NoError(t, err)
	require.Equal(t, "DROP TABLE a;\n", string(down))
}

func TestPrepareRejectsUnsafePaths(t *testing.T) {
	cases := []string{
		"../100_init/migration.sql",
		"/100_init/migration.sql",
		"100_init/../migration.sql",
		"100_init\\migration.sql",
	}
	for _, name := range cases {
		t.Run(name, func(t *testing.T) {
			_, err := Prepare(zipFiles(t, map[string]string{name: "SELECT 1;"}))
			require.ErrorIs(t, err, ErrInvalidUpload)
		})
	}
}

func TestPrepareRejectsUnknownFiles(t *testing.T) {
	_, err := Prepare(zipFiles(t, map[string]string{
		"100_init/migration.sql": "SELECT 1;",
		"100_init/seed.sql":      "SELECT 2;",
	}))
	require.ErrorIs(t, err, ErrInvalidUpload)
}

func TestPrepareRejectsMissingUpFile(t *testing.T) {
	_, err := Prepare(zipFiles(t, map[string]string{
		"100_init/down.sql": "SELECT 1;",
	}))
	require.ErrorIs(t, err, ErrInvalidUpload)
}

func TestPrepareRejectsDuplicateVersion(t *testing.T) {
	_, err := Prepare(zipFiles(t, map[string]string{
		"100_a/migration.sql": "SELECT 1;",
		"100_b/migration.sql": "SELECT 2;",
	}))
	require.ErrorIs(t, err, ErrInvalidUpload)
}

func TestPrepareRejectsMixedVersionWidths(t *testing.T) {
	_, err := Prepare(zipFiles(t, map[string]string{
		"1_a/migration.sql":  "SELECT 1;",
		"10_b/migration.sql": "SELECT 2;",
	}))
	require.ErrorIs(t, err, ErrInvalidUpload)
}

func TestFirstRunSelectsLegacyBaseline(t *testing.T) {
	upload := &Upload{Files: []Migration{
		{Version: "100"},
		{Version: "200"},
	}}
	baseline, allowDirty, err := FirstRun(&State{
		LegacyExists: true,
		LegacyVer:    100,
	}, upload)
	require.NoError(t, err)
	require.Equal(t, "100", baseline)
	require.False(t, allowDirty)
}

func TestFirstRunRejectsDirtyLegacy(t *testing.T) {
	upload := &Upload{Files: []Migration{{Version: "100"}}}
	_, _, err := FirstRun(&State{
		LegacyExists: true,
		LegacyDirty:  true,
		LegacyVer:    100,
	}, upload)
	require.ErrorIs(t, err, ErrLegacyDirty)
}

func TestFirstRunRejectsMissingLegacyVersion(t *testing.T) {
	upload := &Upload{Files: []Migration{{Version: "100"}}}
	_, _, err := FirstRun(&State{
		LegacyExists: true,
		LegacyVer:    200,
	}, upload)
	require.ErrorIs(t, err, ErrBaselineAbsent)
}

func TestFirstRunAllowsDirtyPlatformSchema(t *testing.T) {
	upload := &Upload{Files: []Migration{{Version: "100"}}}
	baseline, allowDirty, err := FirstRun(&State{BaseSchema: true}, upload)
	require.NoError(t, err)
	require.Empty(t, baseline)
	require.True(t, allowDirty)
}

func TestBaseSchemaMarkers_UserRunnerDetectsPlatformHistory(t *testing.T) {
	require.Contains(t, Runner{}.baseSchemaMarkers(), `"migrations_platform"."atlas_schema_revisions"`)
	require.Contains(t, Runner{RevisionsSchema: RevisionsSchema}.baseSchemaMarkers(), `"migrations_platform"."atlas_schema_revisions"`)
}

func TestBaseSchemaMarkers_PlatformRunnerIgnoresOwnHistory(t *testing.T) {
	markers := Runner{RevisionsSchema: PlatformRevisionsSchema}.baseSchemaMarkers()
	require.NotContains(t, markers, `"migrations_platform"."atlas_schema_revisions"`)
	require.Contains(t, markers, "migrations.init_migrations")
}

func TestFirstRunUsesExistingAtlasHistory(t *testing.T) {
	upload := &Upload{Files: []Migration{{Version: "100"}}}
	baseline, allowDirty, err := FirstRun(&State{
		LegacyExists: true,
		LegacyDirty:  true,
		Atlas:        []Revision{{Version: "100"}},
	}, upload)
	require.NoError(t, err)
	require.Empty(t, baseline)
	require.False(t, allowDirty)
}

func TestCheckChecksumsDetectsDrift(t *testing.T) {
	upload := &Upload{
		Files: []Migration{{Version: "100", UpFile: "100_init.up.sql"}},
		Sum:   map[string]string{"100_init.up.sql": "abc"},
	}
	require.NoError(t, CheckChecksums(&State{Atlas: []Revision{{Version: "100", Hash: "abc"}}}, upload))

	err := CheckChecksums(&State{Atlas: []Revision{{Version: "100", Hash: "changed"}}}, upload)
	require.True(t, errors.Is(err, ErrConflict))
	require.Contains(t, err.Error(), "changed after it was applied")
}

func TestCheckChecksumsIgnoresBaseline(t *testing.T) {
	upload := &Upload{Files: []Migration{{Version: "100", UpFile: "100_init.up.sql"}}}
	require.NoError(t, CheckChecksums(&State{Atlas: []Revision{{Version: "100"}}}, upload))
}

func TestCheckChecksumsRejectsMissingAppliedMigration(t *testing.T) {
	upload := &Upload{Files: []Migration{{Version: "200", UpFile: "200_next.up.sql"}}, Sum: map[string]string{"200_next.up.sql": "abc"}}
	err := CheckChecksums(&State{Atlas: []Revision{{Version: "100", Hash: "abc"}}}, upload)
	require.True(t, errors.Is(err, ErrConflict))
	require.True(t, strings.Contains(err.Error(), "missing from the upload"))
}
