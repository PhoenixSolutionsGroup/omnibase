package config

import (
	"api/internal/logger"
	"fmt"
	"net/url"
	"os"
	"strconv"
	"strings"
	"time"
)

const defaultComposeSecret = "VERY_SECRET_KEY"

type Config struct {
	Port                 string
	InternalPort         string
	Environment          string
	S3Config             S3Config
	Database             DatabaseConfig
	StripeConfig         StripeConfig
	AuthConfig           AuthConfig
	SessionCacheConfig   SessionCacheConfig
	SMTPConfig           SMTPConfig
	PermissionsConfig    PermissionsConfig
	ManagedHostingConfig ManagedHostingConfig
	PostgRESTURL         string
	TypegenURL           string
	JWTSecret            string
	APIServiceKey        string
	EncryptionMasterKey  string
	EnablePprof          bool
	CORSAllowedOrigins   []string
	InviteAllowedOrigins []string
}

type ManagedHostingConfig struct {
	IsManaged            bool
	ManagedHostingAPIURL string
	InternalServiceToken string
	TenantID             string
	BranchID             string
}

type PermissionsConfig struct {
	ReadURL  string
	WriteURL string
}

type S3Config struct {
	Endpoint       string
	PublicEndpoint string
	AccessKey      string
	SecretKey      string
	BucketName     string
	Region         string
	UseSSL         bool
	ForcePathStyle bool
}

type DatabaseConfig struct {
	Host            string
	Port            string
	DirectHost      string
	DirectPort      string
	DirectSSLMode   string
	User            string
	SigningKey      string
	Password        string
	SSLMode         string
	Name            string
	MaxIdleConns    int
	MaxOpenConns    int
	ConnMaxLifetime time.Duration
	ConnMaxIdleTime time.Duration
}

func (d DatabaseConfig) DSN() string {
	sslMode := d.SSLMode
	if sslMode == "" {
		sslMode = "disable"
	}
	return fmt.Sprintf("postgres://%s:%s@%s:%s/%s?sslmode=%s",
		d.User, d.Password, d.Host, d.Port, d.Name, sslMode)
}

func (d DatabaseConfig) DirectDSN() string {
	sslMode := d.DirectSSLMode
	if sslMode == "" {
		sslMode = d.SSLMode
	}
	if sslMode == "" {
		sslMode = "disable"
	}
	return fmt.Sprintf("postgres://%s:%s@%s:%s/%s?sslmode=%s",
		url.QueryEscape(d.User), url.QueryEscape(d.Password), d.DirectHost, d.DirectPort, d.Name, sslMode)
}

type StripeConfig struct {
	SecretKey       string
	StripeAccountID string
	WebhookSecret   string
	APIBaseURL      string
	IsManaged       bool
	ProxyURL        string
	ProxyToken      string
	BranchID        string
}

type AuthConfig struct {
	AuthURL      string
	AuthAdminURL string
}

type SessionCacheConfig struct {
	TTL        time.Duration
	MaxEntries int
}

type SMTPConfig struct {
	ConnectionURI string
	FromEmail     string
	FrontendURL   string
	ExtraHeaders  []string
	SendLimit     int
	SendWindow    time.Duration
	MonthlyCap    int64
}

