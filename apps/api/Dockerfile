ARG VERSION=local

FROM arigaio/atlas:1.4.0 AS atlas

# Build stage
FROM --platform=$BUILDPLATFORM golang:1.25.5-alpine AS builder

ARG TARGETOS
ARG TARGETARCH

# Install build dependencies
RUN apk add --no-cache git ca-certificates tzdata

WORKDIR /build

COPY sdk/core/go /sdk/core/go

COPY apps/api/go.mod apps/api/go.sum ./
RUN go mod download

COPY apps/api ./

RUN CGO_ENABLED=0 GOOS=$TARGETOS GOARCH=$TARGETARCH go build \
    -ldflags="-w -s" \
    -o /build/api \
    ./cmd/server && \
    CGO_ENABLED=0 GOOS=$TARGETOS GOARCH=$TARGETARCH go build \
    -ldflags="-w -s" \
    -o /build/migrate \
    ./cmd/migrate

# Final stage
FROM scratch

# Copy ca-certificates from builder (needed for HTTPS requests)
COPY --from=builder /etc/ssl/certs/ca-certificates.crt /etc/ssl/certs/

# Copy timezone data (if your app needs it)
COPY --from=builder /usr/share/zoneinfo /usr/share/zoneinfo

# Ensure /tmp exists (needed for multipart form temp files)
COPY --from=builder /tmp /tmp

# Copy the binary
COPY --from=builder /build/api /api
COPY --from=builder /build/migrate /migrate
COPY --from=atlas --chmod=0755 /atlas /atlas

# Copy static files (schemas)
COPY --from=builder /build/internal/static /internal/static

ARG VERSION=local
ENV API_VERSION=$VERSION

# Expose port
EXPOSE 8080

# Run the application
ENTRYPOINT ["/api"]
