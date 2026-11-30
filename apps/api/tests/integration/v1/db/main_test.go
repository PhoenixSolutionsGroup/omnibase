package db_test

import (
	"os"
	osexec "os/exec"
	"path/filepath"
	"strconv"
	"testing"
)

const atlasImage = "arigaio/atlas:1.4.0"

func TestMain(m *testing.M) {
	cleanup := ensureAtlas()
	code := m.Run()
	cleanup()
	os.Exit(code)
}

func ensureAtlas() func() {
	if _, err := osexec.LookPath("atlas"); err == nil {
		return func() {}
	}
	if _, err := os.Stat("/atlas"); err == nil {
		_ = os.Setenv("PATH", string(filepath.Separator)+string(os.PathListSeparator)+os.Getenv("PATH"))
		return func() {}
	}

	dir, err := os.MkdirTemp("", "omnibase-atlas-*")
	if err != nil {
		return func() {}
	}
	name := "omnibase-atlas-test-" + strconv.Itoa(os.Getpid())
	_ = osexec.Command("docker", "create", "--name", name, atlasImage).Run()
	target := filepath.Join(dir, "atlas")
	if err := osexec.Command("docker", "cp", name+":/atlas", target).Run(); err == nil {
		_ = os.Chmod(target, 0755)
		_ = os.Setenv("PATH", dir+string(os.PathListSeparator)+os.Getenv("PATH"))
	}
	_ = osexec.Command("docker", "rm", "-f", name).Run()
	return func() { _ = os.RemoveAll(dir) }
}
