package config

import "github.com/BurntSushi/toml"

type Config struct {
	Spec               string   `toml:"spec"`
	NamespaceExtension string   `toml:"namespace_extension"`
	ClientName         string   `toml:"client_name"`
	EmitIR             bool     `toml:"emit_ir"`
	Pre                []Step   `toml:"pre"`
	Post               []Step   `toml:"post"`
	Targets            []Target `toml:"target"`
}

type Step struct {
	Command []string `toml:"command"`
	Workdir string   `toml:"workdir"`
}

type Target struct {
	Language    string     `toml:"language"`
	Out         string     `toml:"out"`
	FacadeOut   string     `toml:"facade_out"`
	GoPackage   string     `toml:"go_package"`
	TypesImport string     `toml:"types_import"`
	ClientName  string     `toml:"client_name"`
	EmitIR      bool       `toml:"emit_ir"`
	Clean       []string   `toml:"clean"`
	Base        []Step     `toml:"base"`
	Assemble    []Assemble `toml:"assemble"`
	Render      []Render   `toml:"render"`
}

type Render struct {
	Path         string `toml:"path"`
	Template     string `toml:"template"`
	TemplateFile string `toml:"template_file"`
}

type Assemble struct {
	From string `toml:"from"`
	To   string `toml:"to"`
}

func Load(path string) (*Config, error) {
	var cfg Config
	if _, err := toml.DecodeFile(path, &cfg); err != nil {
		return nil, err
	}
	return &cfg, nil
}
