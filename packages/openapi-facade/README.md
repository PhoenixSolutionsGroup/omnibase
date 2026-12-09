# openapi-facade

Generate typed, namespaced client facades from any OpenAPI 3 spec, in multiple languages.

The generator reads an OpenAPI document (JSON or YAML), builds a language-neutral IR, and emits a facade over a minimal transport interface. It is intentionally app-agnostic: auth, base URLs, and error mapping live in the transport you provide.

## Usage

```bash
go run . -i ./openapi.json -o ./generated
```

```bash
go run . \
  -i ./openapi.yaml \
  -o ./generated \
  -lang go,typescript \
  -go-package facade \
  -go-types github.com/acme/api/sdk/go \
  -ts-types @acme/api-sdk
```

Flags:

| Flag                   | Default         | Description                                           |
| ---------------------- | --------------- | ----------------------------------------------------- |
| `-i`, `-input`         | required        | OpenAPI spec (`.json`, `.yaml`, `.yml`)               |
| `-o`, `-output`        | required        | Output directory                                      |
| `-lang`                | `go,typescript` | Target languages; repeatable or comma-separated       |
| `-go-package`          | `facade`        | Go package name                                       |
| `-go-types`            | none            | Go import path that provides generated model types    |
| `-ts-types`            | none            | TypeScript module that provides generated model types |
| `-namespace-extension` | `x-namespace`   | Tag extension holding the namespace path              |
| `-client-name`         | `Client`        | Name of the root client type                          |
| `-emit-ir`             | `false`         | Write the normalized `ir.json`                        |

Output is written per language:

```
generated/
  go/facade.go
  typescript/facade.ts
  typescript/index.ts
```

## Pipeline config

`openapi-facade -c openapi-facade.toml` runs a full pipeline: pre commands, base SDK generation, assemble copies, facade emission, then post commands. Commands support `{{spec}}`, `{{tmp}}`, `{{out}}`, `{{facade_out}}`, and `{{config_dir}}`.

```toml
spec = "apps/api/docs/openapi.json"

[[pre]]
command = ["bun", "run", "generate:openapi"]

[[target]]
language = "typescript"
out = "sdk/core/js"
facade_out = "sdk/core/js/facade"
types_import = "../generated"
clean = ["{{out}}/generated", "{{out}}/facade"]

[[target.base]]
command = ["bash", "scripts/generate-base-js.sh", "{{spec}}", "{{tmp}}/base"]

[[target.assemble]]
from = "{{tmp}}/base/src"
to = "{{out}}/generated"

[[target.render]]
path = "{{out}}/index.ts"
template_file = "sdk/templates/js/index.ts.tmpl"

[[target.render]]
path = "{{out}}/tsconfig.json"
template_file = "sdk/templates/js/tsconfig.json.tmpl"

[[post]]
command = ["bunx", "biome", "format", "--write", "sdk/core"]
```

`render` writes files from `template_file` (or an inline `template`) with the same placeholders. Use it for barrels and build config that depend on the generated layout.

Config-mode flags:

| Flag            | Description                                            |
| --------------- | ------------------------------------------------------ |
| `--only-facade` | Skip pre/base/assemble and only emit the facade        |
| `--skip-base`   | Reuse the existing base output; skip pre/base/assemble |
| `--dry-run`     | Print commands and copies without executing            |
| `--keep-temp`   | Keep the temporary base directories                    |

## Namespaces

Tags are flat; the facade path comes from `x-namespace` on the tag object:

```yaml
tags:
  - name: StripeConfig
    x-namespace: [stripe, config]
  - name: Members
    x-namespace: [tenants, members]
```

This produces `client.Stripe.Config` / `omnibase.stripe.config`, and `client.Tenants.Members` / `omnibase.tenants.members`.

If a tag has no `x-namespace`, the generator splits its PascalCase name into lowercase segments (`StripeConfig` becomes `stripe.config`).

## Configuration

`createClient` / `NewClient` take the generated `Configuration`. The facade delegates to the generated `*Api` / `*APIService` classes, so serialization, headers, middleware, and errors come from the generator.

TypeScript:

```ts
import { Configuration, createClient } from "@omnibase/core-js";

const client = createClient(
	new Configuration({
		basePath: "http://localhost:8080",
		headers: { "X-Service-Key": process.env.OMNIBASE_SERVICE_KEY! },
	}),
);

const tenants = await client.auth.listTenants();
```

Go:

```go
configuration := omnibase.NewConfiguration()
configuration.Servers = omnibase.ServerConfigurations{{URL: "http://localhost:8080"}}
configuration.AddDefaultHeader("X-Service-Key", key)

client := facade.NewClient(configuration)
tenants, err := client.Auth.ListTenants(ctx)
```

The Go facade delegates to the generated `*APIService`s; each service exposes the raw generated service as `API` for multipart or advanced calls:

```go
_, _, err := client.Database.API.UploadDatabaseMigrations(ctx).
	Migrations(file).
	Execute()
```

## Contributing

See [CONTRIBUTING.md](./CONTRIBUTING.md).
