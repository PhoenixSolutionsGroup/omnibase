package requirements

import (
	"context"

	"github.com/danielgtaylor/huma/v2"

	platform "api/requirements"
)

type Output struct {
	Body platform.PlatformRequirements
}

type Handler struct{}

func New() *Handler {
	return &Handler{}
}

func (h *Handler) Get(ctx context.Context, _ *struct{}) (*Output, error) {
	requirements, err := platform.Load()
	if err != nil {
		return nil, huma.Error500InternalServerError("Failed to load platform requirements")
	}
	return &Output{Body: *requirements}, nil
}
