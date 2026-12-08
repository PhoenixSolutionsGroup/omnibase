codegen:
	sqlc generate && echo "SQLC Generated" && mockery

build:
	go build ./...

migrate:
	go run ./cmd/migrate $(ARGS)

migrate-validate:
	go run ./cmd/migrate validate

openapi:
	@GIN_MODE=release LOG_LEVEL=ERROR API_VERSION=$${API_VERSION:-local} go run ./cmd/openapi docs/openapi.json

sdk:
	@OUT=$$(cd ../../ && bun run generate:sdk 2>&1) || { echo "$$OUT"; exit 1; }
	@echo "$(SPEC_HASH)" > $(SDK_HASH_FILE)
	@echo "✓ SDK generated"

SPEC_HASH := $(shell find internal/handlers internal/routes internal/server internal/middleware/huma.go -type f -name '*.go' -print0 2>/dev/null | sort -z | xargs -0 sha256sum 2>/dev/null | sha256sum | cut -d' ' -f1)
SDK_HASH_FILE := .sdk-spec.hash

sdk-if-changed:
	@if [ -f $(SDK_HASH_FILE) ] && [ "$$(cat $(SDK_HASH_FILE))" = "$(SPEC_HASH)" ]; then \
		echo "✓ SDK up-to-date (handlers/routes unchanged)"; \
	else \
		OUT=$$(cd ../../ && bun run generate:sdk 2>&1) || { echo "$$OUT"; exit 1; }; \
		echo "$(SPEC_HASH)" > $(SDK_HASH_FILE); \
		echo "✓ SDK generated"; \
	fi

testenv-down:
	cd tests/testenv && docker compose -f docker-compose.test-deps.yml -p ob-api-test-deps down --volumes --remove-orphans

testenv-logs:
	cd tests/testenv && docker compose -f docker-compose.test-deps.yml -p ob-api-test-deps logs -f

# Default: silent (no per-handler logs, no timing prints). Stack kept warm between runs.
# Verbose: `make test-integration VERBOSE=1` — shows server logs + test trace.
GO_TEST_FLAGS := -count=1 -timeout 5m
LOG_LEVEL := ERROR
ifeq ($(VERBOSE),1)
	GO_TEST_FLAGS += -v
	LOG_LEVEL := DEBUG
endif
TEST_ENV := GIN_MODE=release LOG_LEVEL=$(LOG_LEVEL) LOG_FORMAT=pretty

test: test-unit test-integration test-e2e

test-unit:
	$(TEST_ENV) go test ./internal/... ./permissions/... $(GO_TEST_FLAGS)

test-integration: sdk-if-changed
	$(TEST_ENV) KEEP_STACK=1 go test ./tests/integration/... $(GO_TEST_FLAGS) -p 1

test-e2e: sdk-if-changed
	$(TEST_ENV) KEEP_STACK=1 go test ./tests/e2e/... $(GO_TEST_FLAGS) -p 1

# Perf tests: fixed rate, threshold assertions. Regression catcher.
# Runs against containerized API with resource limits (docker-compose.stress.yml).
# Tune via PERF_{API,AUTH,PERMS,DB}_{CPU,RAM} env vars (defaults 1cpu/1g each).
# Env knobs: PERF_RATE (req/s), PERF_DURATION (e.g. 30s).
test-perf: sdk-if-changed
	$(TEST_ENV) KEEP_STACK=1 PERF=1 PERF_STACK=1 go test ./tests/perf/... $(GO_TEST_FLAGS) -run '^TestPerf_' -timeout 20m -p 1 -v

# Stress tests: ramp until breakpoint. Same containerized stack as test-perf.
# Example: PERF_API_CPU=2 PERF_API_RAM=2g make test-stress
test-stress: sdk-if-changed
	$(TEST_ENV) KEEP_STACK=1 PERF=1 PERF_STACK=1 go test ./tests/perf/... $(GO_TEST_FLAGS) -run '^TestStress_' -timeout 20m -p 1 -v

# Bring down the stress stack (KEEP_STACK left containers running).
test-stress-down:
	docker compose -f tests/testenv/docker-compose.stress.yml -p ob-api-stress down --volumes --remove-orphans
