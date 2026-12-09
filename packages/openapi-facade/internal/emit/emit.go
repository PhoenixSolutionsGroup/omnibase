package emit

import (
	"github.com/PhoenixSolutionsGroup/openapi-facade/internal/ir"
)

type File struct {
	Path    string
	Content []byte
}

type Options struct {
	GoPackage     string
	GoTypesImport string
	TSTypesImport string
	ClientName    string
}

type Emitter interface {
	Name() string
	Emit(api *ir.API, opts Options) ([]File, error)
}
