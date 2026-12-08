package migrations

import (
	"embed"
	"io/fs"
)

//go:embed sql
var platform embed.FS

func Platform() (fs.FS, error) {
	return fs.Sub(platform, "sql")
}
