# StripeConfigApi

All URIs are relative to _https://api.omnibase.tech_

| Method                                                                  | HTTP request                                     | Description               |
| ----------------------------------------------------------------------- | ------------------------------------------------ | ------------------------- |
| [**archiveAllStripeConfig**](StripeConfigApi.md#archiveallstripeconfig) | **POST** /api/v1/stripe/admin/config/archive-all | Archive all Stripe config |
| [**getStripeConfigHistory**](StripeConfigApi.md#getstripeconfighistory) | **GET** /api/v1/stripe/admin/config/history      | Get config history        |
| [**getStripeConfigStatus**](StripeConfigApi.md#getstripeconfigstatus)   | **POST** /api/v1/stripe/admin/config/status      | Get Stripe config status  |
| [**pullStripeConfig**](StripeConfigApi.md#pullstripeconfig)             | **GET** /api/v1/stripe/admin/config/pull         | Pull config from Stripe   |
| [**updateStripeConfig**](StripeConfigApi.md#updatestripeconfig)         | **POST** /api/v1/stripe/admin/config             | Update Stripe config      |
| [**validateStripeConfig**](StripeConfigApi.md#validatestripeconfig)     | **POST** /api/v1/stripe/admin/config/validate    | Validate Stripe config    |

## archiveAllStripeConfig

> ArchiveAllResponse archiveAllStripeConfig(archiveAllInputBody)

Archive all Stripe config

### Example

```ts
import {
  Configuration,
  StripeConfigApi,
} from '@omnibase/core-js';
import type { ArchiveAllStripeConfigRequest } from '@omnibase/core-js';

async function example() {
  console.log("🚀 Testing @omnibase/core-js SDK...");
  const config = new Configuration({ 
    // To configure API key authorization: ServiceKeyAuth
    apiKey: "YOUR API KEY",
  });
  const api = new StripeConfigApi(config);

  const body = {
    // ArchiveAllInputBody
    archiveAllInputBody: ...,
  } satisfies ArchiveAllStripeConfigRequest;

  try {
    const data = await api.archiveAllStripeConfig(body);
    console.log(data);
  } catch (error) {
    console.error(error);
  }
}

// Run the test
example().catch(console.error);
```

### Parameters

| Name                    | Type                                          | Description | Notes |
| ----------------------- | --------------------------------------------- | ----------- | ----- |
| **archiveAllInputBody** | [ArchiveAllInputBody](ArchiveAllInputBody.md) |             |       |

### Return type

[**ArchiveAllResponse**](ArchiveAllResponse.md)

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
| **422**     | Unprocessable Entity  | -                |
| **500**     | Internal Server Error | -                |

[[Back to top]](#) [[Back to API list]](../README.md#api-endpoints) [[Back to Model list]](../README.md#models) [[Back to README]](../README.md)

## getStripeConfigHistory

> ConfigHistoryResponse getStripeConfigHistory(limit, offset)

Get config history

### Example

```ts
import { Configuration, StripeConfigApi } from "@omnibase/core-js";
import type { GetStripeConfigHistoryRequest } from "@omnibase/core-js";

async function example() {
	console.log("🚀 Testing @omnibase/core-js SDK...");
	const config = new Configuration({
		// To configure API key authorization: ServiceKeyAuth
		apiKey: "YOUR API KEY",
	});
	const api = new StripeConfigApi(config);

	const body = {
		// number (optional)
		limit: 789,
		// number (optional)
		offset: 789,
	} satisfies GetStripeConfigHistoryRequest;

	try {
		const data = await api.getStripeConfigHistory(body);
		console.log(data);
	} catch (error) {
		console.error(error);
	}
}

// Run the test
example().catch(console.error);
```

### Parameters

| Name       | Type     | Description | Notes                         |
| ---------- | -------- | ----------- | ----------------------------- |
| **limit**  | `number` |             | [Optional] [Defaults to `10`] |
| **offset** | `number` |             | [Optional] [Defaults to `0`]  |

### Return type

[**ConfigHistoryResponse**](ConfigHistoryResponse.md)

### Authorization

[ServiceKeyAuth](../README.md#ServiceKeyAuth)

### HTTP request headers

- **Content-Type**: Not defined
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

## getStripeConfigStatus

> ConfigStatus getStripeConfigStatus(body)

Get Stripe config status

### Example

```ts
import { Configuration, StripeConfigApi } from "@omnibase/core-js";
import type { GetStripeConfigStatusRequest } from "@omnibase/core-js";

async function example() {
	console.log("🚀 Testing @omnibase/core-js SDK...");
	const config = new Configuration({
		// To configure API key authorization: ServiceKeyAuth
		apiKey: "YOUR API KEY",
	});
	const api = new StripeConfigApi(config);

	const body = {
		// object
		body: Object,
	} satisfies GetStripeConfigStatusRequest;

	try {
		const data = await api.getStripeConfigStatus(body);
		console.log(data);
	} catch (error) {
		console.error(error);
	}
}

// Run the test
example().catch(console.error);
```

### Parameters

| Name     | Type     | Description | Notes |
| -------- | -------- | ----------- | ----- |
| **body** | `object` |             |       |

### Return type

[**ConfigStatus**](ConfigStatus.md)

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
| **422**     | Unprocessable Entity  | -                |
| **500**     | Internal Server Error | -                |

[[Back to top]](#) [[Back to API list]](../README.md#api-endpoints) [[Back to Model list]](../README.md#models) [[Back to README]](../README.md)

## pullStripeConfig

> StripeConfiguration pullStripeConfig()

Pull config from Stripe

### Example

```ts
import { Configuration, StripeConfigApi } from "@omnibase/core-js";
import type { PullStripeConfigRequest } from "@omnibase/core-js";

async function example() {
	console.log("🚀 Testing @omnibase/core-js SDK...");
	const config = new Configuration({
		// To configure API key authorization: ServiceKeyAuth
		apiKey: "YOUR API KEY",
	});
	const api = new StripeConfigApi(config);

	try {
		const data = await api.pullStripeConfig();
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

[**StripeConfiguration**](StripeConfiguration.md)

### Authorization

[ServiceKeyAuth](../README.md#ServiceKeyAuth)

### HTTP request headers

- **Content-Type**: Not defined
- **Accept**: `application/json`, `application/problem+json`

### HTTP response details

| Status code | Description           | Response headers |
| ----------- | --------------------- | ---------------- |
| **200**     | OK                    | -                |
| **400**     | Bad Request           | -                |
| **401**     | Unauthorized          | -                |
| **500**     | Internal Server Error | -                |

[[Back to top]](#) [[Back to API list]](../README.md#api-endpoints) [[Back to Model list]](../README.md#models) [[Back to README]](../README.md)

## updateStripeConfig

> ConfigResponse updateStripeConfig(body)

Update Stripe config

### Example

```ts
import { Configuration, StripeConfigApi } from "@omnibase/core-js";
import type { UpdateStripeConfigRequest } from "@omnibase/core-js";

async function example() {
	console.log("🚀 Testing @omnibase/core-js SDK...");
	const config = new Configuration({
		// To configure API key authorization: ServiceKeyAuth
		apiKey: "YOUR API KEY",
	});
	const api = new StripeConfigApi(config);

	const body = {
		// object
		body: Object,
	} satisfies UpdateStripeConfigRequest;

	try {
		const data = await api.updateStripeConfig(body);
		console.log(data);
	} catch (error) {
		console.error(error);
	}
}

// Run the test
example().catch(console.error);
```

### Parameters

| Name     | Type     | Description | Notes |
| -------- | -------- | ----------- | ----- |
| **body** | `object` |             |       |

### Return type

[**ConfigResponse**](ConfigResponse.md)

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
| **422**     | Unprocessable Entity  | -                |
| **500**     | Internal Server Error | -                |

[[Back to top]](#) [[Back to API list]](../README.md#api-endpoints) [[Back to Model list]](../README.md#models) [[Back to README]](../README.md)

## validateStripeConfig

> string validateStripeConfig(body)

Validate Stripe config

### Example

```ts
import { Configuration, StripeConfigApi } from "@omnibase/core-js";
import type { ValidateStripeConfigRequest } from "@omnibase/core-js";

async function example() {
	console.log("🚀 Testing @omnibase/core-js SDK...");
	const config = new Configuration({
		// To configure API key authorization: ServiceKeyAuth
		apiKey: "YOUR API KEY",
	});
	const api = new StripeConfigApi(config);

	const body = {
		// object
		body: Object,
	} satisfies ValidateStripeConfigRequest;

	try {
		const data = await api.validateStripeConfig(body);
		console.log(data);
	} catch (error) {
		console.error(error);
	}
}

// Run the test
example().catch(console.error);
```

### Parameters

| Name     | Type     | Description | Notes |
| -------- | -------- | ----------- | ----- |
| **body** | `object` |             |       |

### Return type

**string**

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
| **422**     | Unprocessable Entity  | -                |
| **500**     | Internal Server Error | -                |

[[Back to top]](#) [[Back to API list]](../README.md#api-endpoints) [[Back to Model list]](../README.md#models) [[Back to README]](../README.md)
