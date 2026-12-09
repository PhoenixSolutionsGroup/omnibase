package config

import (
	"os"
	"path/filepath"
	"testing"
)

func TestLoad(t *testing.T) {
	directory := t.TempDir()
	path := filepath.Join(directory, "openapi-facade.toml")
	content := `spec = "api.json"
namespace_extension = "x-namespace"

[[pre]]
command = ["echo", "pre"]

[[target]]
language = "typescript"
out = "sdk/js"
facade_out = "sdk/js/facade"
types_import = "../generated"
clean = ["{{out}}/generated"]

[[target.base]]
command = ["echo", "{{spec}}", "{{tmp}}/base"]

[[target.assemble]]
from = "{{tmp}}/base/src"
to = "{{out}}/generated"

[[target.render]]
path = "{{out}}/index.ts"
template_file = "sdk/templates/js/index.ts.tmpl"

[[post]]
command = ["echo", "post"]
`
	if err := os.WriteFile(path, []byte(content), 0o644); err != nil {
		t.Fatalf("write config: %v", err)
	}

	cfg, err := Load(path)
	if err != nil {
		t.Fatalf("load: %v", err)
	}
	if cfg.Spec != "api.json" {
		t.Fatalf("spec = %q", cfg.Spec)
	}
	if len(cfg.Pre) != 1 || cfg.Pre[0].Command[0] != "echo" {
		t.Fatalf("pre = %+v", cfg.Pre)
	}
	if len(cfg.Post) != 1 || cfg.Post[0].Command[1] != "post" {
		t.Fatalf("post = %+v", cfg.Post)
	}
	if len(cfg.Targets) != 1 {
		t.Fatalf("targets = %d", len(cfg.Targets))
	}
	target := cfg.Targets[0]
	if target.Language != "typescript" || target.FacadeOut != "sdk/js/facade" {
		t.Fatalf("target = %+v", target)
	}
	if len(target.Base) != 1 || len(target.Base[0].Command) != 3 {
		t.Fatalf("base = %+v", target.Base)
	}
	if len(target.Assemble) != 1 || target.Assemble[0].To != "{{out}}/generated" {
		t.Fatalf("assemble = %+v", target.Assemble)
	}
	if len(target.Render) != 1 || target.Render[0].TemplateFile != "sdk/templates/js/index.ts.tmpl" {
		t.Fatalf("render = %+v", target.Render)
	}
	if len(target.Clean) != 1 || target.Clean[0] != "{{out}}/generated" {
		t.Fatalf("clean = %v", target.Clean)
	}
}
