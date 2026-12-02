package v1

import (
	"net/http"

	"github.com/danielgtaylor/huma/v2"

	"api/internal/authn"
	requirements "api/internal/handlers/v1/requirements"
)

func SetUpRequirementsRoutes(api huma.API, d Deps) {
	handler := requirements.New()

	register(api, d.Auth, huma.Operation{
		OperationID: "getPlatformRequirements",
		Errors:      []int{500},
		Method:      http.MethodGet,
		Path:        "/api/v1/requirements",
		Summary:     "Get platform service requirements",
		Tags:        []string{"V1Configuration"},
	}, authn.AuthNone, nil, handler.Get)
}
