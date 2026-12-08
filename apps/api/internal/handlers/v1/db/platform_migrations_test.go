package db

import (
	"context"
	"strings"
	"testing"

	"github.com/stretchr/testify/require"
)

func TestPlatformMigrationsReturnsEmbeddedSQL(t *testing.T) {
	handler := &Handler{}
	out, err := handler.PlatformMigrations(context.Background(), &PlatformMigrationsInput{})
	require.NoError(t, err)
	require.NotEmpty(t, out.Body.Files)

	for _, file := range out.Body.Files {
		require.True(t, strings.HasSuffix(file.Name, ".sql"), file.Name)
		require.NotEmpty(t, file.Content, file.Name)
	}
}
