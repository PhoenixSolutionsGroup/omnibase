package v1

import (
	"net/http"

	"github.com/danielgtaylor/huma/v2"
	"github.com/gin-gonic/gin"

	"api/internal/authn"
	"api/internal/handlers/v1/db"
	"api/internal/logger"
)

func SetUpDBRoutes(_ *gin.RouterGroup, api huma.API, d Deps) {
	logger.Logger.Info("Initializing database routes")
	cfg := d.Cfg

	handler := db.New(db.Deps{
		Pool:         d.Pool,
		DBConfig:     cfg.Database,
		PostgRESTURL: cfg.PostgRESTURL,
		TypegenURL:   cfg.TypegenURL,
	})

	register(api, d.Auth, huma.Operation{
		OperationID: "uploadDatabaseMigrations",
		Errors:      []int{400, 401, 409},
		Method:      http.MethodPost,
		Path:        "/api/v1/database/migrations",
		Summary:     "Apply database migrations",
		Description: "Upload a zip of <version>_<name>/migration.sql and down.sql files. Migrations are normalized to an Atlas directory, hashed, and applied with Atlas. Existing golang-migrate histories are baselined automatically on the first Atlas push.",
		Tags:        []string{"V1Database"},
	}, authn.AuthServiceKey, nil, handler.ApplyMigrations)

	register(api, d.Auth, huma.Operation{
		OperationID: "getDatabaseMigrationStatus",
		Errors:      []int{400, 401, 409},
		Method:      http.MethodPost,
		Path:        "/api/v1/database/migrations/status",
		Summary:     "Get applied and pending migrations",
		Tags:        []string{"V1Database"},
	}, authn.AuthServiceKey, nil, handler.MigrationsStatus)

	register(api, d.Auth, huma.Operation{
		OperationID: "rollbackDatabaseMigrations",
		Errors:      []int{400, 401, 409},
		Method:      http.MethodPost,
		Path:        "/api/v1/database/migrations/down",
		Summary:     "Roll back database migrations",
		Tags:        []string{"V1Database"},
	}, authn.AuthServiceKey, nil, handler.MigrationsDown)

	register(api, d.Auth, huma.Operation{
		OperationID: "getPlatformMigrations",
		Errors:      []int{401, 500},
		Method:      http.MethodGet,
		Path:        "/api/v1/database/migrations/platform",
		Summary:     "Download the embedded platform migrations",
		Description: "Returns the platform baseline migrations embedded in the API. Used by the CLI to initialize a shadow database for migration generation.",
		Tags:        []string{"V1Database"},
	}, authn.AuthServiceKey, nil, handler.PlatformMigrations)

	register(api, d.Auth, huma.Operation{
		OperationID: "generateDatabaseTypes",
		Errors:      []int{400, 401},
		Method:      http.MethodGet,
		Path:        "/api/v1/database/typegen",
		Summary:     "Generate type definitions for the database schema",
		Tags:        []string{"V1Database"},
	}, authn.AuthServiceKey, nil, handler.Typegen)

	logger.Logger.Info("Database routes registration completed")
}
