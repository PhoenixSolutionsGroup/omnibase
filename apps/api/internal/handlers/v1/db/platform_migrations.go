package db

import (
	"context"
	"io/fs"
	"sort"
	"strings"

	"api/internal/handlers"
	"api/internal/migrations"
)

type PlatformMigrationsInput struct {
	handlers.AuthCtx
}

type PlatformMigrationFile struct {
	Name    string `json:"name"`
	Content string `json:"content"`
}

type PlatformMigrationsResponse struct {
	Files []PlatformMigrationFile `json:"files"`
}

type PlatformMigrationsOutput struct {
	Body PlatformMigrationsResponse
}

func (h *Handler) PlatformMigrations(_ context.Context, _ *PlatformMigrationsInput) (*PlatformMigrationsOutput, error) {
	fsys, err := migrations.Platform()
	if err != nil {
		return nil, err
	}
	entries, err := fs.ReadDir(fsys, ".")
	if err != nil {
		return nil, err
	}
	files := make([]PlatformMigrationFile, 0, len(entries))
	for _, entry := range entries {
		if entry.IsDir() || !strings.HasSuffix(entry.Name(), ".sql") {
			continue
		}
		content, err := fs.ReadFile(fsys, entry.Name())
		if err != nil {
			return nil, err
		}
		files = append(files, PlatformMigrationFile{Name: entry.Name(), Content: string(content)})
	}
	sort.Slice(files, func(i, j int) bool { return files[i].Name < files[j].Name })
	return &PlatformMigrationsOutput{Body: PlatformMigrationsResponse{Files: files}}, nil
}
