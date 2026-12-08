package migrations

import (
	"io/fs"
	"os"
	"path/filepath"
	"testing"
	"testing/fstest"

	"github.com/stretchr/testify/require"
)

func TestLoadDirParsesUpAndDownFiles(t *testing.T) {
	dir := t.TempDir()
	require.NoError(t, os.WriteFile(filepath.Join(dir, "000001_seed.up.sql"), []byte("SELECT 1;"), 0o644))
	require.NoError(t, os.WriteFile(filepath.Join(dir, "000001_seed.down.sql"), []byte(""), 0o644))
	require.NoError(t, os.WriteFile(filepath.Join(dir, "000002_next.up.sql"), []byte("SELECT 2;"), 0o644))

	upload, err := LoadDir(dir)
	require.NoError(t, err)
	require.Equal(t, []Migration{
		{Version: "000001", Name: "seed", UpFile: "000001_seed.up.sql", DownFile: "000001_seed.down.sql", HasDown: true},
		{Version: "000002", Name: "next", UpFile: "000002_next.up.sql", DownFile: "000002_next.down.sql"},
	}, upload.Files)
}

func TestLoadDirRejectsUnknownNames(t *testing.T) {
	dir := t.TempDir()
	require.NoError(t, os.WriteFile(filepath.Join(dir, "seed.up.sql"), []byte("SELECT 1;"), 0o644))

	_, err := LoadDir(dir)
	require.ErrorIs(t, err, ErrInvalidUpload)
}

func TestMaterializeCopiesTree(t *testing.T) {
	fsys := fstest.MapFS{
		"000001_seed.up.sql": {Data: []byte("SELECT 1;")},
		"nested/down.sql":    {Data: []byte("SELECT 2;")},
	}

	dir, cleanup, err := Materialize(fsys)
	require.NoError(t, err)
	t.Cleanup(cleanup)

	content, err := os.ReadFile(filepath.Join(dir, "000001_seed.up.sql"))
	require.NoError(t, err)
	require.Equal(t, "SELECT 1;", string(content))

	content, err = os.ReadFile(filepath.Join(dir, "nested", "down.sql"))
	require.NoError(t, err)
	require.Equal(t, "SELECT 2;", string(content))
}

func TestEmbeddedPlatformMigrationsParse(t *testing.T) {
	fsys, err := Platform()
	require.NoError(t, err)

	entries, err := fs.ReadDir(fsys, ".")
	require.NoError(t, err)
	require.NotEmpty(t, entries)

	dir, cleanup, err := Materialize(fsys)
	require.NoError(t, err)
	t.Cleanup(cleanup)

	upload, err := LoadDir(dir)
	require.NoError(t, err)
	require.NotEmpty(t, upload.Files)

	for _, m := range upload.Files {
		_, err := fs.ReadFile(fsys, m.UpFile)
		require.NoError(t, err, m.UpFile)
	}
}
