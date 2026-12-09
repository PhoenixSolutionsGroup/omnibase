package typescript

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
	files, err := New().Emit(api, emit.Options{TSTypesImport: "@acme/types"})
	if err != nil {
		t.Fatalf("emit: %v", err)
	}

	facade := content(t, files, "facade.ts")
	for _, want := range []string{
		"import { StripeConfigApi, TenantsApi } from \"@acme/types\";",
		"import { Configuration } from \"@acme/types\";",
		"export type RequestOptions = RequestInit;",
		"export type TenantsGetItemParams = Pick<NonNullable<Parameters<TenantsApi[\"getItem\"]>[0]>, \"itemId\" | \"limit\">;",
		"export interface Client {",
		"tenants: TenantsNamespace;",
		"stripe: StripeNamespace;",
		"config: StripeConfigNamespace;",
		"export function createClient(configuration: Configuration): Client {",
		"getItem(params: TenantsGetItemParams, opts?: RequestOptions): ReturnType<TenantsApi[\"getItem\"]>;",
		"updateConfig(body: NonNullable<Parameters<StripeConfigApi[\"updateConfig\"]>[0]>[\"configRequest\"], opts?: RequestOptions): ReturnType<StripeConfigApi[\"updateConfig\"]>;",
		"const tenantsApi = new TenantsApi(configuration);",
		"getItem: (params, opts) => tenantsApi.getItem(params, opts),",
		"updateConfig: (body, opts) => stripeConfigApi.updateConfig({ \"configRequest\": body }, opts),",
		"export function createTenants(configuration: Configuration): TenantsNamespace",
		"export function createStripeConfig(configuration: Configuration): StripeConfigNamespace",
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
	if _, err := New().Emit(api, emit.Options{}); err == nil {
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
	if _, err := New().Emit(api, emit.Options{TSTypesImport: "@acme/types"}); err == nil {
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
