# \EmailAPI

All URIs are relative to _https://api.omnibase.tech_

| Method                                                                                 | HTTP request                                           | Description                              |
| -------------------------------------------------------------------------------------- | ------------------------------------------------------ | ---------------------------------------- |
| [**CreateOrUpdateEmailTemplate**](EmailAPI.md#CreateOrUpdateEmailTemplate)             | **Post** /api/v1/email/templates                       | Create or update email template          |
| [**CreateOrUpdateSystemEmailTemplate**](EmailAPI.md#CreateOrUpdateSystemEmailTemplate) | **Post** /api/v1/email/system-templates                | Create or update a system email template |
| [**DeleteEmailTemplate**](EmailAPI.md#DeleteEmailTemplate)                             | **Delete** /api/v1/email/templates/{type}              | Delete email template                    |
| [**DeleteSystemEmailTemplate**](EmailAPI.md#DeleteSystemEmailTemplate)                 | **Delete** /api/v1/email/system-templates/{name}       | Delete a system email template           |
| [**GetEmailTemplates**](EmailAPI.md#GetEmailTemplates)                                 | **Get** /api/v1/email/templates                        | Get all email templates                  |
| [**GetSystemEmailTemplates**](EmailAPI.md#GetSystemEmailTemplates)                     | **Get** /api/v1/email/system-templates                 | Get all system email templates           |
| [**SendEmail**](EmailAPI.md#SendEmail)                                                 | **Post** /api/v1/email/send                            | Send an email using an app template      |
| [**SendEmailHTML**](EmailAPI.md#SendEmailHTML)                                         | **Post** /api/v1/email/send/html                       | Send a raw HTML email                    |
| [**ServeEmailTemplate**](EmailAPI.md#ServeEmailTemplate)                               | **Get** /api/v1/email/templates/{template_name}/{type} | Serve an email template file             |
| [**ServeSystemEmailTemplate**](EmailAPI.md#ServeSystemEmailTemplate)                   | **Get** /api/v1/email/system-templates/{name}/{type}   | Serve a system email template file       |

## CreateOrUpdateEmailTemplate

> UpsertTemplateResponse CreateOrUpdateEmailTemplate(ctx).UpsertTemplateRequest(upsertTemplateRequest).Execute()

Create or update email template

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
	upsertTemplateRequest := *openapiclient.NewUpsertTemplateRequest("HtmlBody_example", "Subject_example", "Type_example") // UpsertTemplateRequest | 

	configuration := openapiclient.NewConfiguration()
	apiClient := openapiclient.NewAPIClient(configuration)
	resp, r, err := apiClient.EmailAPI.CreateOrUpdateEmailTemplate(context.Background()).UpsertTemplateRequest(upsertTemplateRequest).Execute()
	if err != nil {
		fmt.Fprintf(os.Stderr, "Error when calling `EmailAPI.CreateOrUpdateEmailTemplate``: %v\n", err)
		fmt.Fprintf(os.Stderr, "Full HTTP response: %v\n", r)
	}
	// response from `CreateOrUpdateEmailTemplate`: UpsertTemplateResponse
	fmt.Fprintf(os.Stdout, "Response from `EmailAPI.CreateOrUpdateEmailTemplate`: %v\n", resp)
}
```

### Path Parameters

### Other Parameters

Other parameters are passed through a pointer to a apiCreateOrUpdateEmailTemplateRequest struct via the builder pattern

| Name                      | Type                                                  | Description | Notes |
| ------------------------- | ----------------------------------------------------- | ----------- | ----- |
| **upsertTemplateRequest** | [**UpsertTemplateRequest**](UpsertTemplateRequest.md) |             |

### Return type

[**UpsertTemplateResponse**](UpsertTemplateResponse.md)

### Authorization

[ServiceKeyAuth](../README.md#ServiceKeyAuth), [CookieAuth](../README.md#CookieAuth), [AppKeyAuth](../README.md#AppKeyAuth), [SessionTokenAuth](../README.md#SessionTokenAuth)

### HTTP request headers

- **Content-Type**: application/json
- **Accept**: application/json, application/problem+json

[[Back to top]](#) [[Back to API list]](../README.md#documentation-for-api-endpoints)
[[Back to Model list]](../README.md#documentation-for-models)
[[Back to README]](../README.md)

## CreateOrUpdateSystemEmailTemplate

> UpsertSystemTemplateResponse CreateOrUpdateSystemEmailTemplate(ctx).UpsertSystemTemplateRequest(upsertSystemTemplateRequest).Execute()

Create or update a system email template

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
	upsertSystemTemplateRequest := *openapiclient.NewUpsertSystemTemplateRequest("HtmlBody_example", "Name_example", "Subject_example") // UpsertSystemTemplateRequest | 

	configuration := openapiclient.NewConfiguration()
	apiClient := openapiclient.NewAPIClient(configuration)
	resp, r, err := apiClient.EmailAPI.CreateOrUpdateSystemEmailTemplate(context.Background()).UpsertSystemTemplateRequest(upsertSystemTemplateRequest).Execute()
	if err != nil {
		fmt.Fprintf(os.Stderr, "Error when calling `EmailAPI.CreateOrUpdateSystemEmailTemplate``: %v\n", err)
		fmt.Fprintf(os.Stderr, "Full HTTP response: %v\n", r)
	}
	// response from `CreateOrUpdateSystemEmailTemplate`: UpsertSystemTemplateResponse
	fmt.Fprintf(os.Stdout, "Response from `EmailAPI.CreateOrUpdateSystemEmailTemplate`: %v\n", resp)
}
```

### Path Parameters

### Other Parameters

Other parameters are passed through a pointer to a apiCreateOrUpdateSystemEmailTemplateRequest struct via the builder pattern

| Name                            | Type                                                              | Description | Notes |
| ------------------------------- | ----------------------------------------------------------------- | ----------- | ----- |
| **upsertSystemTemplateRequest** | [**UpsertSystemTemplateRequest**](UpsertSystemTemplateRequest.md) |             |

### Return type

[**UpsertSystemTemplateResponse**](UpsertSystemTemplateResponse.md)

### Authorization

[ServiceKeyAuth](../README.md#ServiceKeyAuth)

### HTTP request headers

- **Content-Type**: application/json
- **Accept**: application/json, application/problem+json

[[Back to top]](#) [[Back to API list]](../README.md#documentation-for-api-endpoints)
[[Back to Model list]](../README.md#documentation-for-models)
[[Back to README]](../README.md)

## DeleteEmailTemplate

> DeleteTemplateResponse DeleteEmailTemplate(ctx, type_).Execute()

Delete email template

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
	type_ := "type__example" // string | 

	configuration := openapiclient.NewConfiguration()
	apiClient := openapiclient.NewAPIClient(configuration)
	resp, r, err := apiClient.EmailAPI.DeleteEmailTemplate(context.Background(), type_).Execute()
	if err != nil {
		fmt.Fprintf(os.Stderr, "Error when calling `EmailAPI.DeleteEmailTemplate``: %v\n", err)
		fmt.Fprintf(os.Stderr, "Full HTTP response: %v\n", r)
	}
	// response from `DeleteEmailTemplate`: DeleteTemplateResponse
	fmt.Fprintf(os.Stdout, "Response from `EmailAPI.DeleteEmailTemplate`: %v\n", resp)
}
```

### Path Parameters

| Name      | Type                | Description                                                                 | Notes |
| --------- | ------------------- | --------------------------------------------------------------------------- | ----- |
| **ctx**   | **context.Context** | context for authentication, logging, cancellation, deadlines, tracing, etc. |
| **type_** | **string**          |                                                                             |

### Other Parameters

Other parameters are passed through a pointer to a apiDeleteEmailTemplateRequest struct via the builder pattern

| Name | Type | Description | Notes |
| ---- | ---- | ----------- | ----- |

### Return type

[**DeleteTemplateResponse**](DeleteTemplateResponse.md)

### Authorization

[ServiceKeyAuth](../README.md#ServiceKeyAuth), [CookieAuth](../README.md#CookieAuth), [AppKeyAuth](../README.md#AppKeyAuth), [SessionTokenAuth](../README.md#SessionTokenAuth)

### HTTP request headers

- **Content-Type**: Not defined
- **Accept**: application/json, application/problem+json

[[Back to top]](#) [[Back to API list]](../README.md#documentation-for-api-endpoints)
[[Back to Model list]](../README.md#documentation-for-models)
[[Back to README]](../README.md)

## DeleteSystemEmailTemplate

> DeleteSystemTemplateResponse DeleteSystemEmailTemplate(ctx, name).Execute()

Delete a system email template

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
	name := "name_example" // string | 

	configuration := openapiclient.NewConfiguration()
	apiClient := openapiclient.NewAPIClient(configuration)
	resp, r, err := apiClient.EmailAPI.DeleteSystemEmailTemplate(context.Background(), name).Execute()
	if err != nil {
		fmt.Fprintf(os.Stderr, "Error when calling `EmailAPI.DeleteSystemEmailTemplate``: %v\n", err)
		fmt.Fprintf(os.Stderr, "Full HTTP response: %v\n", r)
	}
	// response from `DeleteSystemEmailTemplate`: DeleteSystemTemplateResponse
	fmt.Fprintf(os.Stdout, "Response from `EmailAPI.DeleteSystemEmailTemplate`: %v\n", resp)
}
```

### Path Parameters

| Name     | Type                | Description                                                                 | Notes |
| -------- | ------------------- | --------------------------------------------------------------------------- | ----- |
| **ctx**  | **context.Context** | context for authentication, logging, cancellation, deadlines, tracing, etc. |
| **name** | **string**          |                                                                             |

### Other Parameters

Other parameters are passed through a pointer to a apiDeleteSystemEmailTemplateRequest struct via the builder pattern

| Name | Type | Description | Notes |
| ---- | ---- | ----------- | ----- |

### Return type

[**DeleteSystemTemplateResponse**](DeleteSystemTemplateResponse.md)

### Authorization

[ServiceKeyAuth](../README.md#ServiceKeyAuth)

### HTTP request headers

- **Content-Type**: Not defined
- **Accept**: application/json, application/problem+json

[[Back to top]](#) [[Back to API list]](../README.md#documentation-for-api-endpoints)
[[Back to Model list]](../README.md#documentation-for-models)
[[Back to README]](../README.md)

## GetEmailTemplates

> ListTemplatesResponse GetEmailTemplates(ctx).Execute()

Get all email templates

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
	resp, r, err := apiClient.EmailAPI.GetEmailTemplates(context.Background()).Execute()
	if err != nil {
		fmt.Fprintf(os.Stderr, "Error when calling `EmailAPI.GetEmailTemplates``: %v\n", err)
		fmt.Fprintf(os.Stderr, "Full HTTP response: %v\n", r)
	}
	// response from `GetEmailTemplates`: ListTemplatesResponse
	fmt.Fprintf(os.Stdout, "Response from `EmailAPI.GetEmailTemplates`: %v\n", resp)
}
```

### Path Parameters

This endpoint does not need any parameter.

### Other Parameters

Other parameters are passed through a pointer to a apiGetEmailTemplatesRequest struct via the builder pattern

### Return type

[**ListTemplatesResponse**](ListTemplatesResponse.md)

### Authorization

[ServiceKeyAuth](../README.md#ServiceKeyAuth), [CookieAuth](../README.md#CookieAuth), [AppKeyAuth](../README.md#AppKeyAuth), [SessionTokenAuth](../README.md#SessionTokenAuth)

### HTTP request headers

- **Content-Type**: Not defined
- **Accept**: application/json, application/problem+json

[[Back to top]](#) [[Back to API list]](../README.md#documentation-for-api-endpoints)
[[Back to Model list]](../README.md#documentation-for-models)
[[Back to README]](../README.md)

## GetSystemEmailTemplates

> ListSystemTemplatesResponse GetSystemEmailTemplates(ctx).Execute()

Get all system email templates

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
	resp, r, err := apiClient.EmailAPI.GetSystemEmailTemplates(context.Background()).Execute()
	if err != nil {
		fmt.Fprintf(os.Stderr, "Error when calling `EmailAPI.GetSystemEmailTemplates``: %v\n", err)
		fmt.Fprintf(os.Stderr, "Full HTTP response: %v\n", r)
	}
	// response from `GetSystemEmailTemplates`: ListSystemTemplatesResponse
	fmt.Fprintf(os.Stdout, "Response from `EmailAPI.GetSystemEmailTemplates`: %v\n", resp)
}
```

### Path Parameters

This endpoint does not need any parameter.

### Other Parameters

Other parameters are passed through a pointer to a apiGetSystemEmailTemplatesRequest struct via the builder pattern

### Return type

[**ListSystemTemplatesResponse**](ListSystemTemplatesResponse.md)

### Authorization

[ServiceKeyAuth](../README.md#ServiceKeyAuth)

### HTTP request headers

- **Content-Type**: Not defined
- **Accept**: application/json, application/problem+json

[[Back to top]](#) [[Back to API list]](../README.md#documentation-for-api-endpoints)
[[Back to Model list]](../README.md#documentation-for-models)
[[Back to README]](../README.md)

## SendEmail

> SendResponse SendEmail(ctx).SendTemplateRequest(sendTemplateRequest).Execute()

Send an email using an app template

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
	sendTemplateRequest := *openapiclient.NewSendTemplateRequest("TemplateType_example", "To_example") // SendTemplateRequest | 

	configuration := openapiclient.NewConfiguration()
	apiClient := openapiclient.NewAPIClient(configuration)
	resp, r, err := apiClient.EmailAPI.SendEmail(context.Background()).SendTemplateRequest(sendTemplateRequest).Execute()
	if err != nil {
		fmt.Fprintf(os.Stderr, "Error when calling `EmailAPI.SendEmail``: %v\n", err)
		fmt.Fprintf(os.Stderr, "Full HTTP response: %v\n", r)
	}
	// response from `SendEmail`: SendResponse
	fmt.Fprintf(os.Stdout, "Response from `EmailAPI.SendEmail`: %v\n", resp)
}
```

### Path Parameters

### Other Parameters

Other parameters are passed through a pointer to a apiSendEmailRequest struct via the builder pattern

| Name                    | Type                                              | Description | Notes |
| ----------------------- | ------------------------------------------------- | ----------- | ----- |
| **sendTemplateRequest** | [**SendTemplateRequest**](SendTemplateRequest.md) |             |

### Return type

[**SendResponse**](SendResponse.md)

### Authorization

[ServiceKeyAuth](../README.md#ServiceKeyAuth), [CookieAuth](../README.md#CookieAuth), [AppKeyAuth](../README.md#AppKeyAuth), [SessionTokenAuth](../README.md#SessionTokenAuth)

### HTTP request headers

- **Content-Type**: application/json
- **Accept**: application/json, application/problem+json

[[Back to top]](#) [[Back to API list]](../README.md#documentation-for-api-endpoints)
[[Back to Model list]](../README.md#documentation-for-models)
[[Back to README]](../README.md)

## SendEmailHTML

> SendResponse SendEmailHTML(ctx).SendHTMLRequest(sendHTMLRequest).Execute()

Send a raw HTML email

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
	sendHTMLRequest := *openapiclient.NewSendHTMLRequest("Body_example", "Subject_example", "To_example") // SendHTMLRequest | 

	configuration := openapiclient.NewConfiguration()
	apiClient := openapiclient.NewAPIClient(configuration)
	resp, r, err := apiClient.EmailAPI.SendEmailHTML(context.Background()).SendHTMLRequest(sendHTMLRequest).Execute()
	if err != nil {
		fmt.Fprintf(os.Stderr, "Error when calling `EmailAPI.SendEmailHTML``: %v\n", err)
		fmt.Fprintf(os.Stderr, "Full HTTP response: %v\n", r)
	}
	// response from `SendEmailHTML`: SendResponse
	fmt.Fprintf(os.Stdout, "Response from `EmailAPI.SendEmailHTML`: %v\n", resp)
}
```

### Path Parameters

### Other Parameters

Other parameters are passed through a pointer to a apiSendEmailHTMLRequest struct via the builder pattern

| Name                | Type                                      | Description | Notes |
| ------------------- | ----------------------------------------- | ----------- | ----- |
| **sendHTMLRequest** | [**SendHTMLRequest**](SendHTMLRequest.md) |             |

### Return type

[**SendResponse**](SendResponse.md)

### Authorization

[ServiceKeyAuth](../README.md#ServiceKeyAuth), [CookieAuth](../README.md#CookieAuth), [AppKeyAuth](../README.md#AppKeyAuth), [SessionTokenAuth](../README.md#SessionTokenAuth)

### HTTP request headers

- **Content-Type**: application/json
- **Accept**: application/json, application/problem+json

[[Back to top]](#) [[Back to API list]](../README.md#documentation-for-api-endpoints)
[[Back to Model list]](../README.md#documentation-for-models)
[[Back to README]](../README.md)

## ServeEmailTemplate

> string ServeEmailTemplate(ctx, templateName, type_).Execute()

Serve an email template file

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
	templateName := "templateName_example" // string | 
	type_ := "type__example" // string | 

	configuration := openapiclient.NewConfiguration()
	apiClient := openapiclient.NewAPIClient(configuration)
	resp, r, err := apiClient.EmailAPI.ServeEmailTemplate(context.Background(), templateName, type_).Execute()
	if err != nil {
		fmt.Fprintf(os.Stderr, "Error when calling `EmailAPI.ServeEmailTemplate``: %v\n", err)
		fmt.Fprintf(os.Stderr, "Full HTTP response: %v\n", r)
	}
	// response from `ServeEmailTemplate`: string
	fmt.Fprintf(os.Stdout, "Response from `EmailAPI.ServeEmailTemplate`: %v\n", resp)
}
```

### Path Parameters

| Name             | Type                | Description                                                                 | Notes |
| ---------------- | ------------------- | --------------------------------------------------------------------------- | ----- |
| **ctx**          | **context.Context** | context for authentication, logging, cancellation, deadlines, tracing, etc. |
| **templateName** | **string**          |                                                                             |
| **type_**        | **string**          |                                                                             |

### Other Parameters

Other parameters are passed through a pointer to a apiServeEmailTemplateRequest struct via the builder pattern

| Name | Type | Description | Notes |
| ---- | ---- | ----------- | ----- |

### Return type

**string**

### Authorization

[ServiceKeyAuth](../README.md#ServiceKeyAuth), [CookieAuth](../README.md#CookieAuth), [AppKeyAuth](../README.md#AppKeyAuth), [SessionTokenAuth](../README.md#SessionTokenAuth)

### HTTP request headers

- **Content-Type**: Not defined
- **Accept**: application/json, application/problem+json

[[Back to top]](#) [[Back to API list]](../README.md#documentation-for-api-endpoints)
[[Back to Model list]](../README.md#documentation-for-models)
[[Back to README]](../README.md)

## ServeSystemEmailTemplate

> string ServeSystemEmailTemplate(ctx, name, type_).Execute()

Serve a system email template file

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
	name := "name_example" // string | 
	type_ := "type__example" // string | 

	configuration := openapiclient.NewConfiguration()
	apiClient := openapiclient.NewAPIClient(configuration)
	resp, r, err := apiClient.EmailAPI.ServeSystemEmailTemplate(context.Background(), name, type_).Execute()
	if err != nil {
		fmt.Fprintf(os.Stderr, "Error when calling `EmailAPI.ServeSystemEmailTemplate``: %v\n", err)
		fmt.Fprintf(os.Stderr, "Full HTTP response: %v\n", r)
	}
	// response from `ServeSystemEmailTemplate`: string
	fmt.Fprintf(os.Stdout, "Response from `EmailAPI.ServeSystemEmailTemplate`: %v\n", resp)
}
```

### Path Parameters

| Name      | Type                | Description                                                                 | Notes |
| --------- | ------------------- | --------------------------------------------------------------------------- | ----- |
| **ctx**   | **context.Context** | context for authentication, logging, cancellation, deadlines, tracing, etc. |
| **name**  | **string**          |                                                                             |
| **type_** | **string**          |                                                                             |

### Other Parameters

Other parameters are passed through a pointer to a apiServeSystemEmailTemplateRequest struct via the builder pattern

| Name | Type | Description | Notes |
| ---- | ---- | ----------- | ----- |

### Return type

**string**

### Authorization

[ServiceKeyAuth](../README.md#ServiceKeyAuth)

### HTTP request headers

- **Content-Type**: Not defined
- **Accept**: application/json, application/problem+json

[[Back to top]](#) [[Back to API list]](../README.md#documentation-for-api-endpoints)
[[Back to Model list]](../README.md#documentation-for-models)
[[Back to README]](../README.md)
