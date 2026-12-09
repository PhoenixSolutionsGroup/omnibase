package stripe

import (
	"reflect"

	"github.com/danielgtaylor/huma/v2"

	"api/internal/services/stripe_config"
)

type StripeConfigBody stripe_config.ConfigData

type StripeConfigRequest struct {
	_ struct{} `json:"-" additionalProperties:"true"`

	Schema string `json:"$schema,omitempty"`
	stripe_config.StripeConfiguration
}

func (StripeConfigBody) Schema(r huma.Registry) *huma.Schema {
	return r.Schema(reflect.TypeFor[StripeConfigRequest](), true, "")
}
