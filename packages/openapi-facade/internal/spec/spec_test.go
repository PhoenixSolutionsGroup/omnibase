package spec

import (
	"testing"
)

func TestParseJSON(t *testing.T) {
	document, err := Parse([]byte(`{"info":{"title":"JSON API"}}`), "spec.json")
	if err != nil {
		t.Fatalf("parse json: %v", err)
	}
	if got := String(Map(document.Root["info"])["title"]); got != "JSON API" {
		t.Fatalf("title = %q", got)
	}
}

func TestParseYAML(t *testing.T) {
	document, err := Parse([]byte("info:\n  title: YAML API\n"), "spec.yaml")
	if err != nil {
		t.Fatalf("parse yaml: %v", err)
	}
	if got := String(Map(document.Root["info"])["title"]); got != "YAML API" {
		t.Fatalf("title = %q", got)
	}
}
