package db

import (
	"context"
	"errors"
	"fmt"

	"github.com/danielgtaylor/huma/v2"

	"api/internal/handlers"
	"api/internal/logger"
	"api/internal/migrations"
)

var ApplyMigrationsError = errors.New("Failed to apply migrations")

type ApplyMigrationsResponse struct {
	Status  int    `json:"status" required:"true"`
	Message string `json:"message" required:"true"`
}

type ApplyMigrationsInput struct {
	handlers.AuthCtx
	RawBody huma.MultipartFormFiles[struct {
		Migrations huma.FormFile `form:"migrations" required:"true"`
	}]
}

type ApplyMigrationsOutput struct {
	Body ApplyMigrationsResponse
}

func (h *Handler) ApplyMigrations(ctx context.Context, in *ApplyMigrationsInput) (*ApplyMigrationsOutput, error) {
	form := in.RawBody.Data()
	file := form.Migrations
	defer file.Close()

	if file.Size == 0 {
		return nil, huma.Error400BadRequest("Empty file provided")
	}

	upload, err := migrations.Prepare(file)
	if err != nil {
		return nil, migrationHTTPError(ApplyMigrationsError, err)
	}
	defer upload.Close()

	runner := h.runner()
	if err := runner.Hash(ctx, upload); err != nil {
		return nil, migrationHTTPError(ApplyMigrationsError, err)
	}
	if err := runner.Validate(ctx, upload); err != nil {
		return nil, migrationHTTPError(ApplyMigrationsError, err)
	}
	state, err := runner.Inspect(ctx)
	if err != nil {
		return nil, migrationHTTPError(ApplyMigrationsError, err)
	}
	if err := migrations.CheckChecksums(state, upload); err != nil {
		return nil, migrationHTTPError(ApplyMigrationsError, err)
	}
	baseline, allowDirty, err := migrations.FirstRun(state, upload)
	if err != nil {
		return nil, migrationHTTPError(ApplyMigrationsError, err)
	}
	result, err := runner.Apply(ctx, upload, baseline, allowDirty)
	if err != nil {
		return nil, migrationHTTPError(ApplyMigrationsError, err)
	}

	if err := h.reloadPostgREST(); err != nil {
		logger.Logger.Warn("PostgREST schema reload failed (migrations still applied)", "error", err)
	}

	message := result.Message
	if message == "" {
		if len(result.Applied) == 0 {
			message = "No migrations to apply"
		} else {
			message = fmt.Sprintf("Applied %d migration(s)", len(result.Applied))
		}
	}
	return &ApplyMigrationsOutput{Body: ApplyMigrationsResponse{
		Status:  200,
		Message: message,
	}}, nil
}
