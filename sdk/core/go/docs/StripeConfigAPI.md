# \StripeConfigAPI

All URIs are relative to _https://api.omnibase.tech_

| Method                                                                  | HTTP request                                     | Description               |
| ----------------------------------------------------------------------- | ------------------------------------------------ | ------------------------- |
| [**ArchiveAllStripeConfig**](StripeConfigAPI.md#ArchiveAllStripeConfig) | **Post** /api/v1/stripe/admin/config/archive-all | Archive all Stripe config |
| [**GetStripeConfigHistory**](StripeConfigAPI.md#GetStripeConfigHistory) | **Get** /api/v1/stripe/admin/config/history      | Get config history        |
| [**GetStripeConfigStatus**](StripeConfigAPI.md#GetStripeConfigStatus)   | **Post** /api/v1/stripe/admin/config/status      | Get Stripe config status  |
| [**PullStripeConfig**](StripeConfigAPI.md#PullStripeConfig)             | **Get** /api/v1/stripe/admin/config/pull         | Pull config from Stripe   |
| [**UpdateStripeConfig**](StripeConfigAPI.md#UpdateStripeConfig)         | **Post** /api/v1/stripe/admin/config             | Update Stripe config      |
| [**ValidateStripeConfig**](StripeConfigAPI.md#ValidateStripeConfig)     | **Post** /api/v1/stripe/admin/config/validate    | Validate Stripe config    |

## ArchiveAllStripeConfig

> ArchiveAllResponse ArchiveAllStripeConfig(ctx).ArchiveAllInputBody(archiveAllInputBody).Execute()

Archive all Stripe config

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
	archiveAllInputBody := *openapiclient.NewArchiveAllInputBody() // ArchiveAllInputBody | 

	configuration := openapiclient.NewConfiguration()
	apiClient := openapiclient.NewAPIClient(configuration)
	resp, r, err := apiClient.StripeConfigAPI.ArchiveAllStripeConfig(context.Background()).ArchiveAllInputBody(archiveAllInputBody).Execute()
	if err != nil {
		fmt.Fprintf(os.Stderr, "Error when calling `StripeConfigAPI.ArchiveAllStripeConfig``: %v\n", err)
		fmt.Fprintf(os.Stderr, "Full HTTP response: %v\n", r)
	}
	// response from `ArchiveAllStripeConfig`: ArchiveAllResponse
	fmt.Fprintf(os.Stdout, "Response from `StripeConfigAPI.ArchiveAllStripeConfig`: %v\n", resp)
}
```

### Path Parameters

### Other Parameters

Other parameters are passed through a pointer to a apiArchiveAllStripeConfigRequest struct via the builder pattern

| Name                    | Type                                              | Description | Notes |
| ----------------------- | ------------------------------------------------- | ----------- | ----- |
| **archiveAllInputBody** | [**ArchiveAllInputBody**](ArchiveAllInputBody.md) |             |

### Return type

[**ArchiveAllResponse**](ArchiveAllResponse.md)

### Authorization

[ServiceKeyAuth](../README.md#ServiceKeyAuth)

### HTTP request headers

- **Content-Type**: application/json
- **Accept**: application/json, application/problem+json

[[Back to top]](#) [[Back to API list]](../README.md#documentation-for-api-endpoints)
[[Back to Model list]](../README.md#documentation-for-models)
[[Back to README]](../README.md)

## GetStripeConfigHistory

> ConfigHistoryResponse GetStripeConfigHistory(ctx).Limit(limit).Offset(offset).Execute()

Get config history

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
	limit := int64(789) // int64 |  (optional) (default to 10)
	offset := int64(789) // int64 |  (optional) (default to 0)

	configuration := openapiclient.NewConfiguration()
	apiClient := openapiclient.NewAPIClient(configuration)
	resp, r, err := apiClient.StripeConfigAPI.GetStripeConfigHistory(context.Background()).Limit(limit).Offset(offset).Execute()
	if err != nil {
		fmt.Fprintf(os.Stderr, "Error when calling `StripeConfigAPI.GetStripeConfigHistory``: %v\n", err)
		fmt.Fprintf(os.Stderr, "Full HTTP response: %v\n", r)
	}
	// response from `GetStripeConfigHistory`: ConfigHistoryResponse
	fmt.Fprintf(os.Stdout, "Response from `StripeConfigAPI.GetStripeConfigHistory`: %v\n", resp)
}
```

### Path Parameters

### Other Parameters

Other parameters are passed through a pointer to a apiGetStripeConfigHistoryRequest struct via the builder pattern

| Name       | Type      | Description | Notes           |
| ---------- | --------- | ----------- | --------------- |
| **limit**  | **int64** |             | [default to 10] |
| **offset** | **int64** |             | [default to 0]  |

### Return type

[**ConfigHistoryResponse**](ConfigHistoryResponse.md)

### Authorization

[ServiceKeyAuth](../README.md#ServiceKeyAuth)

### HTTP request headers

- **Content-Type**: Not defined
- **Accept**: application/json, application/problem+json

[[Back to top]](#) [[Back to API list]](../README.md#documentation-for-api-endpoints)
[[Back to Model list]](../README.md#documentation-for-models)
[[Back to README]](../README.md)

## GetStripeConfigStatus

> ConfigStatus GetStripeConfigStatus(ctx).StripeConfigRequest(stripeConfigRequest).Execute()

Get Stripe config status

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
	stripeConfigRequest := *openapiclient.NewStripeConfigRequest([]openapiclient.Product{*openapiclient.NewProduct("Id_example", "Name_example", []openapiclient.Price{*openapiclient.NewPrice("Currency_example", "Id_example")})}, "Version_example") // StripeConfigRequest | 

	configuration := openapiclient.NewConfiguration()
	apiClient := openapiclient.NewAPIClient(configuration)
	resp, r, err := apiClient.StripeConfigAPI.GetStripeConfigStatus(context.Background()).StripeConfigRequest(stripeConfigRequest).Execute()
	if err != nil {
		fmt.Fprintf(os.Stderr, "Error when calling `StripeConfigAPI.GetStripeConfigStatus``: %v\n", err)
		fmt.Fprintf(os.Stderr, "Full HTTP response: %v\n", r)
	}
	// response from `GetStripeConfigStatus`: ConfigStatus
	fmt.Fprintf(os.Stdout, "Response from `StripeConfigAPI.GetStripeConfigStatus`: %v\n", resp)
}
```

### Path Parameters

### Other Parameters

Other parameters are passed through a pointer to a apiGetStripeConfigStatusRequest struct via the builder pattern

| Name                    | Type                                              | Description | Notes |
| ----------------------- | ------------------------------------------------- | ----------- | ----- |
| **stripeConfigRequest** | [**StripeConfigRequest**](StripeConfigRequest.md) |             |

### Return type

[**ConfigStatus**](ConfigStatus.md)

### Authorization

[ServiceKeyAuth](../README.md#ServiceKeyAuth)

### HTTP request headers

- **Content-Type**: application/json
- **Accept**: application/json, application/problem+json

[[Back to top]](#) [[Back to API list]](../README.md#documentation-for-api-endpoints)
[[Back to Model list]](../README.md#documentation-for-models)
[[Back to README]](../README.md)

## PullStripeConfig

> StripeConfiguration PullStripeConfig(ctx).Execute()

Pull config from Stripe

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
	resp, r, err := apiClient.StripeConfigAPI.PullStripeConfig(context.Background()).Execute()
	if err != nil {
		fmt.Fprintf(os.Stderr, "Error when calling `StripeConfigAPI.PullStripeConfig``: %v\n", err)
		fmt.Fprintf(os.Stderr, "Full HTTP response: %v\n", r)
	}
	// response from `PullStripeConfig`: StripeConfiguration
	fmt.Fprintf(os.Stdout, "Response from `StripeConfigAPI.PullStripeConfig`: %v\n", resp)
}
```

### Path Parameters

This endpoint does not need any parameter.

### Other Parameters

Other parameters are passed through a pointer to a apiPullStripeConfigRequest struct via the builder pattern

### Return type

[**StripeConfiguration**](StripeConfiguration.md)

### Authorization

[ServiceKeyAuth](../README.md#ServiceKeyAuth)

### HTTP request headers

- **Content-Type**: Not defined
- **Accept**: application/json, application/problem+json

[[Back to top]](#) [[Back to API list]](../README.md#documentation-for-api-endpoints)
[[Back to Model list]](../README.md#documentation-for-models)
[[Back to README]](../README.md)

## UpdateStripeConfig

> ConfigResponse UpdateStripeConfig(ctx).StripeConfigRequest(stripeConfigRequest).Execute()

Update Stripe config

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
	stripeConfigRequest := *openapiclient.NewStripeConfigRequest([]openapiclient.Product{*openapiclient.NewProduct("Id_example", "Name_example", []openapiclient.Price{*openapiclient.NewPrice("Currency_example", "Id_example")})}, "Version_example") // StripeConfigRequest | 

	configuration := openapiclient.NewConfiguration()
	apiClient := openapiclient.NewAPIClient(configuration)
	resp, r, err := apiClient.StripeConfigAPI.UpdateStripeConfig(context.Background()).StripeConfigRequest(stripeConfigRequest).Execute()
	if err != nil {
		fmt.Fprintf(os.Stderr, "Error when calling `StripeConfigAPI.UpdateStripeConfig``: %v\n", err)
		fmt.Fprintf(os.Stderr, "Full HTTP response: %v\n", r)
	}
	// response from `UpdateStripeConfig`: ConfigResponse
	fmt.Fprintf(os.Stdout, "Response from `StripeConfigAPI.UpdateStripeConfig`: %v\n", resp)
}
```

### Path Parameters

### Other Parameters

Other parameters are passed through a pointer to a apiUpdateStripeConfigRequest struct via the builder pattern

| Name                    | Type                                              | Description | Notes |
| ----------------------- | ------------------------------------------------- | ----------- | ----- |
| **stripeConfigRequest** | [**StripeConfigRequest**](StripeConfigRequest.md) |             |

### Return type

[**ConfigResponse**](ConfigResponse.md)

### Authorization

[ServiceKeyAuth](../README.md#ServiceKeyAuth)

### HTTP request headers

- **Content-Type**: application/json
- **Accept**: application/json, application/problem+json

[[Back to top]](#) [[Back to API list]](../README.md#documentation-for-api-endpoints)
[[Back to Model list]](../README.md#documentation-for-models)
[[Back to README]](../README.md)

## ValidateStripeConfig

> string ValidateStripeConfig(ctx).StripeConfigRequest(stripeConfigRequest).Execute()

Validate Stripe config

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
	stripeConfigRequest := *openapiclient.NewStripeConfigRequest([]openapiclient.Product{*openapiclient.NewProduct("Id_example", "Name_example", []openapiclient.Price{*openapiclient.NewPrice("Currency_example", "Id_example")})}, "Version_example") // StripeConfigRequest | 

	configuration := openapiclient.NewConfiguration()
	apiClient := openapiclient.NewAPIClient(configuration)
	resp, r, err := apiClient.StripeConfigAPI.ValidateStripeConfig(context.Background()).StripeConfigRequest(stripeConfigRequest).Execute()
	if err != nil {
		fmt.Fprintf(os.Stderr, "Error when calling `StripeConfigAPI.ValidateStripeConfig``: %v\n", err)
		fmt.Fprintf(os.Stderr, "Full HTTP response: %v\n", r)
	}
	// response from `ValidateStripeConfig`: string
	fmt.Fprintf(os.Stdout, "Response from `StripeConfigAPI.ValidateStripeConfig`: %v\n", resp)
}
```

### Path Parameters

### Other Parameters

Other parameters are passed through a pointer to a apiValidateStripeConfigRequest struct via the builder pattern

| Name                    | Type                                              | Description | Notes |
| ----------------------- | ------------------------------------------------- | ----------- | ----- |
| **stripeConfigRequest** | [**StripeConfigRequest**](StripeConfigRequest.md) |             |

### Return type

**string**

### Authorization

[ServiceKeyAuth](../README.md#ServiceKeyAuth)

### HTTP request headers

- **Content-Type**: application/json
- **Accept**: application/json, application/problem+json

[[Back to top]](#) [[Back to API list]](../README.md#documentation-for-api-endpoints)
[[Back to Model list]](../README.md#documentation-for-models)
[[Back to README]](../README.md)
