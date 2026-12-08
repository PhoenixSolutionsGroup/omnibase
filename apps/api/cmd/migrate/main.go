package main

import (
	"context"
	"encoding/json"
	"errors"
	"flag"
	"fmt"
	"os"
	"os/exec"
	"path/filepath"
	"strings"
	"time"

	"api/internal/logger"
	"api/internal/migrations"
)

const defaultPlatformSchema = migrations.PlatformRevisionsSchema

func main() {
	if err := run(); err != nil {
		logger.Logger.Error("migrate failed", "error", err)
		os.Exit(1)
	}
}

func run() error {
	command := "apply"
	args := os.Args[1:]
	if len(args) > 0 && !strings.HasPrefix(args[0], "-") {
		command = args[0]
		args = args[1:]
	}

	switch command {
	case "apply", "up":
		return runApply(args)
	case "status":
		return runStatus(args)
	case "down":
		return runDown(args)
	case "validate":
		return runValidate(args)
	case "bootstrap":
		return runBootstrap(args)
	case "new":
		return runNew(args)
	case "help", "-h", "--help":
		usage()
		return nil
	default:
		return fmt.Errorf("unknown command %q", command)
	}
}

func usage() {
	fmt.Print(`Usage: migrate <command> [flags]

Commands:
  apply     Apply embedded platform migrations and bootstrap roles (default)
  status    Show applied and pending platform migrations
  down      Roll back the latest platform migrations
  validate  Validate the embedded migration set without a database
  bootstrap Provision auth/perm/authenticator roles
  new       Scaffold a new platform migration
  help      Show this message

Flags (apply/status/down):
  --url                 Direct Postgres DSN (never pgbouncer)
  --revisions-schema    Atlas revisions schema (default migrations_platform)
  --atlas               Path to the atlas binary

Bootstrap flags:
  --url                 Direct Postgres DSN (never pgbouncer)

Apply flags:
  --baseline            Baseline version instead of applying from empty
  --allow-dirty         Allow applying onto an existing schema
  --skip-bootstrap      Do not provision auth/perm/authenticator roles

Down flags:
  --steps               Number of migrations to roll back (default 1)
`)
}

func runApply(args []string) error {
	fs := flag.NewFlagSet("apply", flag.ContinueOnError)
	opts := addDBFlags(fs)
	baseline := fs.String("baseline", "", "baseline version")
	allowDirty := fs.Bool("allow-dirty", false, "allow applying onto an existing schema")
	skipBootstrap := fs.Bool("skip-bootstrap", false, "do not provision auth/perm/authenticator roles")
	if err := fs.Parse(args); err != nil {
		return err
	}

	runner, upload, cleanup, err := prepare(opts)
	if err != nil {
		return err
	}
	defer cleanup()

	ctx := context.Background()
	if err := runner.Hash(ctx, upload); err != nil {
		return err
	}
	if err := runner.Validate(ctx, upload); err != nil {
		return err
	}
	state, err := runner.Inspect(ctx)
	if err != nil {
		return err
	}
	if err := migrations.CheckChecksums(state, upload); err != nil {
		return err
	}
	if platformResetRequired(state, *baseline, *allowDirty) {
		return fmt.Errorf(
			"database already contains the platform schema but no %s history; reset the database (e.g. `omnibase migrate reset`) or pass --baseline/--allow-dirty",
			defaultPlatformSchema,
		)
	}

	firstBaseline, firstDirty, err := migrations.FirstRun(state, upload)
	if err != nil {
		return err
	}
	if *baseline == "" {
		*baseline = firstBaseline
	}
	if !*allowDirty {
		*allowDirty = firstDirty
	}

	result, err := runner.Apply(ctx, upload, *baseline, *allowDirty)
	if err != nil {
		return err
	}

	message := result.Message
	if message == "" {
		if len(result.Applied) == 0 {
			message = "No migrations to apply"
		} else {
			message = fmt.Sprintf("Applied %d migration(s)", len(result.Applied))
		}
	}
	logger.Logger.Info("platform migrations applied", "message", message, "current", result.Current, "target", result.Target)
	fmt.Println(message)

	if !*skipBootstrap {
		if err := bootstrapDatabase(ctx, runner.DSN, bootstrapConfigFromEnv()); err != nil {
			return err
		}
		logger.Logger.Info("database roles bootstrapped")
	}
	return nil
}

func platformResetRequired(state *migrations.State, baseline string, allowDirty bool) bool {
	return len(state.Atlas) == 0 && state.BaseSchema && baseline == "" && !allowDirty
}

func runStatus(args []string) error {
	fs := flag.NewFlagSet("status", flag.ContinueOnError)
	opts := addDBFlags(fs)
	if err := fs.Parse(args); err != nil {
		return err
	}

	runner, upload, cleanup, err := prepare(opts)
	if err != nil {
		return err
	}
	defer cleanup()

	ctx := context.Background()
	if err := runner.Hash(ctx, upload); err != nil {
		return err
	}
	if err := runner.Validate(ctx, upload); err != nil {
		return err
	}
	result, err := runner.Status(ctx, upload)
	if err != nil {
		return err
	}
	if result.Applied == nil {
		result.Applied = []migrations.AppliedMigration{}
	}
	if result.Pending == nil {
		result.Pending = []migrations.PendingMigration{}
	}
	out, err := json.MarshalIndent(result, "", "  ")
	if err != nil {
		return err
	}
	fmt.Println(string(out))
	return nil
}

