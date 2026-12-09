package golang

import (
	"strings"
	"testing"

	"github.com/PhoenixSolutionsGroup/openapi-facade/internal/emit"
	"github.com/PhoenixSolutionsGroup/openapi-facade/internal/ir"
	"github.com/PhoenixSolutionsGroup/openapi-facade/internal/testutil"
)

func TestEmitFacade(t *testing.T) {
	api, err := ir.Build(testutil.Document(), ir.Options{})
	if err != nil {
		t.Fatalf("build: %v", err)
	}
	files, err := New().Emit(api, emit.Options{GoPackage: "facade", GoTypesImport: "example.com/types"})
	if err != nil {
		t.Fatalf("emit: %v", err)
	}

	facade := content(t, files, "facade.go")
	for _, want := range []string{
		"package facade",
		"omnibase \"example.com/types\"",
		"type Client struct",
		"func NewClient(configuration *omnibase.Configuration) *Client",
		"if configuration == nil {",
		"configuration = omnibase.NewConfiguration()",
		"*omnibase.APIClient",
		"type TenantsService struct",
		"API *omnibase.TenantsAPIService",
		"func newTenants(api *omnibase.APIClient) *TenantsService",
		"func (s *TenantsService) GetItem(ctx context.Context, params TenantsGetItemParams) (*omnibase.Item, error)",
		"request := s.API.GetItem(ctx, params.ItemID)",
		"request = request.Limit(*params.Limit)",
		"func (s *StripeConfigService) UpdateConfig(ctx context.Context, body omnibase.ConfigRequest) (*omnibase.ConfigResponse, error)",
		"request := s.API.UpdateConfig(ctx)",
		"request = request.ConfigRequest(body)",
	} {
		if !strings.Contains(facade, want) {
			t.Fatalf("facade missing %q\n%s", want, facade)
		}
	}
}

func TestEmitRequiresTypesImport(t *testing.T) {
	api, err := ir.Build(testutil.Document(), ir.Options{})
	if err != nil {
		t.Fatalf("build: %v", err)
	}
	if _, err := New().Emit(api, emit.Options{GoPackage: "facade"}); err == nil {
		t.Fatal("expected error without types_import")
	}
}

func TestEmitRejectsNamespaceOperationCollision(t *testing.T) {
	api := &ir.API{Root: &ir.Node{Children: []*ir.Node{{
		Segment: "stripe",
		Path:    []string{"stripe"},
		Operations: []ir.Operation{{
			ID:        "config",
			Namespace: []string{"stripe"},
			Tag:       "Stripe",
		}},
		Children: []*ir.Node{{Segment: "config", Path: []string{"stripe", "config"}}},
	}}}}
	if _, err := New().Emit(api, emit.Options{GoPackage: "facade", GoTypesImport: "example.com/types"}); err == nil {
		t.Fatal("expected collision error")
	}
}

func content(t *testing.T, files []emit.File, path string) string {
	t.Helper()
	for _, file := range files {
		if file.Path == path {
			return string(file.Content)
		}
	}
	t.Fatalf("missing file %s", path)
	return ""
}
