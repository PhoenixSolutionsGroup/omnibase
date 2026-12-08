# PlatformApi

All URIs are relative to _https://api.omnibase.tech_

| Method                                                                | HTTP request                 | Description                       |
| --------------------------------------------------------------------- | ---------------------------- | --------------------------------- |
| [**getPlatformRequirements**](PlatformApi.md#getplatformrequirements) | **GET** /api/v1/requirements | Get platform service requirements |

## getPlatformRequirements

> PlatformRequirements getPlatformRequirements()

Get platform service requirements

### Example

```ts
import { Configuration, PlatformApi } from "@omnibase/core-js";
import type { GetPlatformRequirementsRequest } from "@omnibase/core-js";

async function example() {
	console.log("🚀 Testing @omnibase/core-js SDK...");
	const api = new PlatformApi();

	try {
		const data = await api.getPlatformRequirements();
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

[**PlatformRequirements**](PlatformRequirements.md)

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
