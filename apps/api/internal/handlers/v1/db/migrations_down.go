package db

import (
	"context"
	"errors"
	"fmt"
	"strconv"

	"github.com/danielgtaylor/huma/v2"

	"api/internal/handlers"
	"api/internal/logger"
	"api/internal/migrations"
)

var MigrationsDownError = errors.New("Failed to roll back migrations")

type MigrationsDownResponse struct {
	Message string `json:"message" required:"true"`
}

type MigrationsDownFormData struct {
	Migrations huma.FormFile `form:"migrations" required:"true"`
	Steps      string        `form:"steps" required:"true"`
}

type MigrationsDownInput struct {
	handlers.AuthCtx
	RawBody huma.MultipartFormFiles[MigrationsDownFormData]
}

type MigrationsDownOutput struct {
	Body MigrationsDownResponse
}

func (h *Handler) MigrationsDown(ctx context.Context, in *MigrationsDownInput) (*MigrationsDownOutput, error) {
	form := in.RawBody.Data()
	file := form.Migrations
	defer file.Close()

	steps, err := strconv.Atoi(form.Steps)
	if err != nil || steps < 1 {
		return nil, huma.Error400BadRequest("steps must be a positive integer")
	}
	if file.Size == 0 {
		return nil, huma.Error400BadRequest("Empty file provided")
	}

	upload, err := migrations.Prepare(file)
	if err != nil {
		return nil, migrationHTTPError(MigrationsDownError, err)
	}
	defer upload.Close()

	runner := h.runner()
	if err := runner.Hash(ctx, upload); err != nil {
		return nil, migrationHTTPError(MigrationsDownError, err)
	}
	if err := runner.Validate(ctx, upload); err != nil {
		return nil, migrationHTTPError(MigrationsDownError, err)
	}
	state, err := runner.Inspect(ctx)
	if err != nil {
		return nil, migrationHTTPError(MigrationsDownError, err)
	}
	if err := migrations.CheckChecksums(state, upload); err != nil {
		return nil, migrationHTTPError(MigrationsDownError, err)
	}
	if len(state.Atlas) == 0 {
		return nil, huma.Error409Conflict("no Atlas migrations have been applied")
	}
	executed := 0
	for _, rev := range state.Atlas {
		if rev.Type&1 == 0 {
			executed++
		}
	}
	if steps > executed {
		return nil, huma.Error409Conflict(fmt.Sprintf("cannot roll back %d migration(s); only %d applied", steps, executed))
	}
	for _, rev := range state.Atlas[len(state.Atlas)-steps:] {
		if rev.Type&1 != 0 {
			return nil, migrationHTTPError(MigrationsDownError, migrations.ErrBaselineDirty)
		}
	}

	result, err := runner.Down(ctx, upload, state, steps)
	if err != nil {
		return nil, migrationHTTPError(MigrationsDownError, err)
	}
	if err := h.reloadPostgREST(); err != nil {
		logger.Logger.Warn("PostgREST schema reload failed (migration down still applied)", "error", err)
	}

	return &MigrationsDownOutput{Body: MigrationsDownResponse{
		Message: fmt.Sprintf("Rolled back %d migration(s)", result.Total),
	}}, nil
}
