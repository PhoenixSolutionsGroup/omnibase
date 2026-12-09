package ir

import (
	"reflect"
	"testing"

	"github.com/PhoenixSolutionsGroup/openapi-facade/internal/spec"
	"github.com/PhoenixSolutionsGroup/openapi-facade/internal/testutil"
)

func TestBuildNamespaces(t *testing.T) {
	api, err := Build(testutil.Document(), Options{})
	if err != nil {
		t.Fatalf("build: %v", err)
	}
	if len(api.Operations) != 2 {
		t.Fatalf("operations = %d", len(api.Operations))
	}

	tenants := child(api.Root, "tenants")
	if tenants == nil {
		t.Fatal("missing tenants namespace")
	}
	if len(tenants.Operations) != 1 || tenants.Operations[0].ID != "getItem" {
		t.Fatalf("tenants operations = %+v", tenants.Operations)
	}
	op := tenants.Operations[0]
	if !reflect.DeepEqual(op.Namespace, []string{"tenants"}) {
		t.Fatalf("namespace = %v", op.Namespace)
	}
	if len(op.Params) != 2 {
		t.Fatalf("params = %d", len(op.Params))
	}
	if op.Body != nil {
		t.Fatal("expected no body")
	}
	if op.Success == nil || op.Success.Type == nil || op.Success.Type.Ref != "Item" {
		t.Fatalf("success = %+v", op.Success)
	}

	stripe := child(api.Root, "stripe")
	if stripe == nil {
		t.Fatal("missing stripe namespace")
	}
	config := child(stripe, "config")
	if config == nil {
		t.Fatal("missing stripe.config namespace")
	}
	if len(config.Operations) != 1 || config.Operations[0].ID != "updateConfig" {
		t.Fatalf("config operations = %+v", config.Operations)
	}
	update := config.Operations[0]
	if !reflect.DeepEqual(update.Namespace, []string{"stripe", "config"}) {
		t.Fatalf("namespace = %v", update.Namespace)
	}
	if update.Body == nil || update.Body.Type == nil || update.Body.Type.Ref != "ConfigRequest" {
		t.Fatalf("body = %+v", update.Body)
	}
	if update.Success == nil || update.Success.Type == nil || update.Success.Type.Ref != "ConfigResponse" {
		t.Fatalf("success = %+v", update.Success)
	}
}

func TestReferencedModels(t *testing.T) {
	api, err := Build(testutil.Document(), Options{})
	if err != nil {
		t.Fatalf("build: %v", err)
	}
	want := []string{"ConfigRequest", "ConfigResponse", "Item"}
	if got := api.ReferencedModels(); !reflect.DeepEqual(got, want) {
		t.Fatalf("models = %v, want %v", got, want)
	}
}

func TestNamespaceFallbackSplitsPascalCase(t *testing.T) {
	document, err := spec.Parse([]byte(`{
      "openapi": "3.0.0",
      "info": {"title": "T", "version": "1"},
      "paths": {"/x": {"get": {"operationId": "x", "tags": ["StripeConfig"], "responses": {}}}}
    }`), "test.json")
	if err != nil {
		t.Fatalf("parse: %v", err)
	}
	api, err := Build(document, Options{})
	if err != nil {
		t.Fatalf("build: %v", err)
	}
	if got := api.Operations[0].Namespace; !reflect.DeepEqual(got, []string{"stripe", "config"}) {
		t.Fatalf("namespace = %v", got)
	}
}

func child(node *Node, segment string) *Node {
	for _, candidate := range node.Children {
		if candidate.Segment == segment {
			return candidate
		}
	}
	return nil
}
