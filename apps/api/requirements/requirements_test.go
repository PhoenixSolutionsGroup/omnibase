package requirements

import (
	"strings"
	"testing"

	"github.com/stretchr/testify/assert"
	"github.com/stretchr/testify/require"
)

func TestLoadIncludesEveryPlatformService(t *testing.T) {
	requirements, err := Load()
	require.NoError(t, err)

	for _, service := range []string{"auth", "permissions", "postgrest", "postgres"} {
		entry, ok := requirements.Platform.Services[service]
		require.True(t, ok, "missing service %s", service)
		assert.NotEmpty(t, entry.Image, "service %s has no image", service)
		assert.NotEmpty(t, entry.Version, "service %s has no version", service)
	}
}

func TestAuthRequiresTheIdentityContractTheAPIWrites(t *testing.T) {
	requirements, err := Load()
	require.NoError(t, err)

	auth := requirements.Platform.Services["auth"]
	require.NotNil(t, auth.Identity)
	assert.Equal(t, "default", auth.Identity.SchemaID)
	assert.ElementsMatch(t, []string{"email", "name"}, auth.Identity.RequiredTraits)
}

func TestPostgrestContractMatchesTheProxy(t *testing.T) {
	requirements, err := Load()
	require.NoError(t, err)

	postgrest := requirements.Platform.Services["postgrest"]
	assert.Equal(t, "anon_user", postgrest.AnonRole)
	assert.Equal(t, "authenticated", postgrest.Authenticated)
	assert.Equal(t, "super_user", postgrest.ServiceRole)
}

func TestPostgresIsPinnedToASingleMajor(t *testing.T) {
	requirements, err := Load()
	require.NoError(t, err)

	postgres := requirements.Platform.Services["postgres"]
	assert.NotContains(t, postgres.Version, ".")
	assert.Contains(t, postgres.Extensions, "pg_stat_statements")
	assert.Contains(t, postgres.Roles, "authenticated")

	for extension := range postgres.Settings {
		assert.True(t, strings.Contains(extension, ".") || extension == "compute_query_id")
	}
}

func TestLoadIncludesEmbeddedPermissions(t *testing.T) {
	requirements, err := Load()
	require.NoError(t, err)

	require.NotEmpty(t, requirements.Permissions.Files)
	require.NotEmpty(t, requirements.Permissions.Namespaces)
}
