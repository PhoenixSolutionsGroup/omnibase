package pipeline

import (
	"encoding/json"
	"fmt"
	"io"
	"io/fs"
	"os"
	"os/exec"
	"path/filepath"
	"strings"

	"github.com/PhoenixSolutionsGroup/openapi-facade/internal/config"
	"github.com/PhoenixSolutionsGroup/openapi-facade/internal/emit"
	"github.com/PhoenixSolutionsGroup/openapi-facade/internal/emit/golang"
	"github.com/PhoenixSolutionsGroup/openapi-facade/internal/emit/typescript"
	"github.com/PhoenixSolutionsGroup/openapi-facade/internal/ir"
	"github.com/PhoenixSolutionsGroup/openapi-facade/internal/spec"
)

type Options struct {
	OnlyFacade bool
	SkipBase   bool
	DryRun     bool
	KeepTemp   bool
}

func Run(configPath string, opts Options) error {
	absoluteConfig, err := filepath.Abs(configPath)
	if err != nil {
		return err
	}
	cfg, err := config.Load(absoluteConfig)
	if err != nil {
		return fmt.Errorf("load config: %w", err)
	}
	baseDir := filepath.Dir(absoluteConfig)
	if cfg.Spec == "" {
		return fmt.Errorf("config: spec is required")
	}
	specPath := resolve(baseDir, cfg.Spec)

	if !opts.OnlyFacade && !opts.SkipBase {
		for _, step := range cfg.Pre {
			if err := runStep(step, baseDir, baseReplacement(baseDir, specPath), opts.DryRun); err != nil {
				return err
			}
		}
	}

	document, err := spec.Load(specPath)
	if err != nil {
		return err
	}
	namespaceExtension := cfg.NamespaceExtension
	if namespaceExtension == "" {
		namespaceExtension = "x-namespace"
	}
	api, err := ir.Build(document, ir.Options{NamespaceExtension: namespaceExtension})
	if err != nil {
		return err
	}

	emitters := map[string]emit.Emitter{
		"go":         golang.New(),
		"golang":     golang.New(),
		"ts":         typescript.New(),
		"typescript": typescript.New(),
	}

	var temps []string
	defer func() {
		if opts.KeepTemp {
			for _, temp := range temps {
				fmt.Printf("kept temp dir %s\n", temp)
			}
			return
		}
		for _, temp := range temps {
			_ = os.RemoveAll(temp)
		}
	}()

	for _, target := range cfg.Targets {
		emitter, ok := emitters[strings.ToLower(target.Language)]
		if !ok {
			return fmt.Errorf("unknown language %q", target.Language)
		}
		if target.FacadeOut == "" {
			return fmt.Errorf("target %q: facade_out is required", target.Language)
		}

		out := resolve(baseDir, target.Out)
		facadeOut := resolve(baseDir, target.FacadeOut)

		temp := ""
		if !opts.OnlyFacade && !opts.SkipBase {
			tempDir, err := os.MkdirTemp("", "openapi-facade-"+emitter.Name()+"-*")
			if err != nil {
				return err
			}
			temps = append(temps, tempDir)
			temp = tempDir
		}

		replacement := baseReplacement(baseDir, specPath)
		replacement["tmp"] = temp
		replacement["out"] = out
		replacement["facade_out"] = facadeOut

		if !opts.OnlyFacade && !opts.SkipBase {
			if err := clean(target.Clean, baseDir, replacement, opts.DryRun); err != nil {
				return err
			}
			for _, step := range target.Base {
				if err := runStep(step, baseDir, replacement, opts.DryRun); err != nil {
					return err
				}
			}
			for _, step := range target.Assemble {
				if err := assemble(step, baseDir, replacement, opts.DryRun); err != nil {
					return err
				}
			}
		}

		options := emit.Options{
			GoPackage:     firstNonEmpty(target.GoPackage, "facade"),
			GoTypesImport: target.TypesImport,
			TSTypesImport: target.TypesImport,
			ClientName:    firstNonEmpty(target.ClientName, cfg.ClientName, "Client"),
		}

		if opts.DryRun {
			fmt.Printf("[dry-run] emit %s facade -> %s\n", emitter.Name(), facadeOut)
		} else {
			if err := os.RemoveAll(facadeOut); err != nil {
				return err
			}
			files, err := emitter.Emit(api, options)
			if err != nil {
				return err
			}
			for _, file := range files {
				if err := writeFile(filepath.Join(facadeOut, file.Path), file.Content); err != nil {
					return err
				}
			}
		}

		if target.EmitIR || cfg.EmitIR {
			irOut := out
			if irOut == "" {
				irOut = facadeOut
			}
			if err := writeIR(api, filepath.Join(irOut, "ir.json"), opts.DryRun); err != nil {
				return err
			}
		}

		for _, step := range target.Render {
			if err := renderStep(step, baseDir, replacement, opts.DryRun); err != nil {
				return err
			}
		}
	}

	for _, step := range cfg.Post {
		if err := runStep(step, baseDir, baseReplacement(baseDir, specPath), opts.DryRun); err != nil {
			return err
		}
	}

	return nil
}

