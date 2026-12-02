package v1

import (
	"api/internal/logger"
	"api/internal/middleware"
	"api/internal/services/permissions"

	"github.com/danielgtaylor/huma/v2"
	"github.com/gin-gonic/gin"
)

func InitRoutes(group *gin.RouterGroup, root *gin.RouterGroup, api huma.API, d Deps) {
	logger.Logger.Info("Initializing v1 API routes")

	if d.Auth == nil {
		d.Auth = middleware.NewAuthMiddleware(d.Cfg, d.DB, nil)
	}
	d.RBAC = middleware.NewRBACMiddleware(permissions.New(d.Cfg.PermissionsConfig.ReadURL, d.Cfg.PermissionsConfig.WriteURL))

	logger.Logger.Debug("Setting up auth routes at /auth")
	SetUpAuthRoutes(group.Group("/auth"), api, d)

	logger.Logger.Debug("Setting up storage routes at /storage")
	SetUpStorageRoutes(group.Group("/storage"), api, d)

	logger.Logger.Debug("Setting up stripe routes at /stripe")
	SetUpStripeRoutes(group.Group("/stripe"), root, api, d)

	logger.Logger.Debug("Setting up database routes at /database")
	SetUpDBRoutes(group.Group("/database"), api, d)

	logger.Logger.Debug("Setting up PostgREST proxy routes at /rest")
	SetUpRestRoutes(group.Group("/rest"), d)

	logger.Logger.Debug("Setting up tenant routes at /tenants")
	SetUpTenantRoutes(group.Group("/tenants"), api, d)

	logger.Logger.Debug("Setting up permission routes at /permissions")
	SetUpPermissionRoutes(group.Group("/permissions"), api, d)

	logger.Logger.Debug("Setting up platform requirements routes")
	SetUpRequirementsRoutes(api, d)

	logger.Logger.Debug("Setting up email routes at /email")
	SetUpEmailRoutes(group.Group("/email"), api, d)

	logger.Logger.Info("All v1 API routes initialized successfully")
}
