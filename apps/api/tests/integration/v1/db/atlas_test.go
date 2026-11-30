package db_test

import (
	"archive/zip"
	"bytes"
	"context"
	"encoding/json"
	"fmt"
	"io"
	"mime/multipart"
	"net/http"
	"testing"

	"github.com/jackc/pgx/v5"
	"github.com/stretchr/testify/assert"
	"github.com/stretchr/testify/require"

	"api/tests/testenv"
)

type statusBody struct {
	Status   string `json:"status"`
	Current  string `json:"current"`
	Baseline string `json:"baseline"`
	Applied  []struct {
		Version string `json:"version"`
		Type    string `json:"type"`
	} `json:"applied"`
	Pending []struct {
		Version string `json:"version"`
	} `json:"pending"`
}

func migrationZip(t *testing.T, files map[string]string) []byte {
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
	return buf.Bytes()
}

func postMigration(t *testing.T, path string, zipData []byte, fields map[string]string) *http.Response {
	t.Helper()
	var body bytes.Buffer
	w := multipart.NewWriter(&body)
	fw, err := w.CreateFormFile("migrations", "migrations.zip")
	require.NoError(t, err)
	_, err = fw.Write(zipData)
	require.NoError(t, err)
	for k, v := range fields {
		require.NoError(t, w.WriteField(k, v))
	}
	require.NoError(t, w.Close())
	return testenv.APIRequest(t, http.MethodPost, path, body.Bytes(), map[string]string{
		"Content-Type": w.FormDataContentType(),
	})
}

func readStatus(t *testing.T, resp *http.Response) statusBody {
	t.Helper()
	defer resp.Body.Close()
	body, err := io.ReadAll(resp.Body)
	require.NoError(t, err)
	require.Equal(t, http.StatusOK, resp.StatusCode, string(body))
	var out statusBody
	require.NoError(t, json.Unmarshal(body, &out), string(body))
	return out
}

func connect(t *testing.T, env *testenv.Env) *pgx.Conn {
	t.Helper()
	ctx := context.Background()
	conn, err := pgx.Connect(ctx, fmt.Sprintf("postgres://postgres:postgres@%s:%s/db?sslmode=disable", env.PostgresHost, env.PostgresPort))
	require.NoError(t, err)
	t.Cleanup(func() { _ = conn.Close(ctx) })
	return conn
}

func exec(t *testing.T, conn *pgx.Conn, sql string) {
	t.Helper()
	_, err := conn.Exec(context.Background(), sql)
	require.NoError(t, err)
}

