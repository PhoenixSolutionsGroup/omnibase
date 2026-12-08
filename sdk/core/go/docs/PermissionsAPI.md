# \PermissionsAPI

All URIs are relative to _https://api.omnibase.tech_

| Method                                                                         | HTTP request                                 | Description                          |
| ------------------------------------------------------------------------------ | -------------------------------------------- | ------------------------------------ |
| [**CheckPermission**](PermissionsAPI.md#CheckPermission)                       | **Post** /api/v1/permissions/check           | Check permission                     |
| [**CreateRelationship**](PermissionsAPI.md#CreateRelationship)                 | **Post** /api/v1/permissions/relationships   | Create relationship                  |
| [**DeleteRelationship**](PermissionsAPI.md#DeleteRelationship)                 | **Delete** /api/v1/permissions/relationships | Delete relationship                  |
| [**DeployPermissionNamespaces**](PermissionsAPI.md#DeployPermissionNamespaces) | **Post** /api/v1/permissions/namespaces      | Deploy Keto namespace configurations |
| [**GetPermissionRequirements**](PermissionsAPI.md#GetPermissionRequirements)   | **Get** /api/v1/permissions/requirements     | Get required permission namespaces   |

## CheckPermission

> CheckResponse CheckPermission(ctx).CheckRequest(checkRequest).Execute()

Check permission

### Example

```go
package main

import (
	"context"
	"fmt"
	"os"
	openapiclient "github.com/phoenixsolutionsgroup/omnibase/sdk/core/go"
)

func main() {
	checkRequest := *openapiclient.NewCheckRequest("Namespace_example", "Object_example", "Relation_example", *openapiclient.NewSubjectSetRequest("Namespace_example", "Object_example")) // CheckRequest | 

	configuration := openapiclient.NewConfiguration()
	apiClient := openapiclient.NewAPIClient(configuration)
	resp, r, err := apiClient.PermissionsAPI.CheckPermission(context.Background()).CheckRequest(checkRequest).Execute()
	if err != nil {
		fmt.Fprintf(os.Stderr, "Error when calling `PermissionsAPI.CheckPermission``: %v\n", err)
		fmt.Fprintf(os.Stderr, "Full HTTP response: %v\n", r)
	}
	// response from `CheckPermission`: CheckResponse
	fmt.Fprintf(os.Stdout, "Response from `PermissionsAPI.CheckPermission`: %v\n", resp)
}
```

### Path Parameters

### Other Parameters

Other parameters are passed through a pointer to a apiCheckPermissionRequest struct via the builder pattern

| Name             | Type                                | Description | Notes |
| ---------------- | ----------------------------------- | ----------- | ----- |
| **checkRequest** | [**CheckRequest**](CheckRequest.md) |             |

### Return type

[**CheckResponse**](CheckResponse.md)

### Authorization

[ServiceKeyAuth](../README.md#ServiceKeyAuth), [CookieAuth](../README.md#CookieAuth), [AppKeyAuth](../README.md#AppKeyAuth), [SessionTokenAuth](../README.md#SessionTokenAuth)

### HTTP request headers

- **Content-Type**: application/json
- **Accept**: application/json, application/problem+json

[[Back to top]](#) [[Back to API list]](../README.md#documentation-for-api-endpoints)
[[Back to Model list]](../README.md#documentation-for-models)
[[Back to README]](../README.md)

## CreateRelationship

> CreateRelationshipResponse CreateRelationship(ctx).CreateRelationshipRequest(createRelationshipRequest).Execute()

Create relationship

### Example

```go
package main

import (
	"context"
	"fmt"
	"os"
	openapiclient "github.com/phoenixsolutionsgroup/omnibase/sdk/core/go"
)

func main() {
	createRelationshipRequest := *openapiclient.NewCreateRelationshipRequest("Namespace_example", "Object_example", "Relation_example", *openapiclient.NewSubjectSetRequest("Namespace_example", "Object_example")) // CreateRelationshipRequest | 

	configuration := openapiclient.NewConfiguration()
	apiClient := openapiclient.NewAPIClient(configuration)
	resp, r, err := apiClient.PermissionsAPI.CreateRelationship(context.Background()).CreateRelationshipRequest(createRelationshipRequest).Execute()
	if err != nil {
		fmt.Fprintf(os.Stderr, "Error when calling `PermissionsAPI.CreateRelationship``: %v\n", err)
		fmt.Fprintf(os.Stderr, "Full HTTP response: %v\n", r)
	}
	// response from `CreateRelationship`: CreateRelationshipResponse
	fmt.Fprintf(os.Stdout, "Response from `PermissionsAPI.CreateRelationship`: %v\n", resp)
}
```

### Path Parameters

### Other Parameters

Other parameters are passed through a pointer to a apiCreateRelationshipRequest struct via the builder pattern

| Name                          | Type                                                          | Description | Notes |
| ----------------------------- | ------------------------------------------------------------- | ----------- | ----- |
| **createRelationshipRequest** | [**CreateRelationshipRequest**](CreateRelationshipRequest.md) |             |

### Return type

[**CreateRelationshipResponse**](CreateRelationshipResponse.md)

### Authorization

[ServiceKeyAuth](../README.md#ServiceKeyAuth)

### HTTP request headers

- **Content-Type**: application/json
- **Accept**: application/json, application/problem+json

[[Back to top]](#) [[Back to API list]](../README.md#documentation-for-api-endpoints)
[[Back to Model list]](../README.md#documentation-for-models)
[[Back to README]](../README.md)

## DeleteRelationship

> DeleteRelationshipResponse DeleteRelationship(ctx).DeleteRelationshipRequest(deleteRelationshipRequest).Execute()

Delete relationship

### Example

```go
package main

import (
	"context"
	"fmt"
	"os"
	openapiclient "github.com/phoenixsolutionsgroup/omnibase/sdk/core/go"
)

func main() {
	deleteRelationshipRequest := *openapiclient.NewDeleteRelationshipRequest("Namespace_example", "Object_example", "Relation_example", *openapiclient.NewSubjectSetRequest("Namespace_example", "Object_example")) // DeleteRelationshipRequest | 

	configuration := openapiclient.NewConfiguration()
	apiClient := openapiclient.NewAPIClient(configuration)
	resp, r, err := apiClient.PermissionsAPI.DeleteRelationship(context.Background()).DeleteRelationshipRequest(deleteRelationshipRequest).Execute()
	if err != nil {
		fmt.Fprintf(os.Stderr, "Error when calling `PermissionsAPI.DeleteRelationship``: %v\n", err)
		fmt.Fprintf(os.Stderr, "Full HTTP response: %v\n", r)
	}
	// response from `DeleteRelationship`: DeleteRelationshipResponse
	fmt.Fprintf(os.Stdout, "Response from `PermissionsAPI.DeleteRelationship`: %v\n", resp)
}
```

### Path Parameters

### Other Parameters

Other parameters are passed through a pointer to a apiDeleteRelationshipRequest struct via the builder pattern

| Name                          | Type                                                          | Description | Notes |
| ----------------------------- | ------------------------------------------------------------- | ----------- | ----- |
| **deleteRelationshipRequest** | [**DeleteRelationshipRequest**](DeleteRelationshipRequest.md) |             |

### Return type

[**DeleteRelationshipResponse**](DeleteRelationshipResponse.md)

### Authorization

[ServiceKeyAuth](../README.md#ServiceKeyAuth)

### HTTP request headers

- **Content-Type**: application/json
- **Accept**: application/json, application/problem+json

[[Back to top]](#) [[Back to API list]](../README.md#documentation-for-api-endpoints)
[[Back to Model list]](../README.md#documentation-for-models)
[[Back to README]](../README.md)

## DeployPermissionNamespaces

> DeployNamespacesResponse DeployPermissionNamespaces(ctx).Namespaces(namespaces).Execute()

Deploy Keto namespace configurations

### Example

```go
package main

import (
	"context"
	"fmt"
	"os"
	openapiclient "github.com/phoenixsolutionsgroup/omnibase/sdk/core/go"
)

func main() {
	namespaces := os.NewFile(1234, "some_file") // *os.File | 

	configuration := openapiclient.NewConfiguration()
	apiClient := openapiclient.NewAPIClient(configuration)
	resp, r, err := apiClient.PermissionsAPI.DeployPermissionNamespaces(context.Background()).Namespaces(namespaces).Execute()
	if err != nil {
		fmt.Fprintf(os.Stderr, "Error when calling `PermissionsAPI.DeployPermissionNamespaces``: %v\n", err)
		fmt.Fprintf(os.Stderr, "Full HTTP response: %v\n", r)
	}
	// response from `DeployPermissionNamespaces`: DeployNamespacesResponse
	fmt.Fprintf(os.Stdout, "Response from `PermissionsAPI.DeployPermissionNamespaces`: %v\n", resp)
}
```

### Path Parameters

### Other Parameters

Other parameters are passed through a pointer to a apiDeployPermissionNamespacesRequest struct via the builder pattern

| Name           | Type         | Description | Notes |
| -------------- | ------------ | ----------- | ----- |
| **namespaces** | ***os.File** |             |

### Return type

[**DeployNamespacesResponse**](DeployNamespacesResponse.md)

### Authorization

[ServiceKeyAuth](../README.md#ServiceKeyAuth)

### HTTP request headers

- **Content-Type**: multipart/form-data
- **Accept**: application/json, application/problem+json

[[Back to top]](#) [[Back to API list]](../README.md#documentation-for-api-endpoints)
[[Back to Model list]](../README.md#documentation-for-models)
[[Back to README]](../README.md)

## GetPermissionRequirements

> Requirements GetPermissionRequirements(ctx).Execute()

Get required permission namespaces

### Example

```go
package main

import (
	"context"
	"fmt"
	"os"
	openapiclient "github.com/phoenixsolutionsgroup/omnibase/sdk/core/go"
)

func main() {

	configuration := openapiclient.NewConfiguration()
	apiClient := openapiclient.NewAPIClient(configuration)
	resp, r, err := apiClient.PermissionsAPI.GetPermissionRequirements(context.Background()).Execute()
	if err != nil {
		fmt.Fprintf(os.Stderr, "Error when calling `PermissionsAPI.GetPermissionRequirements``: %v\n", err)
		fmt.Fprintf(os.Stderr, "Full HTTP response: %v\n", r)
	}
	// response from `GetPermissionRequirements`: Requirements
	fmt.Fprintf(os.Stdout, "Response from `PermissionsAPI.GetPermissionRequirements`: %v\n", resp)
}
```

### Path Parameters

This endpoint does not need any parameter.

### Other Parameters

Other parameters are passed through a pointer to a apiGetPermissionRequirementsRequest struct via the builder pattern

### Return type

[**Requirements**](Requirements.md)

### Authorization

No authorization required

### HTTP request headers

- **Content-Type**: Not defined
- **Accept**: application/json, application/problem+json

[[Back to top]](#) [[Back to API list]](../README.md#documentation-for-api-endpoints)
[[Back to Model list]](../README.md#documentation-for-models)
[[Back to README]](../README.md)
