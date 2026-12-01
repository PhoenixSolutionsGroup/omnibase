package permissions

import (
	"testing"

	"github.com/stretchr/testify/assert"
	"github.com/stretchr/testify/require"
)

func TestMergePermissions(t *testing.T) {
	t.Run("appends only missing permissions", func(t *testing.T) {
		merged, added := mergePermissions(
			[]string{"tenant#invite_user"},
			[]string{"tenant#invite_user", "tenant#send_email"},
		)
		assert.Equal(t, []string{"tenant#invite_user", "tenant#send_email"}, merged)
		assert.Equal(t, []string{"tenant#send_email"}, added)
	})

	t.Run("returns no additions when existing is a superset", func(t *testing.T) {
		merged, added := mergePermissions(
			[]string{"tenant#invite_user", "tenant#custom"},
			[]string{"tenant#invite_user"},
		)
		assert.Equal(t, []string{"tenant#invite_user", "tenant#custom"}, merged)
		assert.Empty(t, added)
	})
}

func TestEmbeddedNamespaceBundleIsOPLReady(t *testing.T) {
	bundle, err := embeddedNamespaceBundle()
	require.NoError(t, err)

	assert.Contains(t, bundle, "class Tenant implements Namespace")
	assert.Contains(t, bundle, "class StorageObject implements Namespace")
	assert.NotContains(t, bundle, "import")
	assert.NotContains(t, bundle, "export ")
	assert.NotContains(t, bundle, "@role")
}
