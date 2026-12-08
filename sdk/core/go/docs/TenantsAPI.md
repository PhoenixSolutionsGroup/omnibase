# \TenantsAPI

All URIs are relative to _https://api.omnibase.tech_

| Method                                                                       | HTTP request                                                    | Description                      |
| ---------------------------------------------------------------------------- | --------------------------------------------------------------- | -------------------------------- |
| [**CreateTenant**](TenantsAPI.md#CreateTenant)                               | **Post** /api/v1/tenants                                        | Create a tenant                  |
| [**DeleteTenant**](TenantsAPI.md#DeleteTenant)                               | **Delete** /api/v1/tenants                                      | Delete the current tenant        |
| [**GetTenantByID**](TenantsAPI.md#GetTenantByID)                             | **Get** /api/v1/tenants/by-id/{tenant_id}                       | Get tenant by ID                 |
| [**GetTenantByStripeCustomerID**](TenantsAPI.md#GetTenantByStripeCustomerID) | **Get** /api/v1/tenants/by-stripe-customer/{stripe_customer_id} | Get tenant by Stripe customer ID |
| [**SwitchActiveTenant**](TenantsAPI.md#SwitchActiveTenant)                   | **Put** /api/v1/tenants/switch-active                           | Switch the active tenant         |

## CreateTenant

> CreateTenantResponse CreateTenant(ctx).CreateTenantRequest(createTenantRequest).Execute()

Create a tenant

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
	createTenantRequest := *openapiclient.NewCreateTenantRequest("BillingEmail_example", "Name_example", "Type_example") // CreateTenantRequest | 

	configuration := openapiclient.NewConfiguration()
	apiClient := openapiclient.NewAPIClient(configuration)
	resp, r, err := apiClient.TenantsAPI.CreateTenant(context.Background()).CreateTenantRequest(createTenantRequest).Execute()
	if err != nil {
		fmt.Fprintf(os.Stderr, "Error when calling `TenantsAPI.CreateTenant``: %v\n", err)
		fmt.Fprintf(os.Stderr, "Full HTTP response: %v\n", r)
	}
	// response from `CreateTenant`: CreateTenantResponse
	fmt.Fprintf(os.Stdout, "Response from `TenantsAPI.CreateTenant`: %v\n", resp)
}
```

### Path Parameters

### Other Parameters

Other parameters are passed through a pointer to a apiCreateTenantRequest struct via the builder pattern

| Name                    | Type                                              | Description | Notes |
| ----------------------- | ------------------------------------------------- | ----------- | ----- |
| **createTenantRequest** | [**CreateTenantRequest**](CreateTenantRequest.md) |             |

### Return type

[**CreateTenantResponse**](CreateTenantResponse.md)

### Authorization

[ServiceKeyAuth](../README.md#ServiceKeyAuth), [CookieAuth](../README.md#CookieAuth), [AppKeyAuth](../README.md#AppKeyAuth), [SessionTokenAuth](../README.md#SessionTokenAuth)

### HTTP request headers

- **Content-Type**: application/json
- **Accept**: application/json, application/problem+json

[[Back to top]](#) [[Back to API list]](../README.md#documentation-for-api-endpoints)
[[Back to Model list]](../README.md#documentation-for-models)
[[Back to README]](../README.md)

## DeleteTenant

> DeleteTenantResponse DeleteTenant(ctx).Execute()

Delete the current tenant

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
	resp, r, err := apiClient.TenantsAPI.DeleteTenant(context.Background()).Execute()
	if err != nil {
		fmt.Fprintf(os.Stderr, "Error when calling `TenantsAPI.DeleteTenant``: %v\n", err)
		fmt.Fprintf(os.Stderr, "Full HTTP response: %v\n", r)
	}
	// response from `DeleteTenant`: DeleteTenantResponse
	fmt.Fprintf(os.Stdout, "Response from `TenantsAPI.DeleteTenant`: %v\n", resp)
}
```

### Path Parameters

This endpoint does not need any parameter.

### Other Parameters

Other parameters are passed through a pointer to a apiDeleteTenantRequest struct via the builder pattern

### Return type

[**DeleteTenantResponse**](DeleteTenantResponse.md)

### Authorization

[ServiceKeyAuth](../README.md#ServiceKeyAuth), [CookieAuth](../README.md#CookieAuth), [AppKeyAuth](../README.md#AppKeyAuth), [SessionTokenAuth](../README.md#SessionTokenAuth)

### HTTP request headers

- **Content-Type**: Not defined
- **Accept**: application/json, application/problem+json

[[Back to top]](#) [[Back to API list]](../README.md#documentation-for-api-endpoints)
[[Back to Model list]](../README.md#documentation-for-models)
[[Back to README]](../README.md)

## GetTenantByID

> AuthTenant GetTenantByID(ctx, tenantId).Execute()

Get tenant by ID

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
	tenantId := "tenantId_example" // string | 

	configuration := openapiclient.NewConfiguration()
	apiClient := openapiclient.NewAPIClient(configuration)
	resp, r, err := apiClient.TenantsAPI.GetTenantByID(context.Background(), tenantId).Execute()
	if err != nil {
		fmt.Fprintf(os.Stderr, "Error when calling `TenantsAPI.GetTenantByID``: %v\n", err)
		fmt.Fprintf(os.Stderr, "Full HTTP response: %v\n", r)
	}
	// response from `GetTenantByID`: AuthTenant
	fmt.Fprintf(os.Stdout, "Response from `TenantsAPI.GetTenantByID`: %v\n", resp)
}
```

### Path Parameters

| Name         | Type                | Description                                                                 | Notes |
| ------------ | ------------------- | --------------------------------------------------------------------------- | ----- |
| **ctx**      | **context.Context** | context for authentication, logging, cancellation, deadlines, tracing, etc. |
| **tenantId** | **string**          |                                                                             |

### Other Parameters

Other parameters are passed through a pointer to a apiGetTenantByIDRequest struct via the builder pattern

| Name | Type | Description | Notes |
| ---- | ---- | ----------- | ----- |

### Return type

[**AuthTenant**](AuthTenant.md)

### Authorization

[ServiceKeyAuth](../README.md#ServiceKeyAuth)

### HTTP request headers

- **Content-Type**: Not defined
- **Accept**: application/json, application/problem+json

[[Back to top]](#) [[Back to API list]](../README.md#documentation-for-api-endpoints)
[[Back to Model list]](../README.md#documentation-for-models)
[[Back to README]](../README.md)

## GetTenantByStripeCustomerID

> AuthTenant GetTenantByStripeCustomerID(ctx, stripeCustomerId).Execute()

Get tenant by Stripe customer ID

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
	stripeCustomerId := "stripeCustomerId_example" // string | 

	configuration := openapiclient.NewConfiguration()
	apiClient := openapiclient.NewAPIClient(configuration)
	resp, r, err := apiClient.TenantsAPI.GetTenantByStripeCustomerID(context.Background(), stripeCustomerId).Execute()
	if err != nil {
		fmt.Fprintf(os.Stderr, "Error when calling `TenantsAPI.GetTenantByStripeCustomerID``: %v\n", err)
		fmt.Fprintf(os.Stderr, "Full HTTP response: %v\n", r)
	}
	// response from `GetTenantByStripeCustomerID`: AuthTenant
	fmt.Fprintf(os.Stdout, "Response from `TenantsAPI.GetTenantByStripeCustomerID`: %v\n", resp)
}
```

### Path Parameters

| Name                 | Type                | Description                                                                 | Notes |
| -------------------- | ------------------- | --------------------------------------------------------------------------- | ----- |
| **ctx**              | **context.Context** | context for authentication, logging, cancellation, deadlines, tracing, etc. |
| **stripeCustomerId** | **string**          |                                                                             |

### Other Parameters

Other parameters are passed through a pointer to a apiGetTenantByStripeCustomerIDRequest struct via the builder pattern

| Name | Type | Description | Notes |
| ---- | ---- | ----------- | ----- |

### Return type

[**AuthTenant**](AuthTenant.md)

### Authorization

[ServiceKeyAuth](../README.md#ServiceKeyAuth)

### HTTP request headers

- **Content-Type**: Not defined
- **Accept**: application/json, application/problem+json

[[Back to top]](#) [[Back to API list]](../README.md#documentation-for-api-endpoints)
[[Back to Model list]](../README.md#documentation-for-models)
[[Back to README]](../README.md)

## SwitchActiveTenant

> SwitchActiveResponse SwitchActiveTenant(ctx).SwitchActiveRequest(switchActiveRequest).Execute()

Switch the active tenant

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
	switchActiveRequest := *openapiclient.NewSwitchActiveRequest("TenantId_example") // SwitchActiveRequest | 

	configuration := openapiclient.NewConfiguration()
	apiClient := openapiclient.NewAPIClient(configuration)
	resp, r, err := apiClient.TenantsAPI.SwitchActiveTenant(context.Background()).SwitchActiveRequest(switchActiveRequest).Execute()
	if err != nil {
		fmt.Fprintf(os.Stderr, "Error when calling `TenantsAPI.SwitchActiveTenant``: %v\n", err)
		fmt.Fprintf(os.Stderr, "Full HTTP response: %v\n", r)
	}
	// response from `SwitchActiveTenant`: SwitchActiveResponse
	fmt.Fprintf(os.Stdout, "Response from `TenantsAPI.SwitchActiveTenant`: %v\n", resp)
}
```

### Path Parameters

### Other Parameters

Other parameters are passed through a pointer to a apiSwitchActiveTenantRequest struct via the builder pattern

| Name                    | Type                                              | Description | Notes |
| ----------------------- | ------------------------------------------------- | ----------- | ----- |
| **switchActiveRequest** | [**SwitchActiveRequest**](SwitchActiveRequest.md) |             |

### Return type

[**SwitchActiveResponse**](SwitchActiveResponse.md)

### Authorization

[ServiceKeyAuth](../README.md#ServiceKeyAuth), [CookieAuth](../README.md#CookieAuth), [AppKeyAuth](../README.md#AppKeyAuth), [SessionTokenAuth](../README.md#SessionTokenAuth)

### HTTP request headers

- **Content-Type**: application/json
- **Accept**: application/json, application/problem+json

[[Back to top]](#) [[Back to API list]](../README.md#documentation-for-api-endpoints)
[[Back to Model list]](../README.md#documentation-for-models)
[[Back to README]](../README.md)
