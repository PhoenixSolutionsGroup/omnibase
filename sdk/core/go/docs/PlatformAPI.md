# \PlatformAPI

All URIs are relative to _https://api.omnibase.tech_

| Method                                                                | HTTP request                 | Description                       |
| --------------------------------------------------------------------- | ---------------------------- | --------------------------------- |
| [**GetPlatformRequirements**](PlatformAPI.md#GetPlatformRequirements) | **Get** /api/v1/requirements | Get platform service requirements |

## GetPlatformRequirements

> PlatformRequirements GetPlatformRequirements(ctx).Execute()

Get platform service requirements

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
	resp, r, err := apiClient.PlatformAPI.GetPlatformRequirements(context.Background()).Execute()
	if err != nil {
		fmt.Fprintf(os.Stderr, "Error when calling `PlatformAPI.GetPlatformRequirements``: %v\n", err)
		fmt.Fprintf(os.Stderr, "Full HTTP response: %v\n", r)
	}
	// response from `GetPlatformRequirements`: PlatformRequirements
	fmt.Fprintf(os.Stdout, "Response from `PlatformAPI.GetPlatformRequirements`: %v\n", resp)
}
```

### Path Parameters

This endpoint does not need any parameter.

### Other Parameters

Other parameters are passed through a pointer to a apiGetPlatformRequirementsRequest struct via the builder pattern

### Return type

[**PlatformRequirements**](PlatformRequirements.md)

### Authorization

No authorization required

### HTTP request headers

- **Content-Type**: Not defined
- **Accept**: application/json, application/problem+json

[[Back to top]](#) [[Back to API list]](../README.md#documentation-for-api-endpoints)
[[Back to Model list]](../README.md#documentation-for-models)
[[Back to README]](../README.md)
