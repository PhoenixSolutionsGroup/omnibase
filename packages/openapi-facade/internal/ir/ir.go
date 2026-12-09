package ir

import (
	"fmt"
	"sort"
	"strings"
	"unicode"

	"github.com/PhoenixSolutionsGroup/openapi-facade/internal/spec"
)

type Kind string

const (
	KindUnknown Kind = "unknown"
	KindString  Kind = "string"
	KindInteger Kind = "integer"
	KindNumber  Kind = "number"
	KindBoolean Kind = "boolean"
	KindArray   Kind = "array"
	KindObject  Kind = "object"
)

type Type struct {
	Ref  string `json:"ref,omitempty"`
	Kind Kind   `json:"kind,omitempty"`
	Item *Type  `json:"item,omitempty"`
}

type Param struct {
	Name     string `json:"name"`
	In       string `json:"in"`
	Required bool   `json:"required"`
	Type     *Type  `json:"type,omitempty"`
}

type Body struct {
	Required    bool   `json:"required"`
	ContentType string `json:"contentType,omitempty"`
	Type        *Type  `json:"type,omitempty"`
}

type Response struct {
	Status      string `json:"status"`
	ContentType string `json:"contentType,omitempty"`
	Type        *Type  `json:"type,omitempty"`
}

type Operation struct {
	ID          string    `json:"id"`
	Method      string    `json:"method"`
	Path        string    `json:"path"`
	Summary     string    `json:"summary,omitempty"`
	Description string    `json:"description,omitempty"`
	Tag         string    `json:"tag,omitempty"`
	Namespace   []string  `json:"namespace"`
	Params      []Param   `json:"params,omitempty"`
	Body        *Body     `json:"body,omitempty"`
	Success     *Response `json:"success,omitempty"`
	Security    []string  `json:"security,omitempty"`
}

type API struct {
	Title      string      `json:"title"`
	Version    string      `json:"version"`
	Operations []Operation `json:"operations"`
	Root       *Node       `json:"root"`
}

type Node struct {
	Segment    string      `json:"segment"`
	Path       []string    `json:"path"`
	Operations []Operation `json:"operations,omitempty"`
	Children   []*Node     `json:"children,omitempty"`
}

type Options struct {
	NamespaceExtension string
}

var methodOrder = []string{"get", "put", "post", "delete", "patch", "options", "head", "trace"}

func Build(doc *spec.Document, opts Options) (*API, error) {
	if opts.NamespaceExtension == "" {
		opts.NamespaceExtension = "x-namespace"
	}
	resolver := spec.NewResolver(doc.Root)
	info := spec.Map(doc.Root["info"])

	api := &API{
		Title:   spec.String(info["title"]),
		Version: spec.String(info["version"]),
	}

	tagNamespaces := map[string][]string{}
	for _, item := range spec.Slice(doc.Root["tags"]) {
		tag := spec.Map(item)
		name := spec.String(tag["name"])
		if name == "" {
			continue
		}
		namespace := NamespaceFrom(tag[opts.NamespaceExtension])
		if len(namespace) == 0 {
			namespace = SplitTag(name)
		}
		tagNamespaces[name] = namespace
	}

	paths := spec.Map(doc.Root["paths"])
	var operations []Operation
	for _, path := range sortedKeys(paths) {
		item := spec.Map(paths[path])
		baseParams := parseParams(resolver, item["parameters"])
		for _, method := range methodOrder {
			raw := spec.Map(item[method])
			if len(raw) == 0 {
				continue
			}
			op := parseOperation(resolver, method, path, raw, baseParams, tagNamespaces)
			operations = append(operations, op)
		}
	}

	sort.SliceStable(operations, func(i, j int) bool {
		left := strings.Join(operations[i].Namespace, ".")
		right := strings.Join(operations[j].Namespace, ".")
		if left != right {
			return left < right
		}
		return operations[i].ID < operations[j].ID
	})

	api.Operations = operations
	api.Root = BuildTree(operations)
	return api, nil
}

func parseOperation(resolver *spec.Resolver, method, path string, raw map[string]any, baseParams []Param, tagNamespaces map[string][]string) Operation {
	id := spec.String(raw["operationId"])
	if id == "" {
		id = deriveOperationID(method, path)
	}
	tag := ""
	if tags := spec.Slice(raw["tags"]); len(tags) > 0 {
		tag = spec.String(tags[0])
	}
	namespace := tagNamespaces[tag]
	if len(namespace) == 0 {
		namespace = SplitTag(tag)
	}
	if len(namespace) == 0 {
		namespace = []string{"default"}
	}

	success := parseResponses(resolver, raw["responses"])

	return Operation{
		ID:          id,
		Method:      strings.ToUpper(method),
		Path:        path,
		Summary:     spec.String(raw["summary"]),
		Description: spec.String(raw["description"]),
		Tag:         tag,
		Namespace:   namespace,
		Params:      mergeParams(baseParams, parseParams(resolver, raw["parameters"])),
		Body:        parseBody(resolver, raw["requestBody"]),
		Success:     success,
		Security:    parseSecurity(raw["security"]),
	}
}

