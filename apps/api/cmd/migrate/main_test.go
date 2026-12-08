package main

import (
	"testing"

	"api/internal/migrations"

	"github.com/stretchr/testify/require"
)

func TestPlatformResetRequired(t *testing.T) {
	require.True(t, platformResetRequired(&migrations.State{BaseSchema: true}, "", false))
	require.False(t, platformResetRequired(&migrations.State{BaseSchema: true}, "000029", false))
	require.False(t, platformResetRequired(&migrations.State{BaseSchema: true}, "", true))
	require.False(t, platformResetRequired(&migrations.State{}, "", false))
	require.False(t, platformResetRequired(&migrations.State{
		Atlas:      []migrations.Revision{{Version: "000029"}},
		BaseSchema: true,
	}, "", false))
}
