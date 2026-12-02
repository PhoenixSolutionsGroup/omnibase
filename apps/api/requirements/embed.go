package requirements

import (
	_ "embed"
	"encoding/json"
	"sync"

	"api/permissions"
)

//go:embed platform.json
var platformJSON []byte

type PlatformIdentity struct {
	SchemaID       string   `json:"schema_id"`
	RequiredTraits []string `json:"required_traits"`
}

type PlatformService struct {
	Image         string            `json:"image"`
	Version       string            `json:"version"`
	Identity      *PlatformIdentity `json:"identity,omitempty"`
	AnonRole      string            `json:"anon_role,omitempty"`
	Authenticated string            `json:"authenticated_role,omitempty"`
	ServiceRole   string            `json:"service_role,omitempty"`
	Extensions    []string          `json:"extensions,omitempty"`
	Roles         []string          `json:"roles,omitempty"`
	Settings      map[string]string `json:"settings,omitempty"`
}

type Platform struct {
	Services map[string]PlatformService `json:"services"`
}

type PlatformRequirements struct {
	Platform    Platform                 `json:"platform"`
	Permissions permissions.Requirements `json:"permissions"`
}

var load = sync.OnceValues(func() (*PlatformRequirements, error) {
	var platform Platform
	if err := json.Unmarshal(platformJSON, &platform); err != nil {
		return nil, err
	}

	perms, err := permissions.Load()
	if err != nil {
		return nil, err
	}

	return &PlatformRequirements{Platform: platform, Permissions: *perms}, nil
})

func Load() (*PlatformRequirements, error) {
	return load()
}

func (p Platform) Version(service string) string {
	return p.Services[service].Version
}
