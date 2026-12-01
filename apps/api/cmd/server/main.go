package main

import (
	"os"

	"api/internal/config"
	"api/internal/logger"
	"api/internal/server"
)

func main() {
	logger.Logger.Info("Starting API server")

	logger.Logger.Debug("Loading configuration")
	cfg := config.New()
	if err := cfg.Validate(); err != nil {
		logger.Logger.Error("Invalid configuration", "error", err)
		os.Exit(1)
	}

	publicServer := server.New(cfg)
	internalServer := server.NewInternal(cfg)

	go func() {
		logger.Logger.Info("Starting internal HTTP server", "port", cfg.InternalPort)
		if err := internalServer.Run(":" + cfg.InternalPort); err != nil {
			logger.Logger.Error("Failed to start internal server", "port", cfg.InternalPort, "error", err)
		}
	}()

	logger.Logger.Info("Starting HTTP server", "port", cfg.Port)
	if err := publicServer.Run(":" + cfg.Port); err != nil {
		logger.Logger.Error("Failed to start server", "port", cfg.Port, "error", err)
		panic(err)
	}
}