func BuildTree(operations []Operation) *Node {
	root := &Node{}
	index := map[string]*Node{"": root}
	for _, op := range operations {
		parent := root
		path := make([]string, 0, len(op.Namespace))
		for _, segment := range op.Namespace {
			path = append(path, segment)
			key := strings.Join(path, ".")
			node, ok := index[key]
			if !ok {
				node = &Node{Segment: segment, Path: append([]string(nil), path...)}
				index[key] = node
				parent.Children = append(parent.Children, node)
			}
			parent = node
		}
		parent.Operations = append(parent.Operations, op)
	}
	sortTree(root)
	return root
}

func sortTree(node *Node) {
	sort.Slice(node.Children, func(i, j int) bool {
		return node.Children[i].Segment < node.Children[j].Segment
	})
	sort.Slice(node.Operations, func(i, j int) bool {
		return node.Operations[i].ID < node.Operations[j].ID
	})
	for _, child := range node.Children {
		sortTree(child)
	}
}

func parseParams(resolver *spec.Resolver, raw any) []Param {
	var params []Param
	for _, item := range spec.Slice(raw) {
		param := spec.Map(resolver.Resolve(item))
		name := spec.String(param["name"])
		if name == "" {
			continue
		}
		location := spec.String(param["in"])
		required := spec.Bool(param["required"]) || location == "path"
		params = append(params, Param{
			Name:     name,
			In:       location,
			Required: required,
			Type:     typeOf(resolver, param["schema"]),
		})
	}
	return params
}

func mergeParams(base, override []Param) []Param {
	merged := make([]Param, 0, len(base)+len(override))
	index := map[string]int{}
	add := func(param Param) {
		key := param.In + "." + param.Name
		if position, ok := index[key]; ok {
			merged[position] = param
			return
		}
		index[key] = len(merged)
		merged = append(merged, param)
	}
	for _, param := range base {
		add(param)
	}
	for _, param := range override {
		add(param)
	}
	order := map[string]int{"path": 0, "query": 1, "header": 2, "cookie": 3}
	sort.SliceStable(merged, func(i, j int) bool {
		left, right := order[merged[i].In], order[merged[j].In]
		if left != right {
			return left < right
		}
		return merged[i].Name < merged[j].Name
	})
	return merged
}

func parseBody(resolver *spec.Resolver, raw any) *Body {
	if raw == nil {
		return nil
	}
	body := spec.Map(resolver.Resolve(raw))
	if len(body) == 0 {
		return nil
	}
	content := spec.Map(body["content"])
	contentType := chooseContent(content)
	if contentType == "" {
		return &Body{Required: spec.Bool(body["required"])}
	}
	schema := spec.Map(content[contentType])["schema"]
	return &Body{
		Required:    spec.Bool(body["required"]),
		ContentType: contentType,
		Type:        typeOf(resolver, schema),
	}
}

func parseResponses(resolver *spec.Resolver, raw any) *Response {
	responses := spec.Map(raw)
	if len(responses) == 0 {
		return nil
	}

	var successCode string
	for _, code := range sortedKeys(responses) {
		if strings.HasPrefix(code, "2") {
			if successCode == "" || code == "200" {
				successCode = code
				if code == "200" {
					break
				}
			}
		}
	}
	if successCode == "" {
		return nil
	}

	mapped := spec.Map(resolver.Resolve(responses[successCode]))
	content := spec.Map(mapped["content"])
	contentType := chooseContent(content)
	success := &Response{Status: successCode, ContentType: contentType}
	if contentType != "" {
		success.Type = typeOf(resolver, spec.Map(content[contentType])["schema"])
	}
	return success
}

func parseSecurity(raw any) []string {
	seen := map[string]bool{}
	var schemes []string
	for _, requirement := range spec.Slice(raw) {
		for scheme := range spec.Map(requirement) {
			if !seen[scheme] {
				seen[scheme] = true
				schemes = append(schemes, scheme)
			}
		}
	}
	sort.Strings(schemes)
	return schemes
}

