package managed_limits

import (
	"context"
	"encoding/json"
	"net/http"
	"net/http/httptest"
	"testing"
	"time"

	"github.com/stretchr/testify/assert"
	"github.com/stretchr/testify/require"

	"api/internal/config"
)

func TestNewReturnsNilWhenNotManaged(t *testing.T) {
	assert.Nil(t, New(config.ManagedHostingConfig{}))
}

func TestFetchReadsCapAndSendsBranchHeaders(t *testing.T) {
	var gotKey, gotBranch string
	server := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		gotKey = r.Header.Get("X-Api-Key")
		gotBranch = r.Header.Get("X-Branch-Id")
		_ = json.NewEncoder(w).Encode(map[string]any{
			"status": http.StatusOK,
			"data":   map[string]any{"cap": 1000},
		})
	}))
	defer server.Close()

	client := &Client{
		endpoint: server.URL + "/api/v1/project_branches/branch-1/email-limits",
		token:    "token",
		branchID: "branch-1",
		http:     &http.Client{Timeout: time.Second},
	}

	cap, err := client.fetch(context.Background())
	require.NoError(t, err)
	assert.Equal(t, int64(1000), cap)
	assert.Equal(t, "token", gotKey)
	assert.Equal(t, "branch-1", gotBranch)
}

func TestFailedFetchKeepsDefaultCapAndSchedulesRetry(t *testing.T) {
	client := &Client{
		endpoint: "http://127.0.0.1:1/limits",
		branchID: "branch-1",
		http:     &http.Client{Timeout: 50 * time.Millisecond},
		cap:      defaultMonthlyCap,
	}

	client.load(context.Background())

	assert.Equal(t, int64(defaultMonthlyCap), client.cap)
	assert.Equal(t, 1, client.failures)
	assert.True(t, client.nextAttempt.After(time.Now()))
}

func TestRetryDelayIncreasesAndCaps(t *testing.T) {
	assert.Equal(t, minRetryDelay, retryDelay(1))
	assert.Equal(t, 2*minRetryDelay, retryDelay(2))
	assert.Equal(t, maxRetryDelay, retryDelay(20))
}