func New() *Config {
	logger.Logger.Info("Loading application configuration from environment variables")

	return &Config{
		Port:         getEnvOrDefault("PORT", "8080"),
		InternalPort: getEnvOrDefault("INTERNAL_PORT", "8081"),
		Environment:  getEnvOrDefault("ENV", "production"),
		S3Config: S3Config{
			Endpoint:       os.Getenv("S3_ENDPOINT"),
			PublicEndpoint: getEnvOrDefault("S3_PUBLIC_ENDPOINT", os.Getenv("S3_ENDPOINT")),
			AccessKey:      os.Getenv("S3_ACCESS_KEY"),
			SecretKey:      os.Getenv("S3_SECRET_KEY"),
			BucketName:     os.Getenv("S3_BUCKET_NAME"),
			Region:         os.Getenv("S3_REGION"),
			UseSSL:         os.Getenv("S3_USE_SSL") == "true",
			ForcePathStyle: os.Getenv("S3_FORCE_PATH_STYLE") == "true",
		},
		Database: DatabaseConfig{
			Host:            os.Getenv("DB_HOST"),
			Port:            os.Getenv("DB_PORT"),
			DirectHost:      os.Getenv("DB_DIRECT_HOST"),
			DirectPort:      os.Getenv("DB_DIRECT_PORT"),
			DirectSSLMode:   os.Getenv("DB_DIRECT_SSLMODE"),
			User:            os.Getenv("DB_USER"),
			Password:        os.Getenv("DB_PASSWORD"),
			SigningKey:      os.Getenv("JWT_SIGNING_KEY"),
			SSLMode:         getEnvOrDefault("DB_SSLMODE", "disable"),
			Name:            getEnvOrDefault("DB_NAME", "db"),
			MaxIdleConns:    getIntEnv("DB_MAX_IDLE_CONNS", 10),
			MaxOpenConns:    getIntEnv("DB_MAX_OPEN_CONNS", 100),
			ConnMaxLifetime: getDurationEnv("DB_CONN_MAX_LIFETIME", time.Hour),
			ConnMaxIdleTime: getDurationEnv("DB_CONN_MAX_IDLE_TIME", 10*time.Minute),
		},
		StripeConfig: StripeConfig{
			SecretKey:       os.Getenv("STRIPE_SECRET_KEY"),
			StripeAccountID: os.Getenv("STRIPE_ACCOUNT_ID"),
			APIBaseURL:      os.Getenv("STRIPE_API_URL"),
			IsManaged:       os.Getenv("OMNIBASE_MANAGED") == "true",
			ProxyURL:        os.Getenv("MANAGED_HOSTING_API_URL"),
			ProxyToken:      os.Getenv("INTERNAL_SERVICE_TOKEN"),
			BranchID:        os.Getenv("MANAGED_BRANCH_ID"),
		},
		AuthConfig: AuthConfig{
			AuthURL:      os.Getenv("AUTH_URL"),
			AuthAdminURL: os.Getenv("AUTH_ADMIN_URL"),
		},
		SessionCacheConfig: SessionCacheConfig{
			TTL:        getDurationEnv("SESSION_CACHE_TTL", 30*time.Second),
			MaxEntries: getIntEnv("SESSION_CACHE_MAX_ENTRIES", 100000),
		},
		SMTPConfig: SMTPConfig{
			ConnectionURI: os.Getenv("SMTP_CONNECTION_URI"),
			FromEmail:     os.Getenv("SMTP_FROM_EMAIL"),
			FrontendURL:   os.Getenv("FRONTEND_URL"),
			ExtraHeaders:  parseCommaSeparated(os.Getenv("SMTP_EXTRA_HEADERS")),
			SendLimit:     getIntEnv("EMAIL_SEND_LIMIT", 100),
			SendWindow:    getDurationEnv("EMAIL_SEND_WINDOW", time.Hour),
			MonthlyCap:    int64(getIntEnv("EMAIL_MONTHLY_CAP", 0)),
		},
		PermissionsConfig: PermissionsConfig{
			ReadURL:  os.Getenv("PERMISSIONS_READ_URL"),
			WriteURL: os.Getenv("PERMISSIONS_WRITE_URL"),
		},
		ManagedHostingConfig: ManagedHostingConfig{
			IsManaged:            os.Getenv("OMNIBASE_MANAGED") == "true",
			ManagedHostingAPIURL: os.Getenv("MANAGED_HOSTING_API_URL"),
			InternalServiceToken: os.Getenv("INTERNAL_SERVICE_TOKEN"),
			TenantID:             getEnvOrDefault("MANAGED_TENANT_ID", "local"),
			BranchID:             os.Getenv("MANAGED_BRANCH_ID"),
		},
		PostgRESTURL:         getEnvOrDefault("POSTGREST_URL", "http://localhost:3000"),
		TypegenURL:           getEnvOrDefault("TYPEGEN_URL", "http://postgres-type-gen:8080"),
		JWTSecret:            os.Getenv("JWT_SECRET"),
		APIServiceKey:        os.Getenv("API_SERVICE_KEY"),
		EncryptionMasterKey:  os.Getenv("ENCRYPTION_MASTER_KEY"),
		EnablePprof:          os.Getenv("ENABLE_PPROF") == "true",
		CORSAllowedOrigins:   parseCommaSeparated(os.Getenv("CORS_ALLOWED_ORIGINS")),
		InviteAllowedOrigins: inviteAllowedOrigins(),
	}
}

