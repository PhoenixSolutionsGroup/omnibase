package testutil

import "github.com/PhoenixSolutionsGroup/openapi-facade/internal/spec"

const SpecJSON = `{
  "openapi": "3.0.0",
  "info": {"title": "Test API", "version": "1.0.0"},
  "tags": [
    {"name": "Tenants", "x-namespace": ["tenants"]},
    {"name": "StripeConfig", "x-namespace": ["stripe", "config"]}
  ],
  "paths": {
    "/items/{item_id}": {
      "get": {
        "operationId": "getItem",
        "tags": ["Tenants"],
        "parameters": [
          {"name": "item_id", "in": "path", "required": true, "schema": {"type": "string"}},
          {"name": "limit", "in": "query", "schema": {"type": "integer"}}
        ],
        "responses": {
          "200": {"content": {"application/json": {"schema": {"$ref": "#/components/schemas/Item"}}}}
        }
      }
    },
    "/config": {
      "post": {
        "operationId": "updateConfig",
        "tags": ["StripeConfig"],
        "requestBody": {
          "required": true,
          "content": {"application/json": {"schema": {"$ref": "#/components/schemas/ConfigRequest"}}}
        },
        "responses": {
          "200": {"content": {"application/json": {"schema": {"$ref": "#/components/schemas/ConfigResponse"}}}}
        }
      }
    }
  },
  "components": {
    "schemas": {
      "Item": {"type": "object"},
      "ConfigRequest": {"type": "object"},
      "ConfigResponse": {"type": "object"}
    }
  }
}`

func Document() *spec.Document {
	document, err := spec.Parse([]byte(SpecJSON), "test.json")
	if err != nil {
		panic(err)
	}
	return document
}
