package spec

import (
	"encoding/json"
	"fmt"
	"os"
	"strings"

	"gopkg.in/yaml.v3"
)

type Document struct {
	Root map[string]any
	Path string
}

func Load(path string) (*Document, error) {
	data, err := os.ReadFile(path)
	if err != nil {
		return nil, fmt.Errorf("read %s: %w", path, err)
	}
	return Parse(data, path)
}

func Parse(data []byte, name string) (*Document, error) {
	trimmed := strings.TrimSpace(string(data))
	if trimmed == "" {
		return nil, fmt.Errorf("%s is empty", name)
	}

	var root map[string]any
	if strings.HasPrefix(trimmed, "{") {
		if err := json.Unmarshal(data, &root); err != nil {
			return nil, fmt.Errorf("parse %s as json: %w", name, err)
		}
	} else {
		var value any
		if err := yaml.Unmarshal(data, &value); err != nil {
			return nil, fmt.Errorf("parse %s as yaml: %w", name, err)
		}
		normalized, ok := Normalize(value).(map[string]any)
		if !ok {
			return nil, fmt.Errorf("%s root must be an object", name)
		}
		root = normalized
	}

	return &Document{Root: root, Path: name}, nil
}

func Normalize(value any) any {
	switch typed := value.(type) {
	case map[string]any:
		for key, item := range typed {
			typed[key] = Normalize(item)
		}
		return typed
	case map[any]any:
		out := make(map[string]any, len(typed))
		for key, item := range typed {
			out[fmt.Sprint(key)] = Normalize(item)
		}
		return out
	case []any:
		for index, item := range typed {
			typed[index] = Normalize(item)
		}
		return typed
	default:
		return value
	}
}

func Map(value any) map[string]any {
	typed, _ := value.(map[string]any)
	return typed
}

func Slice(value any) []any {
	typed, _ := value.([]any)
	return typed
}

func String(value any) string {
	typed, _ := value.(string)
	return typed
}

func Bool(value any) bool {
	typed, _ := value.(bool)
	return typed
}

func Number(value any) (float64, bool) {
	switch typed := value.(type) {
	case float64:
		return typed, true
	case float32:
		return float64(typed), true
	case int:
		return float64(typed), true
	case int64:
		return float64(typed), true
	case json.Number:
		parsed, err := typed.Float64()
		return parsed, err == nil
	default:
		return 0, false
	}
}

type Resolver struct {
	Root map[string]any
}

func NewResolver(root map[string]any) *Resolver {
	return &Resolver{Root: root}
}

func (r *Resolver) Resolve(value any) any {
	for depth := 0; depth < 64; depth++ {
		ref := String(Map(value)["$ref"])
		if ref == "" {
			return value
		}
		target, ok := r.lookup(ref)
		if !ok {
			return value
		}
		value = target
	}
	return value
}

func (r *Resolver) lookup(ref string) (any, bool) {
	if !strings.HasPrefix(ref, "#/") {
		return nil, false
	}
	current := any(r.Root)
	for _, part := range strings.Split(strings.TrimPrefix(ref, "#/"), "/") {
		part = strings.ReplaceAll(strings.ReplaceAll(part, "~1", "/"), "~0", "~")
		next, ok := Map(current)[part]
		if !ok {
			return nil, false
		}
		current = next
	}
	return current, true
}

func RefName(ref string) string {
	parts := strings.Split(ref, "/")
	return parts[len(parts)-1]
}
