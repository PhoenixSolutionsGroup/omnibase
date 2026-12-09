package pipeline

import (
	"os"
	"path/filepath"
	"testing"

	"github.com/PhoenixSolutionsGroup/openapi-facade/internal/config"
)

func TestRenderStepFromFile(t *testing.T) {
	directory := t.TempDir()
	templatePath := filepath.Join(directory, "template.tmpl")
	if err := os.WriteFile(templatePath, []byte("export * from \"{{out}}\";\n"), 0o644); err != nil {
		t.Fatalf("write template: %v", err)
	}

	step := config.Render{Path: "{{out}}/index.ts", TemplateFile: "template.tmpl"}
	if err := renderStep(step, directory, map[string]string{"out": "pkg"}, false); err != nil {
		t.Fatalf("render: %v", err)
	}

	data, err := os.ReadFile(filepath.Join(directory, "pkg", "index.ts"))
	if err != nil {
		t.Fatalf("read output: %v", err)
	}
	if got := string(data); got != "export * from \"pkg\";\n" {
		t.Fatalf("content = %q", got)
	}
}

func TestRenderStepInline(t *testing.T) {
	directory := t.TempDir()
	step := config.Render{Path: "{{out}}/tsconfig.json", Template: "{\"out\":\"{{out}}\"}\n"}
	if err := renderStep(step, directory, map[string]string{"out": "pkg"}, false); err != nil {
		t.Fatalf("render: %v", err)
	}

	data, err := os.ReadFile(filepath.Join(directory, "pkg", "tsconfig.json"))
	if err != nil {
		t.Fatalf("read output: %v", err)
	}
	if got := string(data); got != "{\"out\":\"pkg\"}\n" {
		t.Fatalf("content = %q", got)
	}
}

func TestRenderStepRequiresTemplate(t *testing.T) {
	step := config.Render{Path: "out/index.ts"}
	if err := renderStep(step, t.TempDir(), nil, false); err == nil {
		t.Fatal("expected error")
	}
}