func typeOf(resolver *spec.Resolver, raw any) *Type {
	if raw == nil {
		return nil
	}
	if ref := spec.String(spec.Map(raw)["$ref"]); ref != "" {
		return &Type{Ref: spec.RefName(ref)}
	}
	resolved := spec.Map(resolver.Resolve(raw))
	if len(resolved) == 0 {
		return &Type{Kind: KindUnknown}
	}
	if ref := spec.String(resolved["$ref"]); ref != "" {
		return &Type{Ref: spec.RefName(ref)}
	}
	if all := spec.Slice(resolved["allOf"]); len(all) == 1 {
		if nested := typeOf(resolver, all[0]); nested != nil && nested.Ref != "" {
			return nested
		}
	}
	switch schemaKind(resolved) {
	case "array":
		return &Type{Kind: KindArray, Item: typeOf(resolver, resolved["items"])}
	case "string":
		return &Type{Kind: KindString}
	case "integer":
		return &Type{Kind: KindInteger}
	case "number":
		return &Type{Kind: KindNumber}
	case "boolean":
		return &Type{Kind: KindBoolean}
	case "object":
		return &Type{Kind: KindObject}
	}
	if len(spec.Map(resolved["properties"])) > 0 || resolved["additionalProperties"] != nil {
		return &Type{Kind: KindObject}
	}
	return &Type{Kind: KindUnknown}
}

func schemaKind(schema map[string]any) string {
	switch typed := schema["type"].(type) {
	case string:
		return typed
	case []any:
		for _, item := range typed {
			if value := spec.String(item); value != "" && value != "null" {
				return value
			}
		}
	}
	return ""
}

func NamespaceFrom(value any) []string {
	switch typed := value.(type) {
	case []any:
		var out []string
		for _, item := range typed {
			if segment := spec.String(item); segment != "" {
				out = append(out, segment)
			}
		}
		return out
	case string:
		var out []string
		for _, segment := range strings.Split(typed, ".") {
			if segment = strings.TrimSpace(segment); segment != "" {
				out = append(out, segment)
			}
		}
		return out
	default:
		return nil
	}
}

func SplitTag(name string) []string {
	words := splitTagWords(name)
	out := make([]string, 0, len(words))
	for _, word := range words {
		out = append(out, strings.ToLower(word))
	}
	return out
}

func splitTagWords(input string) []string {
	var chunks []string
	var current []rune
	flush := func() {
		if len(current) > 0 {
			chunks = append(chunks, string(current))
			current = nil
		}
	}
	for _, r := range input {
		if unicode.IsLetter(r) || unicode.IsDigit(r) {
			current = append(current, r)
			continue
		}
		flush()
	}
	flush()

	var words []string
	for _, chunk := range chunks {
		runes := []rune(chunk)
		start := 0
		for index := 1; index < len(runes); index++ {
			prev := runes[index-1]
			cur := runes[index]
			nextLower := index+1 < len(runes) && unicode.IsLower(runes[index+1])
			if unicode.IsUpper(cur) && (unicode.IsLower(prev) || unicode.IsDigit(prev) || (unicode.IsUpper(prev) && nextLower)) {
				words = append(words, string(runes[start:index]))
				start = index
			}
		}
		words = append(words, string(runes[start:]))
	}
	return words
}

func deriveOperationID(method, path string) string {
	return method + PascalPath(path)
}

func PascalPath(path string) string {
	var builder strings.Builder
	for _, segment := range strings.Split(path, "/") {
		words := splitTagWords(segment)
		for _, word := range words {
			runes := []rune(strings.ToLower(word))
			if len(runes) > 0 {
				runes[0] = unicode.ToUpper(runes[0])
			}
			builder.WriteString(string(runes))
		}
	}
	return builder.String()
}

func (api *API) ReferencedModels() []string {
	seen := map[string]bool{}
	add := func(t *Type) {
		if t != nil && t.Ref != "" {
			seen[t.Ref] = true
		}
	}
	for _, op := range api.Operations {
		for _, param := range op.Params {
			add(param.Type)
		}
		if op.Body != nil {
			add(op.Body.Type)
		}
		if op.Success != nil {
			add(op.Success.Type)
		}
	}
	models := make([]string, 0, len(seen))
	for name := range seen {
		models = append(models, name)
	}
	sort.Strings(models)
	return models
}

func chooseContent(content map[string]any) string {
	if len(content) == 0 {
		return ""
	}
	if _, ok := content["application/json"]; ok {
		return "application/json"
	}
	keys := sortedKeys(content)
	for _, key := range keys {
		if strings.Contains(key, "json") {
			return key
		}
	}
	return keys[0]
}

func sortedKeys(values map[string]any) []string {
	keys := make([]string, 0, len(values))
	for key := range values {
		keys = append(keys, key)
	}
	sort.Strings(keys)
	return keys
}

func (op Operation) OnlyBody() bool {
	return op.Body != nil && len(op.Params) == 0
}

func (op Operation) Validate() error {
	if op.ID == "" {
		return fmt.Errorf("operation at %s %s has no id", op.Method, op.Path)
	}
	return nil
}
