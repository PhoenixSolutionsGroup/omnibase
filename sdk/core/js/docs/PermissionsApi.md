# PermissionsApi

All URIs are relative to _https://api.omnibase.tech_

| Method                                                                         | HTTP request                                 | Description                          |
| ------------------------------------------------------------------------------ | -------------------------------------------- | ------------------------------------ |
| [**checkPermission**](PermissionsApi.md#checkpermission)                       | **POST** /api/v1/permissions/check           | Check permission                     |
| [**createRelationship**](PermissionsApi.md#createrelationshipoperation)        | **POST** /api/v1/permissions/relationships   | Create relationship                  |
| [**deleteRelationship**](PermissionsApi.md#deleterelationshipoperation)        | **DELETE** /api/v1/permissions/relationships | Delete relationship                  |
| [**deployPermissionNamespaces**](PermissionsApi.md#deploypermissionnamespaces) | **POST** /api/v1/permissions/namespaces      | Deploy Keto namespace configurations |
| [**getPermissionRequirements**](PermissionsApi.md#getpermissionrequirements)   | **GET** /api/v1/permissions/requirements     | Get required permission namespaces   |

## checkPermission

> CheckResponse checkPermission(checkRequest)

Check permission

### Example

```ts
import {
  Configuration,
  PermissionsApi,
} from '@omnibase/core-js';
import type { CheckPermissionRequest } from '@omnibase/core-js';

async function example() {
  console.log("🚀 Testing @omnibase/core-js SDK...");
  const config = new Configuration({ 
    // To configure API key authorization: ServiceKeyAuth
    apiKey: "YOUR API KEY",
    // To configure API key authorization: CookieAuth
    apiKey: "YOUR API KEY",
    // To configure API key authorization: AppKeyAuth
    apiKey: "YOUR API KEY",
    // To configure API key authorization: SessionTokenAuth
    apiKey: "YOUR API KEY",
  });
  const api = new PermissionsApi(config);

  const body = {
    // CheckRequest
    checkRequest: ...,
  } satisfies CheckPermissionRequest;

  try {
    const data = await api.checkPermission(body);
    console.log(data);
  } catch (error) {
    console.error(error);
  }
}

// Run the test
example().catch(console.error);
```

### Parameters

| Name             | Type                            | Description | Notes |
| ---------------- | ------------------------------- | ----------- | ----- |
| **checkRequest** | [CheckRequest](CheckRequest.md) |             |       |

### Return type

[**CheckResponse**](CheckResponse.md)

### Authorization

[ServiceKeyAuth](../README.md#ServiceKeyAuth), [CookieAuth](../README.md#CookieAuth), [AppKeyAuth](../README.md#AppKeyAuth), [SessionTokenAuth](../README.md#SessionTokenAuth)

### HTTP request headers

- **Content-Type**: `application/json`
- **Accept**: `application/json`, `application/problem+json`

### HTTP response details

| Status code | Description           | Response headers |
| ----------- | --------------------- | ---------------- |
| **200**     | OK                    | -                |
| **400**     | Bad Request           | -                |
| **401**     | Unauthorized          | -                |
| **422**     | Unprocessable Entity  | -                |
| **500**     | Internal Server Error | -                |

[[Back to top]](#) [[Back to API list]](../README.md#api-endpoints) [[Back to Model list]](../README.md#models) [[Back to README]](../README.md)

## createRelationship

> CreateRelationshipResponse createRelationship(createRelationshipRequest)

Create relationship

### Example

```ts
import {
  Configuration,
  PermissionsApi,
} from '@omnibase/core-js';
import type { CreateRelationshipOperationRequest } from '@omnibase/core-js';

async function example() {
  console.log("🚀 Testing @omnibase/core-js SDK...");
  const config = new Configuration({ 
    // To configure API key authorization: ServiceKeyAuth
    apiKey: "YOUR API KEY",
  });
  const api = new PermissionsApi(config);

  const body = {
    // CreateRelationshipRequest
    createRelationshipRequest: ...,
  } satisfies CreateRelationshipOperationRequest;

  try {
    const data = await api.createRelationship(body);
    console.log(data);
  } catch (error) {
    console.error(error);
  }
}

// Run the test
example().catch(console.error);
```

### Parameters

| Name                          | Type                                                      | Description | Notes |
| ----------------------------- | --------------------------------------------------------- | ----------- | ----- |
| **createRelationshipRequest** | [CreateRelationshipRequest](CreateRelationshipRequest.md) |             |       |

### Return type

[**CreateRelationshipResponse**](CreateRelationshipResponse.md)

### Authorization

[ServiceKeyAuth](../README.md#ServiceKeyAuth)

### HTTP request headers

- **Content-Type**: `application/json`
- **Accept**: `application/json`, `application/problem+json`

### HTTP response details

| Status code | Description           | Response headers |
| ----------- | --------------------- | ---------------- |
| **200**     | OK                    | -                |
| **400**     | Bad Request           | -                |
| **401**     | Unauthorized          | -                |
| **404**     | Not Found             | -                |
| **422**     | Unprocessable Entity  | -                |
| **500**     | Internal Server Error | -                |

[[Back to top]](#) [[Back to API list]](../README.md#api-endpoints) [[Back to Model list]](../README.md#models) [[Back to README]](../README.md)

## deleteRelationship

> DeleteRelationshipResponse deleteRelationship(deleteRelationshipRequest)

Delete relationship

### Example

```ts
import {
  Configuration,
  PermissionsApi,
} from '@omnibase/core-js';
import type { DeleteRelationshipOperationRequest } from '@omnibase/core-js';

async function example() {
  console.log("🚀 Testing @omnibase/core-js SDK...");
  const config = new Configuration({ 
    // To configure API key authorization: ServiceKeyAuth
    apiKey: "YOUR API KEY",
  });
  const api = new PermissionsApi(config);

  const body = {
    // DeleteRelationshipRequest
    deleteRelationshipRequest: ...,
  } satisfies DeleteRelationshipOperationRequest;

  try {
    const data = await api.deleteRelationship(body);
    console.log(data);
  } catch (error) {
    console.error(error);
  }
}

// Run the test
example().catch(console.error);
```

### Parameters

| Name                          | Type                                                      | Description | Notes |
| ----------------------------- | --------------------------------------------------------- | ----------- | ----- |
| **deleteRelationshipRequest** | [DeleteRelationshipRequest](DeleteRelationshipRequest.md) |             |       |

### Return type

[**DeleteRelationshipResponse**](DeleteRelationshipResponse.md)

### Authorization

[ServiceKeyAuth](../README.md#ServiceKeyAuth)

### HTTP request headers

- **Content-Type**: `application/json`
- **Accept**: `application/json`, `application/problem+json`

### HTTP response details

| Status code | Description           | Response headers |
| ----------- | --------------------- | ---------------- |
| **200**     | OK                    | -                |
| **400**     | Bad Request           | -                |
| **401**     | Unauthorized          | -                |
| **404**     | Not Found             | -                |
| **422**     | Unprocessable Entity  | -                |
| **500**     | Internal Server Error | -                |

[[Back to top]](#) [[Back to API list]](../README.md#api-endpoints) [[Back to Model list]](../README.md#models) [[Back to README]](../README.md)

## deployPermissionNamespaces

> DeployNamespacesResponse deployPermissionNamespaces(namespaces)

Deploy Keto namespace configurations

### Example

```ts
import { Configuration, PermissionsApi } from "@omnibase/core-js";
import type { DeployPermissionNamespacesRequest } from "@omnibase/core-js";

async function example() {
	console.log("🚀 Testing @omnibase/core-js SDK...");
	const config = new Configuration({
		// To configure API key authorization: ServiceKeyAuth
		apiKey: "YOUR API KEY",
	});
	const api = new PermissionsApi(config);

	const body = {
		// Blob
		namespaces: BINARY_DATA_HERE,
	} satisfies DeployPermissionNamespacesRequest;

	try {
		const data = await api.deployPermissionNamespaces(body);
		console.log(data);
	} catch (error) {
		console.error(error);
	}
}

// Run the test
example().catch(console.error);
```

### Parameters

| Name           | Type   | Description | Notes                     |
| -------------- | ------ | ----------- | ------------------------- |
| **namespaces** | `Blob` |             | [Defaults to `undefined`] |

### Return type

[**DeployNamespacesResponse**](DeployNamespacesResponse.md)

### Authorization

[ServiceKeyAuth](../README.md#ServiceKeyAuth)

### HTTP request headers

- **Content-Type**: `multipart/form-data`
- **Accept**: `application/json`, `application/problem+json`

### HTTP response details

| Status code | Description           | Response headers |
| ----------- | --------------------- | ---------------- |
| **200**     | OK                    | -                |
| **400**     | Bad Request           | -                |
| **401**     | Unauthorized          | -                |
| **422**     | Unprocessable Entity  | -                |
| **500**     | Internal Server Error | -                |

[[Back to top]](#) [[Back to API list]](../README.md#api-endpoints) [[Back to Model list]](../README.md#models) [[Back to README]](../README.md)

## getPermissionRequirements

> Requirements getPermissionRequirements()

Get required permission namespaces

### Example

```ts
import { Configuration, PermissionsApi } from "@omnibase/core-js";
import type { GetPermissionRequirementsRequest } from "@omnibase/core-js";

async function example() {
	console.log("🚀 Testing @omnibase/core-js SDK...");
	const api = new PermissionsApi();

	try {
		const data = await api.getPermissionRequirements();
		console.log(data);
	} catch (error) {
		console.error(error);
	}
}

// Run the test
example().catch(console.error);
```

### Parameters

This endpoint does not need any parameter.

### Return type

[**Requirements**](Requirements.md)

### Authorization

No authorization required

### HTTP request headers

- **Content-Type**: Not defined
- **Accept**: `application/json`, `application/problem+json`

### HTTP response details

| Status code | Description           | Response headers |
| ----------- | --------------------- | ---------------- |
| **200**     | OK                    | -                |
| **500**     | Internal Server Error | -                |

[[Back to top]](#) [[Back to API list]](../README.md#api-endpoints) [[Back to Model list]](../README.md#models) [[Back to README]](../README.md)
