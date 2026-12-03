package permissions

import (
	"context"
	"errors"
	"io"
	"net/http"
	"net/http/httptest"
	"strings"
	"testing"

	"github.com/aws/aws-sdk-go-v2/service/s3"
	s3types "github.com/aws/aws-sdk-go-v2/service/s3/types"
	"github.com/gin-gonic/gin"
	"github.com/stretchr/testify/assert"
	"github.com/stretchr/testify/require"
)

type fakeObjectGetter struct {
	body string
	err  error
}

func (f fakeObjectGetter) GetObject(_ context.Context, _ *s3.GetObjectInput, _ ...func(*s3.Options)) (*s3.GetObjectOutput, error) {
	if f.err != nil {
		return nil, f.err
	}
	return &s3.GetObjectOutput{Body: io.NopCloser(strings.NewReader(f.body))}, nil
}

func serveBundle(t *testing.T, handler *InternalHandler) *httptest.ResponseRecorder {
	t.Helper()
	gin.SetMode(gin.TestMode)
	recorder := httptest.NewRecorder()
	ctx, _ := gin.CreateTestContext(recorder)
	ctx.Request = httptest.NewRequest(http.MethodGet, "/internal/permissions", nil)
	handler.ServeBundle(ctx)
	return recorder
}

func TestServeBundleUsesDeployedBundleWhenPresent(t *testing.T) {
	handler := NewInternal(fakeObjectGetter{body: "class Deployed implements Namespace {}"}, "bucket")

	recorder := serveBundle(t, handler)

	require.Equal(t, http.StatusOK, recorder.Code)
	assert.Equal(t, "class Deployed implements Namespace {}", recorder.Body.String())
}

func TestServeBundleFallsBackToEmbeddedWhenDeployedBundleIsMissing(t *testing.T) {
	handler := NewInternal(fakeObjectGetter{err: &s3types.NoSuchKey{}}, "bucket")

	recorder := serveBundle(t, handler)

	require.Equal(t, http.StatusOK, recorder.Code)
	assert.Contains(t, recorder.Body.String(), "class Tenant implements Namespace")
}

func TestServeBundleUsesEmbeddedWhenS3IsNotConfigured(t *testing.T) {
	handler := NewInternal(nil, "")

	recorder := serveBundle(t, handler)

	require.Equal(t, http.StatusOK, recorder.Code)
	assert.Contains(t, recorder.Body.String(), "class Tenant implements Namespace")
}

func TestServeBundleFailsWhenDeployedBundleFetchFails(t *testing.T) {
	handler := NewInternal(fakeObjectGetter{err: errors.New("s3 unavailable")}, "bucket")

	recorder := serveBundle(t, handler)

	assert.Equal(t, http.StatusInternalServerError, recorder.Code)
	assert.Equal(t, "Failed to fetch namespace bundle", recorder.Body.String())
}