func baseReplacement(baseDir, specPath string) map[string]string {
	return map[string]string{
		"config_dir": baseDir,
		"spec":       specPath,
	}
}

func clean(patterns []string, baseDir string, replacement map[string]string, dryRun bool) error {
	for _, pattern := range patterns {
		full := resolve(baseDir, expand(pattern, replacement))
		matches, err := filepath.Glob(full)
		if err != nil {
			return err
		}
		for _, match := range matches {
			if dryRun {
				fmt.Printf("[dry-run] remove %s\n", match)
				continue
			}
			if err := os.RemoveAll(match); err != nil {
				return err
			}
		}
	}
	return nil
}

func assemble(step config.Assemble, baseDir string, replacement map[string]string, dryRun bool) error {
	from := resolve(baseDir, expand(step.From, replacement))
	to := resolve(baseDir, expand(step.To, replacement))
	if from == "" || to == "" {
		return fmt.Errorf("assemble: from and to are required")
	}
	if dryRun {
		fmt.Printf("[dry-run] copy %s -> %s\n", from, to)
		return nil
	}
	return copyPath(from, to)
}

func renderStep(step config.Render, baseDir string, replacement map[string]string, dryRun bool) error {
	if step.Path == "" {
		return fmt.Errorf("render: path is required")
	}
	target := resolve(baseDir, expand(step.Path, replacement))

	var content string
	switch {
	case step.TemplateFile != "":
		templatePath := resolve(baseDir, expand(step.TemplateFile, replacement))
		data, err := os.ReadFile(templatePath)
		if err != nil {
			return fmt.Errorf("render %s: %w", step.Path, err)
		}
		content = string(data)
	case step.Template != "":
		content = step.Template
	default:
		return fmt.Errorf("render %s: template or template_file is required", step.Path)
	}

	if dryRun {
		fmt.Printf("[dry-run] render %s\n", target)
		return nil
	}
	return writeFile(target, []byte(expand(content, replacement)))
}

func runStep(step config.Step, baseDir string, replacement map[string]string, dryRun bool) error {
	if len(step.Command) == 0 {
		return nil
	}
	args := make([]string, len(step.Command))
	for index, value := range step.Command {
		args[index] = expand(value, replacement)
	}
	workdir := baseDir
	if step.Workdir != "" {
		workdir = resolve(baseDir, expand(step.Workdir, replacement))
	}
	if dryRun {
		fmt.Printf("[dry-run] (%s) %s\n", workdir, strings.Join(args, " "))
		return nil
	}
	command := exec.Command(args[0], args[1:]...)
	command.Dir = workdir
	command.Stdout = os.Stdout
	command.Stderr = os.Stderr
	command.Stdin = os.Stdin
	return command.Run()
}

func copyPath(from, to string) error {
	info, err := os.Stat(from)
	if err != nil {
		return fmt.Errorf("assemble %s: %w", from, err)
	}
	if info.IsDir() {
		return copyDir(from, to)
	}
	target := to
	if existing, err := os.Stat(to); err == nil && existing.IsDir() {
		target = filepath.Join(to, filepath.Base(from))
	}
	return copyFile(from, target, info.Mode().Perm())
}

func copyDir(from, to string) error {
	return filepath.WalkDir(from, func(path string, entry fs.DirEntry, err error) error {
		if err != nil {
			return err
		}
		relative, err := filepath.Rel(from, path)
		if err != nil {
			return err
		}
		target := filepath.Join(to, relative)
		if entry.IsDir() {
			return os.MkdirAll(target, 0o755)
		}
		info, err := entry.Info()
		if err != nil {
			return err
		}
		return copyFile(path, target, info.Mode().Perm())
	})
}

func copyFile(from, to string, mode fs.FileMode) error {
	if err := os.MkdirAll(filepath.Dir(to), 0o755); err != nil {
		return err
	}
	source, err := os.Open(from)
	if err != nil {
		return err
	}
	defer source.Close()
	destination, err := os.OpenFile(to, os.O_CREATE|os.O_WRONLY|os.O_TRUNC, mode)
	if err != nil {
		return err
	}
	defer destination.Close()
	_, err = io.Copy(destination, source)
	return err
}

func writeFile(path string, content []byte) error {
	if err := os.MkdirAll(filepath.Dir(path), 0o755); err != nil {
		return err
	}
	return os.WriteFile(path, content, 0o644)
}

func writeIR(api *ir.API, path string, dryRun bool) error {
	payload, err := json.MarshalIndent(api, "", "  ")
	if err != nil {
		return err
	}
	payload = append(payload, '\n')
	if dryRun {
		fmt.Printf("[dry-run] write %s\n", path)
		return nil
	}
	return writeFile(path, payload)
}

func resolve(baseDir, path string) string {
	if path == "" {
		return ""
	}
	if filepath.IsAbs(path) {
		return filepath.Clean(path)
	}
	return filepath.Join(baseDir, path)
}

func expand(value string, replacement map[string]string) string {
	for key, item := range replacement {
		value = strings.ReplaceAll(value, "{{"+key+"}}", item)
	}
	return value
}

func firstNonEmpty(values ...string) string {
	for _, value := range values {
		if value != "" {
			return value
		}
	}
	return ""
}
