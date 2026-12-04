package managed_limits

import (
	"context"
	"encoding/json"
	"fmt"
	"net/http"
	"strings"
	"sync"
	"time"

	"api/internal/config"
	"api/internal/logger"
	"api/internal/services/email"
)

const (
	refreshInterval   = 10 * time.Minute
	defaultMonthlyCap = 100
	minRetryDelay     = 15 * time.Second
	maxRetryDelay     = 10 * time.Minute
)

type Client struct {
	endpoint string
	token    string
	branchID string
	http     *http.Client

	mu          sync.Mutex
	cap         int64
	fetched     time.Time
	refreshing  bool
	failures    int
	nextAttempt time.Time
}

type limitsResponse struct {
	Data struct {
		Cap int64 `json:"cap"`
	} `json:"data"`
}

func New(cfg config.ManagedHostingConfig) *Client {
	if !cfg.IsManaged || cfg.ManagedHostingAPIURL == "" || cfg.InternalServiceToken == "" || cfg.BranchID == "" {
		return nil
	}

	client := &Client{
		endpoint: strings.TrimRight(cfg.ManagedHostingAPIURL, "/") + "/api/v1/project_branches/" + cfg.BranchID + "/email-limits",
		token:    cfg.InternalServiceToken,
		branchID: cfg.BranchID,
		http:     &http.Client{Timeout: 5 * time.Second},
		cap:      defaultMonthlyCap,
	}
	client.refreshing = true
	go client.load(context.Background())
	return client
}

func CapSource(cfg *config.Config) email.CapSource {
	if client := New(cfg.ManagedHostingConfig); client != nil {
		return client
	}
	if cfg.SMTPConfig.MonthlyCap > 0 {
		return email.StaticCap(cfg.SMTPConfig.MonthlyCap)
	}
	return nil
}

func (c *Client) MonthlyCap(ctx context.Context) int64 {
	c.mu.Lock()
	cap := c.cap
	fresh := !c.fetched.IsZero() && time.Since(c.fetched) < refreshInterval
	waiting := time.Now().Before(c.nextAttempt)
	start := !fresh && !waiting && !c.refreshing
	if start {
		c.refreshing = true
	}
	c.mu.Unlock()

	if start {
		go c.load(context.WithoutCancel(ctx))
	}
	return cap
}

func (c *Client) load(ctx context.Context) {
	cap, err := c.fetch(ctx)

	c.mu.Lock()
	c.refreshing = false
	if err != nil {
		c.failures++
		failures := c.failures
		c.nextAttempt = time.Now().Add(retryDelay(failures))
		c.mu.Unlock()
		logger.Logger.Error("managed_limits.fetch_failed",
			"branch_id", c.branchID,
			"attempt", failures,
			"error", err)
		return
	}
	c.failures = 0
	c.nextAttempt = time.Time{}
	if cap > 0 {
		c.cap = cap
	}
	c.fetched = time.Now()
	c.mu.Unlock()

	logger.Logger.Debug("managed_limits.fetched", "branch_id", c.branchID, "cap", cap)
}

func retryDelay(failures int) time.Duration {
	delay := minRetryDelay
	for i := 1; i < failures && delay < maxRetryDelay; i++ {
		delay *= 2
	}
	if delay > maxRetryDelay {
		delay = maxRetryDelay
	}
	return delay
}

func (c *Client) fetch(ctx context.Context) (int64, error) {
	ctx, cancel := context.WithTimeout(ctx, 5*time.Second)
	defer cancel()

	req, err := http.NewRequestWithContext(ctx, http.MethodGet, c.endpoint, nil)
	if err != nil {
		return 0, fmt.Errorf("build request: %w", err)
	}
	req.Header.Set("X-Api-Key", c.token)
	req.Header.Set("X-Branch-Id", c.branchID)

	resp, err := c.http.Do(req)
	if err != nil {
		return 0, fmt.Errorf("request limits: %w", err)
	}
	defer resp.Body.Close()

	if resp.StatusCode != http.StatusOK {
		return 0, fmt.Errorf("limits returned status %d", resp.StatusCode)
	}

	var payload limitsResponse
	if err := json.NewDecoder(resp.Body).Decode(&payload); err != nil {
		return 0, fmt.Errorf("decode limits: %w", err)
	}
	return payload.Data.Cap, nil
}