func runDown(args []string) error {
	fs := flag.NewFlagSet("down", flag.ContinueOnError)
	opts := addDBFlags(fs)
	steps := fs.Int("steps", 1, "number of migrations to roll back")
	if err := fs.Parse(args); err != nil {
		return err
	}
	if *steps < 1 {
		return errors.New("steps must be a positive integer")
	}

	runner, upload, cleanup, err := prepare(opts)
	if err != nil {
		return err
	}
	defer cleanup()

	ctx := context.Background()
	if err := runner.Hash(ctx, upload); err != nil {
		return err
	}
	if err := runner.Validate(ctx, upload); err != nil {
		return err
	}
	state, err := runner.Inspect(ctx)
	if err != nil {
		return err
	}
	if err := migrations.CheckChecksums(state, upload); err != nil {
		return err
	}
	if len(state.Atlas) == 0 {
		return errors.New("no platform migrations have been applied")
	}
	result, err := runner.Down(ctx, upload, state, *steps)
	if err != nil {
		return err
	}
	fmt.Printf("Rolled back %d migration(s)\n", result.Total)
	return nil
}

func runValidate(args []string) error {
	fs := flag.NewFlagSet("validate", flag.ContinueOnError)
	opts := addDBFlags(fs)
	if err := fs.Parse(args); err != nil {
		return err
	}

	runner, upload, cleanup, err := prepare(opts)
	if err != nil {
		return err
	}
	defer cleanup()

	ctx := context.Background()
	if err := runner.Hash(ctx, upload); err != nil {
		return err
	}
	if err := runner.Validate(ctx, upload); err != nil {
		return err
	}
	fmt.Println("migrations valid")
	return nil
}

func runBootstrap(args []string) error {
	fs := flag.NewFlagSet("bootstrap", flag.ContinueOnError)
	url := fs.String("url", "", "direct Postgres DSN (defaults to OMNIBASE_DB_URL or DATABASE_URL)")
	if err := fs.Parse(args); err != nil {
		return err
	}
	dsn := resolveDSN(*url)
	if dsn == "" {
		return errors.New("database url is required")
	}
	if err := bootstrapDatabase(context.Background(), dsn, bootstrapConfigFromEnv()); err != nil {
		return err
	}
	fmt.Println("database roles bootstrapped")
	return nil
}

func runNew(args []string) error {
	fs := flag.NewFlagSet("new", flag.ContinueOnError)
	dir := fs.String("dir", filepath.Join("internal", "migrations", "sql"), "migration source directory")
	if err := fs.Parse(args); err != nil {
		return err
	}
	name := strings.TrimSpace(strings.Join(fs.Args(), "_"))
	if name == "" {
		return errors.New("migration name is required")
	}
	clean := sanitizeName(name)
	version := fmt.Sprintf("%d", time.Now().Unix())

	if err := os.MkdirAll(*dir, 0o755); err != nil {
		return err
	}
	base := filepath.Join(*dir, version+"_"+clean)
	if err := os.WriteFile(base+".up.sql", []byte("-- Migration: "+name+"\n"), 0o644); err != nil {
		return err
	}
	if err := os.WriteFile(base+".down.sql", []byte(""), 0o644); err != nil {
		return err
	}
	fmt.Println(base + ".up.sql")
	fmt.Println(base + ".down.sql")
	return nil
}

type dbFlags struct {
	url       *string
	schema    *string
	atlasPath *string
}

func addDBFlags(fs *flag.FlagSet) *dbFlags {
	return &dbFlags{
		url:       fs.String("url", "", "direct Postgres DSN (defaults to OMNIBASE_DB_URL or DATABASE_URL)"),
		schema:    fs.String("revisions-schema", defaultPlatformSchema, "Atlas revisions schema"),
		atlasPath: fs.String("atlas", "", "path to the atlas binary"),
	}
}

func prepare(opts *dbFlags) (migrations.Runner, *migrations.Upload, func(), error) {
	dsn := resolveDSN(*opts.url)
	schema := *opts.schema
	if schema == "" {
		schema = defaultPlatformSchema
	}
	runner := migrations.Runner{
		Bin:             atlasBinary(*opts.atlasPath),
		DSN:             dsn,
		RevisionsSchema: schema,
	}

	platform, err := migrations.Platform()
	if err != nil {
		return runner, nil, nil, err
	}
	dir, cleanup, err := migrations.Materialize(platform)
	if err != nil {
		return runner, nil, nil, err
	}
	upload, err := migrations.LoadDir(dir)
	if err != nil {
		cleanup()
		return runner, nil, nil, err
	}
	return runner, upload, cleanup, nil
}

func resolveDSN(flagValue string) string {
	for _, candidate := range []string{flagValue, os.Getenv("OMNIBASE_DB_URL"), os.Getenv("DATABASE_URL")} {
		if strings.TrimSpace(candidate) != "" {
			return candidate
		}
	}
	return ""
}

func atlasBinary(flagValue string) string {
	if flagValue != "" {
		return flagValue
	}
	if _, err := os.Stat("/atlas"); err == nil {
		return "/atlas"
	}
	if bin, err := exec.LookPath("atlas"); err == nil {
		return bin
	}
	return "atlas"
}

func sanitizeName(name string) string {
	lower := strings.ToLower(name)
	lower = strings.ReplaceAll(lower, "-", "_")
	lower = strings.ReplaceAll(lower, " ", "_")
	var b strings.Builder
	for _, r := range lower {
		if (r >= 'a' && r <= 'z') || (r >= '0' && r <= '9') || r == '_' {
			b.WriteRune(r)
		}
	}
	return b.String()
}
