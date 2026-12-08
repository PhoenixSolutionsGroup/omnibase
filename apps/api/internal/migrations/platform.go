package migrations

import (
	"fmt"
	"io/fs"
	"os"
	"path/filepath"
	"strings"
)

func Materialize(fsys fs.FS) (string, func(), error) {
	dir, err := os.MkdirTemp("", "omnibase-migrations-*")
	if err != nil {
		return "", nil, err
	}
	cleanup := func() {
		_ = os.RemoveAll(dir)
	}
	err = fs.WalkDir(fsys, ".", func(path string, entry fs.DirEntry, walkErr error) error {
		if walkErr != nil {
			return walkErr
		}
		if entry.IsDir() {
			return nil
		}
		content, err := fs.ReadFile(fsys, path)
		if err != nil {
			return err
		}
		target := filepath.Join(dir, filepath.FromSlash(path))
		if err := os.MkdirAll(filepath.Dir(target), 0o755); err != nil {
			return err
		}
		if err := os.WriteFile(target, content, 0o644); err != nil {
			return err
		}
		return nil
	})
	if err != nil {
		cleanup()
		return "", nil, err
	}
	return dir, cleanup, nil
}

func LoadDir(dir string) (*Upload, error) {
	entries, err := os.ReadDir(dir)
	if err != nil {
		return nil, err
	}

	files := make(map[string]bool, len(entries))
	for _, entry := range entries {
		if entry.IsDir() {
			continue
		}
		files[entry.Name()] = true
	}

	upload := &Upload{Dir: dir}
	for name := range files {
		if !strings.HasSuffix(name, ".up.sql") {
			continue
		}
		base := strings.TrimSuffix(name, ".up.sql")
		version, description, ok := strings.Cut(base, "_")
		if !ok || !digits(version) || description == "" {
			return nil, fmt.Errorf("%w: invalid migration file %q", ErrInvalidUpload, name)
		}
		down := base + ".down.sql"
		upload.Files = append(upload.Files, Migration{
			Version:  version,
			Name:     description,
			UpFile:   name,
			DownFile: down,
			HasDown:  files[down],
		})
	}
	if len(upload.Files) == 0 {
		return nil, fmt.Errorf("%w: no migrations found", ErrInvalidUpload)
	}
	sortUpload(upload.Files)
	return upload, nil
}
