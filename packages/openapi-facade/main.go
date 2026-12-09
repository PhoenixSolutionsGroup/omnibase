package main

import (
	"encoding/json"
	"flag"
	"fmt"
	"os"
	"path/filepath"
	"strings"

	"github.com/PhoenixSolutionsGroup/openapi-facade/internal/emit"
	"github.com/PhoenixSolutionsGroup/openapi-facade/internal/emit/golang"
	"github.com/PhoenixSolutionsGroup/openapi-facade/internal/emit/typescript"
	"github.com/PhoenixSolutionsGroup/openapi-facade/internal/ir"
	"github.com/PhoenixSolutionsGroup/openapi-facade/internal/pipeline"
	"github.com/PhoenixSolutionsGroup/openapi-facade/internal/spec"
)

func main() {
	if err := run(os.Args[1:]); err != nil {
		fmt.Fprintln(os.Stderr, "openapi-facade:", err)
		os.Exit(1)
	}
}

type languageList []string

func (l *languageList) String() string {
	return strings.Join(*l, ",")
}

func (l *languageList) Set(value string) error {
	for _, part := range strings.Split(value, ",") {
		part = strings.TrimSpace(part)
		if part != "" {
			*l = append(*l, part)
		}
	}
	return nil
}

func run(args []string) error {
	flags := flag.NewFlagSet("openapi-facade", flag.ContinueOnError)

	var configPath string
	var input string
	var output string
	var langs languageList
	var goPackage string
	var goTypes string
	var tsTypes string
	var namespaceExtension string
	var clientName string
	var emitIR bool
	var onlyFacade bool
	var skipBase bool
	var dryRun bool
	var keepTemp bool

	flags.StringVar(&configPath, "c", "", "TOML config file (runs the configured pipeline)")
	flags.StringVar(&configPath, "config", "", "TOML config file (runs the configured pipeline)")
	flags.BoolVar(&onlyFacade, "only-facade", false, "config mode: skip pre/base/assemble and only emit the facade")
	flags.BoolVar(&skipBase, "skip-base", false, "config mode: reuse existing base output and skip pre/base/assemble")
	flags.BoolVar(&dryRun, "dry-run", false, "config mode: print commands and copies without executing")
	flags.BoolVar(&keepTemp, "keep-temp", false, "config mode: keep temporary base directories")

	flags.StringVar(&input, "i", "", "OpenAPI spec to read (.json, .yaml, .yml)")
	flags.StringVar(&input, "input", "", "OpenAPI spec to read (.json, .yaml, .yml)")
	flags.StringVar(&output, "o", "", "directory to write generated code into")
	flags.StringVar(&output, "output", "", "directory to write generated code into")
	flags.Var(&langs, "lang", "target language: go or typescript (repeatable or comma-separated; default both)")
	flags.StringVar(&goPackage, "go-package", "facade", "Go package name")
	flags.StringVar(&goTypes, "go-types", "", "Go import path that provides the generated model types")
	flags.StringVar(&tsTypes, "ts-types", "", "TypeScript module that provides the generated model types")
	flags.StringVar(&namespaceExtension, "namespace-extension", "x-namespace", "tag extension that holds the namespace path")
	flags.StringVar(&clientName, "client-name", "Client", "name of the generated root client type")
	flags.BoolVar(&emitIR, "emit-ir", false, "write the normalized ir.json into the output directory")

	if err := flags.Parse(args); err != nil {
		return err
	}

	if configPath != "" {
		return pipeline.Run(configPath, pipeline.Options{
			OnlyFacade: onlyFacade,
			SkipBase:   skipBase,
			DryRun:     dryRun,
			KeepTemp:   keepTemp,
		})
	}

	if input == "" || output == "" {
		flags.Usage()
		return fmt.Errorf("--input and --output are required (or use --config)")
	}

	document, err := spec.Load(input)
	if err != nil {
		return err
	}

	api, err := ir.Build(document, ir.Options{NamespaceExtension: namespaceExtension})
	if err != nil {
		return err
	}
	for _, operation := range api.Operations {
		if err := operation.Validate(); err != nil {
			return err
		}
	}

	if len(langs) == 0 {
		langs = languageList{"go", "typescript"}
	}

	registry := map[string]emit.Emitter{
		"go":         golang.New(),
		"golang":     golang.New(),
		"ts":         typescript.New(),
		"typescript": typescript.New(),
	}
	options := emit.Options{
		GoPackage:     goPackage,
		GoTypesImport: goTypes,
		TSTypesImport: tsTypes,
		ClientName:    clientName,
	}

	written := map[string]bool{}
	for _, language := range langs {
		emitter, ok := registry[strings.ToLower(language)]
		if !ok {
			return fmt.Errorf("unknown language %q", language)
		}
		if written[emitter.Name()] {
			continue
		}
		written[emitter.Name()] = true

		files, err := emitter.Emit(api, options)
		if err != nil {
			return err
		}
		directory := filepath.Join(output, emitter.Name())
		for _, file := range files {
			target := filepath.Join(directory, file.Path)
			if err := os.MkdirAll(filepath.Dir(target), 0o755); err != nil {
				return err
			}
			if err := os.WriteFile(target, file.Content, 0o644); err != nil {
				return err
			}
			fmt.Printf("wrote %s\n", target)
		}
	}

	if emitIR {
		payload, err := json.MarshalIndent(api, "", "  ")
		if err != nil {
			return err
		}
		if err := os.MkdirAll(output, 0o755); err != nil {
			return err
		}
		target := filepath.Join(output, "ir.json")
		if err := os.WriteFile(target, append(payload, '\n'), 0o644); err != nil {
			return err
		}
		fmt.Printf("wrote %s\n", target)
	}

	fmt.Printf("%d operations\n", len(api.Operations))
	return nil
}
