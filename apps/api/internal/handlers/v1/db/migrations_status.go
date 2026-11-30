package db

import (
	"context"
	"errors"

	"github.com/danielgtaylor/huma/v2"

	"api/internal/handlers"
	"api/internal/migrations"
)

var MigrationsStatusError = errors.New("Failed to fetch migrations status")

type MigrationsStatusInput struct {
	handlers.AuthCtx
	RawBody huma.MultipartFormFiles[struct {
		Migrations huma.FormFile `form:"migrations" required:"true"`
	}]
}

type MigrationsStatusOutput struct {
	Body migrations.StatusResult
}

func (h *Handler) MigrationsStatus(ctx context.Context, in *MigrationsStatusInput) (*MigrationsStatusOutput, error) {
	form := in.RawBody.Data()
	file := form.Migrations
	defer file.Close()

	if file.Size == 0 {
		return nil, huma.Error400BadRequest("Empty file provided")
	}

	upload, err := migrations.Prepare(file)
	if err != nil {
		return nil, migrationHTTPError(MigrationsStatusError, err)
	}
	defer upload.Close()

	runner := h.runner()
	if err := runner.Hash(ctx, upload); err != nil {
		return nil, migrationHTTPError(MigrationsStatusError, err)
	}
	if err := runner.Validate(ctx, upload); err != nil {
		return nil, migrationHTTPError(MigrationsStatusError, err)
	}
	state, err := runner.Inspect(ctx)
	if err != nil {
		return nil, migrationHTTPError(MigrationsStatusError, err)
	}
	if err := migrations.CheckChecksums(state, upload); err != nil {
		return nil, migrationHTTPError(MigrationsStatusError, err)
	}
	baseline, _, err := migrations.FirstRun(state, upload)
	if err != nil {
		return nil, migrationHTTPError(MigrationsStatusError, err)
	}

	result, err := runner.Status(ctx, upload)
	if err != nil {
		if !errors.Is(err, migrations.ErrConflict) {
			return nil, migrationHTTPError(MigrationsStatusError, err)
		}
		result = pendingStatus(upload)
		result.Error = err.Error()
	}
	result.Baseline = baseline
	if result.Baseline == "" {
		for _, rev := range state.Atlas {
			if rev.Type&1 != 0 {
				result.Baseline = rev.Version
			}
		}
	}
	if len(state.Atlas) == 0 && baseline != "" {
		result.Current = baseline
		filtered := make([]migrations.PendingMigration, 0, len(result.Pending))
		for _, p := range result.Pending {
			if p.Version > baseline {
				filtered = append(filtered, p)
			}
		}
		result.Pending = filtered
		if len(result.Pending) == 0 {
			result.Status = "OK"
			result.Next = "Already at latest version"
		}
	}
	if result.Applied == nil {
		result.Applied = []migrations.AppliedMigration{}
	}
	if result.Pending == nil {
		result.Pending = []migrations.PendingMigration{}
	}
	return &MigrationsStatusOutput{Body: *result}, nil
}

func pendingStatus(upload *migrations.Upload) *migrations.StatusResult {
	result := &migrations.StatusResult{Status: "PENDING"}
	for _, f := range upload.Files {
		result.Pending = append(result.Pending, migrations.PendingMigration{Version: f.Version, Description: f.Name})
	}
	if len(upload.Files) > 0 {
		result.Next = upload.Files[0].Version
	}
	return result
}