func inviteAllowedOrigins() []string {
	if origins := parseCommaSeparated(os.Getenv("INVITE_ALLOWED_ORIGINS")); len(origins) > 0 {
		return origins
	}
	if frontend := strings.TrimSpace(os.Getenv("FRONTEND_URL")); frontend != "" {
		return []string{frontend}
	}
	if website := strings.TrimSpace(os.Getenv("WEBSITE_URL")); website != "" {
		return []string{website}
	}
	cors := parseCommaSeparated(os.Getenv("CORS_ALLOWED_ORIGINS"))
	origins := make([]string, 0, len(cors))
	for _, origin := range cors {
		if origin != "*" {
			origins = append(origins, origin)
		}
	}
	return origins
}

func (c *Config) Validate() error {
	if len(c.CORSAllowedOrigins) == 0 {
		return fmt.Errorf("CORS_ALLOWED_ORIGINS environment variable must be set")
	}
	serviceKey := strings.TrimSpace(c.APIServiceKey)
	if serviceKey == "" {
		return fmt.Errorf("API_SERVICE_KEY environment variable must be set")
	}

	if serviceKey == defaultComposeSecret {
		if !c.isLocalEnvironment() {
			return fmt.Errorf("API_SERVICE_KEY must not use the compose default %q outside local development", defaultComposeSecret)
		}
		logger.Logger.Warn("API_SERVICE_KEY is using the compose default; do not use this outside local development")
	}

	if len(c.CORSAllowedOrigins) == 1 && c.CORSAllowedOrigins[0] == "*" {
		logger.Logger.Warn("CORS_ALLOWED_ORIGINS is '*'; any origin is allowed with credentials")
	}

	if len(c.InviteAllowedOrigins) == 0 {
		logger.Logger.Warn("INVITE_ALLOWED_ORIGINS is empty; tenant invites will be rejected")
	}

	if strings.TrimSpace(c.Database.DirectHost) == "" || strings.TrimSpace(c.Database.DirectPort) == "" {
		return fmt.Errorf("DB_DIRECT_HOST and DB_DIRECT_PORT must be set to a direct Postgres connection; pgbouncer breaks Atlas advisory locks")
	}

	return nil
}

func (c *Config) isLocalEnvironment() bool {
	switch strings.ToLower(c.Environment) {
	case "local", "development", "dev", "test":
		return true
	}
	return false
}

func getEnvOrDefault(key string, defaultValue string) string {
	if value := os.Getenv(key); value != "" {
		logger.Logger.Trace("Loaded config from environment", "key", key)
		return value
	}
	logger.Logger.Debug("Using default value for config", "key", key, "default", defaultValue)
	return defaultValue
}

func getIntEnv(key string, defaultValue int) int {
	envValue := os.Getenv(key)
	value, err := strconv.Atoi(envValue)
	if err != nil {
		logger.Logger.Debug("Failed to parse int env var, using default", "key", key, "value", envValue, "default", defaultValue, "error", err)
		return defaultValue
	}
	logger.Logger.Trace("Loaded int config from environment", "key", key, "value", value)
	return value
}

func getDurationEnv(key string, defaultValue time.Duration) time.Duration {
	envValue := os.Getenv(key)
	value, err := time.ParseDuration(envValue)
	if err != nil {
		logger.Logger.Debug("Failed to parse duration env var, using default", "key", key, "value", envValue, "default", defaultValue.String(), "error", err)
		return defaultValue
	}
	logger.Logger.Trace("Loaded duration config from environment", "key", key, "value", value.String())
	return value
}

func parseCommaSeparated(value string) []string {
	if value == "" {
		return nil
	}
	parts := strings.Split(value, ",")
	result := make([]string, 0, len(parts))
	for _, part := range parts {
		trimmed := strings.TrimSpace(part)
		if trimmed != "" {
			result = append(result, trimmed)
		}
	}
	return result
}
