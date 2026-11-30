package db

import (
	"errors"
	"fmt"
	"os"
	"os/exec"

	"github.com/danielgtaylor/huma/v2"
	"github.com/jackc/pgx/v5/pgxpool"

	"api/internal/config"
	"api/internal/migrations"
)

type Handler struct {
	pool         *pgxpool.Pool
	dbCfg        config.DatabaseConfig
	postgRESTURL string
	typegenURL   string
	directDSN    string
}

type Deps struct {
	Pool         *pgxpool.Pool
	DBConfig     config.DatabaseConfig
	PostgRESTURL string
	TypegenURL   string
}

func New(deps Deps) *Handler {
	return &Handler{
		pool:         deps.Pool,
		dbCfg:        deps.DBConfig,
		postgRESTURL: deps.PostgRESTURL,
		typegenURL:   deps.TypegenURL,
		directDSN:    deps.DBConfig.DirectDSN(),
	}
}

func (h *Handler) runner() migrations.Runner {
	return migrations.Runner{
		Bin:             atlasBinary(),
		DSN:             h.directDSN,
		RevisionsSchema: migrations.RevisionsSchema,
	}
}

func atlasBinary() string {
	if _, err := os.Stat("/atlas"); err == nil {
		return "/atlas"
	}
	if bin, err := exec.LookPath("atlas"); err == nil {
		return bin
	}
	return "atlas"
}

func migrationHTTPError(op error, err error) error {
	switch {
	case errors.Is(err, migrations.ErrInvalidUpload):
		return huma.Error400BadRequest(err.Error())
	case errors.Is(err, migrations.ErrConflict):
		return huma.Error409Conflict(err.Error())
	default:
		return huma.Error500InternalServerError(fmt.Errorf("%w: %v", op, err).Error())
	}
}