func TestDBMigrationsAtlasLifecycle(t *testing.T) {
	if testing.Short() {
		t.Skip("skipping integration test in -short")
	}

	env := testenv.Start(t)
	testenv.StartAPI(t, env)
	conn := connect(t, env)
	exec(t, conn, `DROP TABLE IF EXISTS atlas_test_a, atlas_test_b`)
	exec(t, conn, `DROP TABLE IF EXISTS migrations.atlas_schema_revisions`)
	exec(t, conn, `DROP TABLE IF EXISTS migrations.schema_migrations`)
	t.Cleanup(func() {
		exec(t, conn, `DROP TABLE IF EXISTS atlas_test_a, atlas_test_b`)
		exec(t, conn, `DROP TABLE IF EXISTS migrations.atlas_schema_revisions`)
		exec(t, conn, `DROP TABLE IF EXISTS migrations.schema_migrations`)
	})

	v100 := map[string]string{
		"100_a/migration.sql": "CREATE TABLE atlas_test_a (id int);\n",
		"100_a/down.sql":      "DROP TABLE atlas_test_a;\n",
	}
	v200 := map[string]string{
		"200_b/migration.sql": "CREATE TABLE atlas_test_b (id int);\n",
		"200_b/down.sql":      "DROP TABLE atlas_test_b;\n",
	}

	resp := postMigration(t, "/api/v1/database/migrations", migrationZip(t, v100), nil)
	body, err := io.ReadAll(resp.Body)
	resp.Body.Close()
	require.Equal(t, http.StatusOK, resp.StatusCode, string(body))
	require.NoError(t, err)

	status := readStatus(t, postMigration(t, "/api/v1/database/migrations/status", migrationZip(t, v100), nil))
	require.Len(t, status.Applied, 1)
	assert.Equal(t, "100", status.Applied[0].Version)
	assert.Empty(t, status.Pending)

	both := map[string]string{}
	for k, v := range v100 {
		both[k] = v
	}
	for k, v := range v200 {
		both[k] = v
	}

	status = readStatus(t, postMigration(t, "/api/v1/database/migrations/status", migrationZip(t, both), nil))
	require.Len(t, status.Pending, 1)
	assert.Equal(t, "200", status.Pending[0].Version)

	resp = postMigration(t, "/api/v1/database/migrations", migrationZip(t, both), nil)
	require.Equal(t, http.StatusOK, resp.StatusCode)
	resp.Body.Close()

	resp = postMigration(t, "/api/v1/database/migrations", migrationZip(t, both), nil)
	require.Equal(t, http.StatusOK, resp.StatusCode)
	resp.Body.Close()

	outOfOrder := map[string]string{}
	for k, v := range both {
		outOfOrder[k] = v
	}
	outOfOrder["150_late/migration.sql"] = "CREATE TABLE atlas_test_late (id int);\n"
	resp = postMigration(t, "/api/v1/database/migrations", migrationZip(t, outOfOrder), nil)
	require.Equal(t, http.StatusConflict, resp.StatusCode)
	resp.Body.Close()

	drift := map[string]string{}
	for k, v := range both {
		drift[k] = v
	}
	drift["200_b/migration.sql"] = "CREATE TABLE atlas_test_b (id int, changed bool);\n"
	resp = postMigration(t, "/api/v1/database/migrations", migrationZip(t, drift), nil)
	require.Equal(t, http.StatusConflict, resp.StatusCode)
	resp.Body.Close()

	resp = postMigration(t, "/api/v1/database/migrations/down", migrationZip(t, both), map[string]string{"steps": "1"})
	body, err = io.ReadAll(resp.Body)
	resp.Body.Close()
	require.Equal(t, http.StatusOK, resp.StatusCode, string(body))
	require.NoError(t, err)

	status = readStatus(t, postMigration(t, "/api/v1/database/migrations/status", migrationZip(t, both), nil))
	require.Len(t, status.Applied, 1)
	require.Len(t, status.Pending, 1)
	assert.Equal(t, "100", status.Applied[0].Version)
	assert.Equal(t, "200", status.Pending[0].Version)
}

func TestDBMigrationsLegacyBaseline(t *testing.T) {
	if testing.Short() {
		t.Skip("skipping integration test in -short")
	}

	env := testenv.Start(t)
	testenv.StartAPI(t, env)
	conn := connect(t, env)
	exec(t, conn, `DROP TABLE IF EXISTS atlas_legacy_100, atlas_legacy_200`)
	exec(t, conn, `DROP TABLE IF EXISTS migrations.atlas_schema_revisions`)
	exec(t, conn, `DROP TABLE IF EXISTS migrations.schema_migrations`)
	exec(t, conn, `CREATE TABLE migrations.schema_migrations (version bigint NOT NULL PRIMARY KEY, dirty boolean NOT NULL)`)
	exec(t, conn, `INSERT INTO migrations.schema_migrations (version, dirty) VALUES (100, false)`)
	exec(t, conn, `CREATE TABLE atlas_legacy_100 (id int)`)
	t.Cleanup(func() {
		exec(t, conn, `DROP TABLE IF EXISTS atlas_legacy_100, atlas_legacy_200`)
		exec(t, conn, `DROP TABLE IF EXISTS migrations.atlas_schema_revisions`)
		exec(t, conn, `DROP TABLE IF EXISTS migrations.schema_migrations`)
	})

	files := map[string]string{
		"100_legacy/migration.sql": "CREATE TABLE atlas_legacy_100 (id int);\n",
		"200_next/migration.sql":   "CREATE TABLE atlas_legacy_200 (id int);\n",
	}
	resp := postMigration(t, "/api/v1/database/migrations", migrationZip(t, files), nil)
	body, err := io.ReadAll(resp.Body)
	resp.Body.Close()
	require.Equal(t, http.StatusOK, resp.StatusCode, string(body))
	require.NoError(t, err)

	status := readStatus(t, postMigration(t, "/api/v1/database/migrations/status", migrationZip(t, files), nil))
	assert.Equal(t, "100", status.Baseline)
	require.Len(t, status.Applied, 2)
	assert.Equal(t, "200", status.Applied[1].Version)
	assert.Empty(t, status.Pending)
}
