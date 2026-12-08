# EmailApi

All URIs are relative to _https://api.omnibase.tech_

| Method                                                                                 | HTTP request                                           | Description                              |
| -------------------------------------------------------------------------------------- | ------------------------------------------------------ | ---------------------------------------- |
| [**createOrUpdateEmailTemplate**](EmailApi.md#createorupdateemailtemplate)             | **POST** /api/v1/email/templates                       | Create or update email template          |
| [**createOrUpdateSystemEmailTemplate**](EmailApi.md#createorupdatesystememailtemplate) | **POST** /api/v1/email/system-templates                | Create or update a system email template |
| [**deleteEmailTemplate**](EmailApi.md#deleteemailtemplate)                             | **DELETE** /api/v1/email/templates/{type}              | Delete email template                    |
| [**deleteSystemEmailTemplate**](EmailApi.md#deletesystememailtemplate)                 | **DELETE** /api/v1/email/system-templates/{name}       | Delete a system email template           |
| [**getEmailTemplates**](EmailApi.md#getemailtemplates)                                 | **GET** /api/v1/email/templates                        | Get all email templates                  |
| [**getSystemEmailTemplates**](EmailApi.md#getsystememailtemplates)                     | **GET** /api/v1/email/system-templates                 | Get all system email templates           |
| [**sendEmail**](EmailApi.md#sendemail)                                                 | **POST** /api/v1/email/send                            | Send an email using an app template      |
| [**sendEmailHTML**](EmailApi.md#sendemailhtml)                                         | **POST** /api/v1/email/send/html                       | Send a raw HTML email                    |
| [**serveEmailTemplate**](EmailApi.md#serveemailtemplate)                               | **GET** /api/v1/email/templates/{template_name}/{type} | Serve an email template file             |
| [**serveSystemEmailTemplate**](EmailApi.md#servesystememailtemplate)                   | **GET** /api/v1/email/system-templates/{name}/{type}   | Serve a system email template file       |

## createOrUpdateEmailTemplate

> UpsertTemplateResponse createOrUpdateEmailTemplate(upsertTemplateRequest)

Create or update email template

### Example

```ts
import {
  Configuration,
  EmailApi,
} from '@omnibase/core-js';
import type { CreateOrUpdateEmailTemplateRequest } from '@omnibase/core-js';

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
  const api = new EmailApi(config);

  const body = {
    // UpsertTemplateRequest
    upsertTemplateRequest: ...,
  } satisfies CreateOrUpdateEmailTemplateRequest;

  try {
    const data = await api.createOrUpdateEmailTemplate(body);
    console.log(data);
  } catch (error) {
    console.error(error);
  }
}

// Run the test
example().catch(console.error);
```

### Parameters

| Name                      | Type                                              | Description | Notes |
| ------------------------- | ------------------------------------------------- | ----------- | ----- |
| **upsertTemplateRequest** | [UpsertTemplateRequest](UpsertTemplateRequest.md) |             |       |

### Return type

[**UpsertTemplateResponse**](UpsertTemplateResponse.md)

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

## createOrUpdateSystemEmailTemplate

> UpsertSystemTemplateResponse createOrUpdateSystemEmailTemplate(upsertSystemTemplateRequest)

Create or update a system email template

### Example

```ts
import {
  Configuration,
  EmailApi,
} from '@omnibase/core-js';
import type { CreateOrUpdateSystemEmailTemplateRequest } from '@omnibase/core-js';

async function example() {
  console.log("🚀 Testing @omnibase/core-js SDK...");
  const config = new Configuration({ 
    // To configure API key authorization: ServiceKeyAuth
    apiKey: "YOUR API KEY",
  });
  const api = new EmailApi(config);

  const body = {
    // UpsertSystemTemplateRequest
    upsertSystemTemplateRequest: ...,
  } satisfies CreateOrUpdateSystemEmailTemplateRequest;

  try {
    const data = await api.createOrUpdateSystemEmailTemplate(body);
    console.log(data);
  } catch (error) {
    console.error(error);
  }
}

// Run the test
example().catch(console.error);
```

### Parameters

| Name                            | Type                                                          | Description | Notes |
| ------------------------------- | ------------------------------------------------------------- | ----------- | ----- |
| **upsertSystemTemplateRequest** | [UpsertSystemTemplateRequest](UpsertSystemTemplateRequest.md) |             |       |

### Return type

[**UpsertSystemTemplateResponse**](UpsertSystemTemplateResponse.md)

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

## deleteEmailTemplate

> DeleteTemplateResponse deleteEmailTemplate(type)

Delete email template

### Example

```ts
import { Configuration, EmailApi } from "@omnibase/core-js";
import type { DeleteEmailTemplateRequest } from "@omnibase/core-js";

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
	const api = new EmailApi(config);

	const body = {
		// string
		type: type_example,
	} satisfies DeleteEmailTemplateRequest;

	try {
		const data = await api.deleteEmailTemplate(body);
		console.log(data);
	} catch (error) {
		console.error(error);
	}
}

// Run the test
example().catch(console.error);
```

### Parameters

| Name     | Type     | Description | Notes                     |
| -------- | -------- | ----------- | ------------------------- |
| **type** | `string` |             | [Defaults to `undefined`] |

### Return type

[**DeleteTemplateResponse**](DeleteTemplateResponse.md)

### Authorization

[ServiceKeyAuth](../README.md#ServiceKeyAuth), [CookieAuth](../README.md#CookieAuth), [AppKeyAuth](../README.md#AppKeyAuth), [SessionTokenAuth](../README.md#SessionTokenAuth)

### HTTP request headers

- **Content-Type**: Not defined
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

## deleteSystemEmailTemplate

> DeleteSystemTemplateResponse deleteSystemEmailTemplate(name)

Delete a system email template

### Example

```ts
import { Configuration, EmailApi } from "@omnibase/core-js";
import type { DeleteSystemEmailTemplateRequest } from "@omnibase/core-js";

async function example() {
	console.log("🚀 Testing @omnibase/core-js SDK...");
	const config = new Configuration({
		// To configure API key authorization: ServiceKeyAuth
		apiKey: "YOUR API KEY",
	});
	const api = new EmailApi(config);

	const body = {
		// string
		name: name_example,
	} satisfies DeleteSystemEmailTemplateRequest;

	try {
		const data = await api.deleteSystemEmailTemplate(body);
		console.log(data);
	} catch (error) {
		console.error(error);
	}
}

// Run the test
example().catch(console.error);
```

### Parameters

| Name     | Type     | Description | Notes                     |
| -------- | -------- | ----------- | ------------------------- |
| **name** | `string` |             | [Defaults to `undefined`] |

### Return type

[**DeleteSystemTemplateResponse**](DeleteSystemTemplateResponse.md)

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
| **404**     | Not Found             | -                |
| **422**     | Unprocessable Entity  | -                |
| **500**     | Internal Server Error | -                |

[[Back to top]](#) [[Back to API list]](../README.md#api-endpoints) [[Back to Model list]](../README.md#models) [[Back to README]](../README.md)

## getEmailTemplates

> ListTemplatesResponse getEmailTemplates()

Get all email templates

### Example

```ts
import { Configuration, EmailApi } from "@omnibase/core-js";
import type { GetEmailTemplatesRequest } from "@omnibase/core-js";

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
	const api = new EmailApi(config);

	try {
		const data = await api.getEmailTemplates();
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

[**ListTemplatesResponse**](ListTemplatesResponse.md)

### Authorization

[ServiceKeyAuth](../README.md#ServiceKeyAuth), [CookieAuth](../README.md#CookieAuth), [AppKeyAuth](../README.md#AppKeyAuth), [SessionTokenAuth](../README.md#SessionTokenAuth)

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

## getSystemEmailTemplates

> ListSystemTemplatesResponse getSystemEmailTemplates()

Get all system email templates

### Example

```ts
import { Configuration, EmailApi } from "@omnibase/core-js";
import type { GetSystemEmailTemplatesRequest } from "@omnibase/core-js";

async function example() {
	console.log("🚀 Testing @omnibase/core-js SDK...");
	const config = new Configuration({
		// To configure API key authorization: ServiceKeyAuth
		apiKey: "YOUR API KEY",
	});
	const api = new EmailApi(config);

	try {
		const data = await api.getSystemEmailTemplates();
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

[**ListSystemTemplatesResponse**](ListSystemTemplatesResponse.md)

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

## sendEmail

> SendResponse sendEmail(sendTemplateRequest)

Send an email using an app template

### Example

```ts
import {
  Configuration,
  EmailApi,
} from '@omnibase/core-js';
import type { SendEmailRequest } from '@omnibase/core-js';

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
  const api = new EmailApi(config);

  const body = {
    // SendTemplateRequest
    sendTemplateRequest: ...,
  } satisfies SendEmailRequest;

  try {
    const data = await api.sendEmail(body);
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
| **sendTemplateRequest** | [SendTemplateRequest](SendTemplateRequest.md) |             |       |

### Return type

[**SendResponse**](SendResponse.md)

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
| **404**     | Not Found             | -                |
| **422**     | Unprocessable Entity  | -                |
| **429**     | Too Many Requests     | -                |
| **500**     | Internal Server Error | -                |

[[Back to top]](#) [[Back to API list]](../README.md#api-endpoints) [[Back to Model list]](../README.md#models) [[Back to README]](../README.md)

## sendEmailHTML

> SendResponse sendEmailHTML(sendHTMLRequest)

Send a raw HTML email

### Example

```ts
import {
  Configuration,
  EmailApi,
} from '@omnibase/core-js';
import type { SendEmailHTMLRequest } from '@omnibase/core-js';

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
  const api = new EmailApi(config);

  const body = {
    // SendHTMLRequest
    sendHTMLRequest: ...,
  } satisfies SendEmailHTMLRequest;

  try {
    const data = await api.sendEmailHTML(body);
    console.log(data);
  } catch (error) {
    console.error(error);
  }
}

// Run the test
example().catch(console.error);
```

### Parameters

| Name                | Type                                  | Description | Notes |
| ------------------- | ------------------------------------- | ----------- | ----- |
| **sendHTMLRequest** | [SendHTMLRequest](SendHTMLRequest.md) |             |       |

### Return type

[**SendResponse**](SendResponse.md)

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
| **429**     | Too Many Requests     | -                |
| **500**     | Internal Server Error | -                |

[[Back to top]](#) [[Back to API list]](../README.md#api-endpoints) [[Back to Model list]](../README.md#models) [[Back to README]](../README.md)

## serveEmailTemplate

> string serveEmailTemplate(templateName, type)

Serve an email template file

### Example

```ts
import { Configuration, EmailApi } from "@omnibase/core-js";
import type { ServeEmailTemplateRequest } from "@omnibase/core-js";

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
	const api = new EmailApi(config);

	const body = {
		// string
		templateName: templateName_example,
		// string
		type: type_example,
	} satisfies ServeEmailTemplateRequest;

	try {
		const data = await api.serveEmailTemplate(body);
		console.log(data);
	} catch (error) {
		console.error(error);
	}
}

// Run the test
example().catch(console.error);
```

### Parameters

| Name             | Type     | Description | Notes                     |
| ---------------- | -------- | ----------- | ------------------------- |
| **templateName** | `string` |             | [Defaults to `undefined`] |
| **type**         | `string` |             | [Defaults to `undefined`] |

### Return type

**string**

### Authorization

[ServiceKeyAuth](../README.md#ServiceKeyAuth), [CookieAuth](../README.md#CookieAuth), [AppKeyAuth](../README.md#AppKeyAuth), [SessionTokenAuth](../README.md#SessionTokenAuth)

### HTTP request headers

- **Content-Type**: Not defined
- **Accept**: `application/json`, `application/problem+json`

### HTTP response details

| Status code | Description           | Response headers                                |
| ----------- | --------------------- | ----------------------------------------------- |
| **200**     | OK                    | * Cache-Control -  <br>  * Content-Type -  <br> |
| **400**     | Bad Request           | -                                               |
| **401**     | Unauthorized          | -                                               |
| **404**     | Not Found             | -                                               |
| **422**     | Unprocessable Entity  | -                                               |
| **500**     | Internal Server Error | -                                               |

[[Back to top]](#) [[Back to API list]](../README.md#api-endpoints) [[Back to Model list]](../README.md#models) [[Back to README]](../README.md)

## serveSystemEmailTemplate

> string serveSystemEmailTemplate(name, type)

Serve a system email template file

### Example

```ts
import { Configuration, EmailApi } from "@omnibase/core-js";
import type { ServeSystemEmailTemplateRequest } from "@omnibase/core-js";

async function example() {
	console.log("🚀 Testing @omnibase/core-js SDK...");
	const config = new Configuration({
		// To configure API key authorization: ServiceKeyAuth
		apiKey: "YOUR API KEY",
	});
	const api = new EmailApi(config);

	const body = {
		// string
		name: name_example,
		// string
		type: type_example,
	} satisfies ServeSystemEmailTemplateRequest;

	try {
		const data = await api.serveSystemEmailTemplate(body);
		console.log(data);
	} catch (error) {
		console.error(error);
	}
}

// Run the test
example().catch(console.error);
```

### Parameters

| Name     | Type     | Description | Notes                     |
| -------- | -------- | ----------- | ------------------------- |
| **name** | `string` |             | [Defaults to `undefined`] |
| **type** | `string` |             | [Defaults to `undefined`] |

### Return type

**string**

### Authorization

[ServiceKeyAuth](../README.md#ServiceKeyAuth)

### HTTP request headers

- **Content-Type**: Not defined
- **Accept**: `application/json`, `application/problem+json`

### HTTP response details

| Status code | Description           | Response headers                                |
| ----------- | --------------------- | ----------------------------------------------- |
| **200**     | OK                    | * Cache-Control -  <br>  * Content-Type -  <br> |
| **400**     | Bad Request           | -                                               |
| **401**     | Unauthorized          | -                                               |
| **404**     | Not Found             | -                                               |
| **422**     | Unprocessable Entity  | -                                               |
| **500**     | Internal Server Error | -                                               |

[[Back to top]](#) [[Back to API list]](../README.md#api-endpoints) [[Back to Model list]](../README.md#models) [[Back to README]](../README.md)
