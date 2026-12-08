# @omnibase/core-js@0.25.1

A TypeScript SDK client for the api.omnibase.tech API.

## Usage

First, install the SDK from npm.

```bash
npm install @omnibase/core-js --save
```

Next, try it out.

```ts
import {
  Configuration,
  AuthApi,
} from '@omnibase/core-js';
import type { CreateUserOperationRequest } from '@omnibase/core-js';

async function example() {
  console.log("🚀 Testing @omnibase/core-js SDK...");
  const config = new Configuration({ 
    // To configure API key authorization: ServiceKeyAuth
    apiKey: "YOUR API KEY",
  });
  const api = new AuthApi(config);

  const body = {
    // CreateUserRequest
    createUserRequest: ...,
  } satisfies CreateUserOperationRequest;

  try {
    const data = await api.createUser(body);
    console.log(data);
  } catch (error) {
    console.error(error);
  }
}

// Run the test
example().catch(console.error);
```

## Documentation

### API Endpoints

All URIs are relative to _https://api.omnibase.tech_

| Class             | Method                                                                                      | HTTP request                                                    | Description                                       |
| ----------------- | ------------------------------------------------------------------------------------------- | --------------------------------------------------------------- | ------------------------------------------------- |
| _AuthApi_         | [**createUser**](docs/AuthApi.md#createuseroperation)                                       | **POST** /api/v1/auth/users                                     | Create a new user identity                        |
| _AuthApi_         | [**getActiveTenant**](docs/AuthApi.md#getactivetenant)                                      | **GET** /api/v1/auth/active-tenant                              | Get the active tenant for the authenticated user  |
| _AuthApi_         | [**getIdentity**](docs/AuthApi.md#getidentity)                                              | **GET** /api/v1/auth/identity                                   | Get current identity                              |
| _AuthApi_         | [**getSession**](docs/AuthApi.md#getsession)                                                | **GET** /api/v1/auth/session                                    | Get current session                               |
| _AuthApi_         | [**listTenants**](docs/AuthApi.md#listtenants)                                              | **GET** /api/v1/auth/tenants                                    | List tenants the authenticated user belongs to    |
| _AuthApi_         | [**logout**](docs/AuthApi.md#logout)                                                        | **POST** /api/v1/auth/logout                                    | Logout user                                       |
| _AuthApi_         | [**whoAmI**](docs/AuthApi.md#whoami)                                                        | **GET** /api/v1/auth/whoami                                     | Get authenticated user identity                   |
| _DatabaseApi_     | [**generateDatabaseTypes**](docs/DatabaseApi.md#generatedatabasetypes)                      | **GET** /api/v1/database/typegen                                | Generate type definitions for the database schema |
| _DatabaseApi_     | [**getDatabaseMigrationStatus**](docs/DatabaseApi.md#getdatabasemigrationstatus)            | **POST** /api/v1/database/migrations/status                     | Get applied and pending migrations                |
| _DatabaseApi_     | [**getPlatformMigrations**](docs/DatabaseApi.md#getplatformmigrations)                      | **GET** /api/v1/database/migrations/platform                    | Download the embedded platform migrations         |
| _DatabaseApi_     | [**rollbackDatabaseMigrations**](docs/DatabaseApi.md#rollbackdatabasemigrations)            | **POST** /api/v1/database/migrations/down                       | Roll back database migrations                     |
| _DatabaseApi_     | [**uploadDatabaseMigrations**](docs/DatabaseApi.md#uploaddatabasemigrations)                | **POST** /api/v1/database/migrations                            | Apply database migrations                         |
| _EmailApi_        | [**createOrUpdateEmailTemplate**](docs/EmailApi.md#createorupdateemailtemplate)             | **POST** /api/v1/email/templates                                | Create or update email template                   |
| _EmailApi_        | [**createOrUpdateSystemEmailTemplate**](docs/EmailApi.md#createorupdatesystememailtemplate) | **POST** /api/v1/email/system-templates                         | Create or update a system email template          |
| _EmailApi_        | [**deleteEmailTemplate**](docs/EmailApi.md#deleteemailtemplate)                             | **DELETE** /api/v1/email/templates/{type}                       | Delete email template                             |
| _EmailApi_        | [**deleteSystemEmailTemplate**](docs/EmailApi.md#deletesystememailtemplate)                 | **DELETE** /api/v1/email/system-templates/{name}                | Delete a system email template                    |
| _EmailApi_        | [**getEmailTemplates**](docs/EmailApi.md#getemailtemplates)                                 | **GET** /api/v1/email/templates                                 | Get all email templates                           |
| _EmailApi_        | [**getSystemEmailTemplates**](docs/EmailApi.md#getsystememailtemplates)                     | **GET** /api/v1/email/system-templates                          | Get all system email templates                    |
| _EmailApi_        | [**sendEmail**](docs/EmailApi.md#sendemail)                                                 | **POST** /api/v1/email/send                                     | Send an email using an app template               |
| _EmailApi_        | [**sendEmailHTML**](docs/EmailApi.md#sendemailhtml)                                         | **POST** /api/v1/email/send/html                                | Send a raw HTML email                             |
| _EmailApi_        | [**serveEmailTemplate**](docs/EmailApi.md#serveemailtemplate)                               | **GET** /api/v1/email/templates/{template_name}/{type}          | Serve an email template file                      |
| _EmailApi_        | [**serveSystemEmailTemplate**](docs/EmailApi.md#servesystememailtemplate)                   | **GET** /api/v1/email/system-templates/{name}/{type}            | Serve a system email template file                |
| _InvitesApi_      | [**acceptInvite**](docs/InvitesApi.md#acceptinvite)                                         | **PUT** /api/v1/tenants/invites/accept                          | Accept a tenant invite                            |
| _InvitesApi_      | [**createInvite**](docs/InvitesApi.md#createinvite)                                         | **POST** /api/v1/tenants/invites                                | Create a tenant invite                            |
| _MembersApi_      | [**listTenantUsers**](docs/MembersApi.md#listtenantusers)                                   | **GET** /api/v1/tenants/users                                   | List users in the tenant                          |
| _MembersApi_      | [**removeTenantUser**](docs/MembersApi.md#removetenantuser)                                 | **DELETE** /api/v1/tenants/users                                | Remove a user from the tenant                     |
| _MembersApi_      | [**updateTenantUserRole**](docs/MembersApi.md#updatetenantuserrole)                         | **PUT** /api/v1/tenants/users                                   | Update a tenant user\&#39;s role                  |
| _PermissionsApi_  | [**checkPermission**](docs/PermissionsApi.md#checkpermission)                               | **POST** /api/v1/permissions/check                              | Check permission                                  |
| _PermissionsApi_  | [**createRelationship**](docs/PermissionsApi.md#createrelationshipoperation)                | **POST** /api/v1/permissions/relationships                      | Create relationship                               |
| _PermissionsApi_  | [**deleteRelationship**](docs/PermissionsApi.md#deleterelationshipoperation)                | **DELETE** /api/v1/permissions/relationships                    | Delete relationship                               |
| _PermissionsApi_  | [**deployPermissionNamespaces**](docs/PermissionsApi.md#deploypermissionnamespaces)         | **POST** /api/v1/permissions/namespaces                         | Deploy Keto namespace configurations              |
| _PermissionsApi_  | [**getPermissionRequirements**](docs/PermissionsApi.md#getpermissionrequirements)           | **GET** /api/v1/permissions/requirements                        | Get required permission namespaces                |
| _PlatformApi_     | [**getPlatformRequirements**](docs/PlatformApi.md#getplatformrequirements)                  | **GET** /api/v1/requirements                                    | Get platform service requirements                 |
| _RolesApi_        | [**createRole**](docs/RolesApi.md#createroleoperation)                                      | **POST** /api/v1/tenants/roles                                  | Create a role                                     |
| _RolesApi_        | [**deleteRole**](docs/RolesApi.md#deleterole)                                               | **DELETE** /api/v1/tenants/roles/{role_id}                      | Delete a role                                     |
| _RolesApi_        | [**listRoleDefinitions**](docs/RolesApi.md#listroledefinitions)                             | **GET** /api/v1/tenants/roles/definitions                       | List role definitions                             |
| _RolesApi_        | [**listRoles**](docs/RolesApi.md#listroles)                                                 | **GET** /api/v1/tenants/roles                                   | List roles for the tenant                         |
| _RolesApi_        | [**updateRole**](docs/RolesApi.md#updateroleoperation)                                      | **PUT** /api/v1/tenants/roles/{role_id}                         | Update a role                                     |
| _StorageApi_      | [**deleteObject**](docs/StorageApi.md#deleteobjectoperation)                                | **DELETE** /api/v1/storage/object                               | Delete file from storage                          |
| _StorageApi_      | [**downloadFile**](docs/StorageApi.md#downloadfile)                                         | **POST** /api/v1/storage/download                               | Download file from storage                        |
| _StorageApi_      | [**getStorageCredentials**](docs/StorageApi.md#getstoragecredentials)                       | **GET** /api/v1/storage/credentials                             | Get temporary S3 credentials                      |
| _StorageApi_      | [**makeFilePublic**](docs/StorageApi.md#makefilepublic)                                     | **POST** /api/v1/storage/make-public                            | Make a file publicly accessible                   |
| _StorageApi_      | [**uploadFile**](docs/StorageApi.md#uploadfile)                                             | **POST** /api/v1/storage/upload                                 | Upload file to storage                            |
| _StripeApi_       | [**calculatePriceCost**](docs/StripeApi.md#calculatepricecostoperation)                     | **POST** /api/v1/stripe/config/prices/{price_id}/calculate      | Calculate cost for a price                        |
| _StripeApi_       | [**getMeterByID**](docs/StripeApi.md#getmeterbyid)                                          | **GET** /api/v1/stripe/config/meters/{meter_id}                 | Get meter by ID                                   |
| _StripeApi_       | [**getPriceByID**](docs/StripeApi.md#getpricebyid)                                          | **GET** /api/v1/stripe/config/prices/{price_id}                 | Get price by ID                                   |
| _StripeApi_       | [**getProductByID**](docs/StripeApi.md#getproductbyid)                                      | **GET** /api/v1/stripe/config/products/{product_id}             | Get product by ID                                 |
| _StripeApi_       | [**getStripeConfig**](docs/StripeApi.md#getstripeconfig)                                    | **GET** /api/v1/stripe/config                                   | Get public Stripe config                          |
| _StripeApi_       | [**getStripeConfigAdmin**](docs/StripeApi.md#getstripeconfigadmin)                          | **GET** /api/v1/stripe/admin/config                             | Get full Stripe config (admin)                    |
| _StripeApi_       | [**getStripeConfigSchema**](docs/StripeApi.md#getstripeconfigschema)                        | **GET** /api/v1/stripe/schema                                   | Get Stripe config schema                          |
| _StripeApi_       | [**listWebhooks**](docs/StripeApi.md#listwebhooks)                                          | **GET** /api/v1/stripe/admin/webhooks                           | List all webhooks                                 |
| _StripeConfigApi_ | [**archiveAllStripeConfig**](docs/StripeConfigApi.md#archiveallstripeconfig)                | **POST** /api/v1/stripe/admin/config/archive-all                | Archive all Stripe config                         |
| _StripeConfigApi_ | [**getStripeConfigHistory**](docs/StripeConfigApi.md#getstripeconfighistory)                | **GET** /api/v1/stripe/admin/config/history                     | Get config history                                |
| _StripeConfigApi_ | [**getStripeConfigStatus**](docs/StripeConfigApi.md#getstripeconfigstatus)                  | **POST** /api/v1/stripe/admin/config/status                     | Get Stripe config status                          |
| _StripeConfigApi_ | [**pullStripeConfig**](docs/StripeConfigApi.md#pullstripeconfig)                            | **GET** /api/v1/stripe/admin/config/pull                        | Pull config from Stripe                           |
| _StripeConfigApi_ | [**updateStripeConfig**](docs/StripeConfigApi.md#updatestripeconfig)                        | **POST** /api/v1/stripe/admin/config                            | Update Stripe config                              |
| _StripeConfigApi_ | [**validateStripeConfig**](docs/StripeConfigApi.md#validatestripeconfig)                    | **POST** /api/v1/stripe/admin/config/validate                   | Validate Stripe config                            |
| _TenantsApi_      | [**createTenant**](docs/TenantsApi.md#createtenantoperation)                                | **POST** /api/v1/tenants                                        | Create a tenant                                   |
| _TenantsApi_      | [**deleteTenant**](docs/TenantsApi.md#deletetenant)                                         | **DELETE** /api/v1/tenants                                      | Delete the current tenant                         |
| _TenantsApi_      | [**getTenantByID**](docs/TenantsApi.md#gettenantbyid)                                       | **GET** /api/v1/tenants/by-id/{tenant_id}                       | Get tenant by ID                                  |
| _TenantsApi_      | [**getTenantByStripeCustomerID**](docs/TenantsApi.md#gettenantbystripecustomerid)           | **GET** /api/v1/tenants/by-stripe-customer/{stripe_customer_id} | Get tenant by Stripe customer ID                  |
| _TenantsApi_      | [**switchActiveTenant**](docs/TenantsApi.md#switchactivetenant)                             | **PUT** /api/v1/tenants/switch-active                           | Switch the active tenant                          |

### Models

- [AcceptRequest](docs/AcceptRequest.md)
- [AcceptResponse](docs/AcceptResponse.md)
- [ActiveTenantResponse](docs/ActiveTenantResponse.md)
- [AppliedMigration](docs/AppliedMigration.md)
- [ApplyMigrationsResponse](docs/ApplyMigrationsResponse.md)
- [ArchiveAllInputBody](docs/ArchiveAllInputBody.md)
- [ArchiveAllResponse](docs/ArchiveAllResponse.md)
- [AuthTenant](docs/AuthTenant.md)
- [AuthTenantInvite](docs/AuthTenantInvite.md)
- [CalculatePriceCostRequest](docs/CalculatePriceCostRequest.md)
- [CalculatePriceCostResponse](docs/CalculatePriceCostResponse.md)
- [CheckRequest](docs/CheckRequest.md)
- [CheckResponse](docs/CheckResponse.md)
- [ConfigChanges](docs/ConfigChanges.md)
- [ConfigHistoryItem](docs/ConfigHistoryItem.md)
- [ConfigHistoryPagination](docs/ConfigHistoryPagination.md)
- [ConfigHistoryResponse](docs/ConfigHistoryResponse.md)
- [ConfigResponse](docs/ConfigResponse.md)
- [ConfigStatus](docs/ConfigStatus.md)
- [ConfigStatusEntry](docs/ConfigStatusEntry.md)
- [ConfigStatusSummary](docs/ConfigStatusSummary.md)
- [Coupon](docs/Coupon.md)
- [CouponChange](docs/CouponChange.md)
- [CouponChanges](docs/CouponChanges.md)
- [CouponWithStripeID](docs/CouponWithStripeID.md)
- [CreateRelationshipRequest](docs/CreateRelationshipRequest.md)
- [CreateRelationshipResponse](docs/CreateRelationshipResponse.md)
- [CreateRequest](docs/CreateRequest.md)
- [CreateResponse](docs/CreateResponse.md)
- [CreateRoleRequest](docs/CreateRoleRequest.md)
- [CreateRoleRow](docs/CreateRoleRow.md)
- [CreateTenantRequest](docs/CreateTenantRequest.md)
- [CreateTenantResponse](docs/CreateTenantResponse.md)
- [CreateUserRequest](docs/CreateUserRequest.md)
- [DeleteObjectRequest](docs/DeleteObjectRequest.md)
- [DeleteObjectResponse](docs/DeleteObjectResponse.md)
- [DeleteRelationshipRequest](docs/DeleteRelationshipRequest.md)
- [DeleteRelationshipResponse](docs/DeleteRelationshipResponse.md)
- [DeleteRequest](docs/DeleteRequest.md)
- [DeleteSystemTemplateResponse](docs/DeleteSystemTemplateResponse.md)
- [DeleteTemplateResponse](docs/DeleteTemplateResponse.md)
- [DeleteTenantResponse](docs/DeleteTenantResponse.md)
- [DeployNamespacesResponse](docs/DeployNamespacesResponse.md)
- [DownloadRequest](docs/DownloadRequest.md)
- [DownloadResponse](docs/DownloadResponse.md)
- [EmailSystemTemplate](docs/EmailSystemTemplate.md)
- [EmailTemplate](docs/EmailTemplate.md)
- [ErrorDetail](docs/ErrorDetail.md)
- [ErrorModel](docs/ErrorModel.md)
- [FormFile](docs/FormFile.md)
- [GetMeterResponse](docs/GetMeterResponse.md)
- [GetPriceResponse](docs/GetPriceResponse.md)
- [GetProductResponse](docs/GetProductResponse.md)
- [GetStorageCredentialsResponse](docs/GetStorageCredentialsResponse.md)
- [Identity](docs/Identity.md)
- [IdentityCredentials](docs/IdentityCredentials.md)
- [IdentityName](docs/IdentityName.md)
- [ListRolesByTenantRow](docs/ListRolesByTenantRow.md)
- [ListStripeWebhooksRow](docs/ListStripeWebhooksRow.md)
- [ListSystemTemplatesResponse](docs/ListSystemTemplatesResponse.md)
- [ListTemplatesResponse](docs/ListTemplatesResponse.md)
- [ListTenantsResponse](docs/ListTenantsResponse.md)
- [ListWebhooksResponse](docs/ListWebhooksResponse.md)
- [LogoutResponse](docs/LogoutResponse.md)
- [MakePublicRequest](docs/MakePublicRequest.md)
- [MakePublicResponse](docs/MakePublicResponse.md)
- [Meter](docs/Meter.md)
- [MeterChange](docs/MeterChange.md)
- [MeterChanges](docs/MeterChanges.md)
- [MeterCustomerMapping](docs/MeterCustomerMapping.md)
- [MeterDefaultAggregation](docs/MeterDefaultAggregation.md)
- [MeterValueSettings](docs/MeterValueSettings.md)
- [MeterWithStripeID](docs/MeterWithStripeID.md)
- [MigrationsDownResponse](docs/MigrationsDownResponse.md)
- [ModelFile](docs/ModelFile.md)
- [NamespaceDefinitionResponse](docs/NamespaceDefinitionResponse.md)
- [ParsedNamespaceDefinition](docs/ParsedNamespaceDefinition.md)
- [PendingMigration](docs/PendingMigration.md)
- [Platform](docs/Platform.md)
- [PlatformIdentity](docs/PlatformIdentity.md)
- [PlatformMigrationFile](docs/PlatformMigrationFile.md)
- [PlatformMigrationsResponse](docs/PlatformMigrationsResponse.md)
- [PlatformRequirements](docs/PlatformRequirements.md)
- [PlatformService](docs/PlatformService.md)
- [Price](docs/Price.md)
- [PriceChange](docs/PriceChange.md)
- [PriceChanges](docs/PriceChanges.md)
- [PriceDisplay](docs/PriceDisplay.md)
- [PriceLimit](docs/PriceLimit.md)
- [PriceUI](docs/PriceUI.md)
- [PriceWithStripeID](docs/PriceWithStripeID.md)
- [Product](docs/Product.md)
- [ProductChange](docs/ProductChange.md)
- [ProductChanges](docs/ProductChanges.md)
- [ProductUI](docs/ProductUI.md)
- [ProductWithStripeIDs](docs/ProductWithStripeIDs.md)
- [PromotionCode](docs/PromotionCode.md)
- [PromotionCodeChange](docs/PromotionCodeChange.md)
- [PromotionCodeChanges](docs/PromotionCodeChanges.md)
- [PromotionCodeWithStripeID](docs/PromotionCodeWithStripeID.md)
- [RecoveryIdentityAddress](docs/RecoveryIdentityAddress.md)
- [RelationMetadata](docs/RelationMetadata.md)
- [RelationMetadataResponse](docs/RelationMetadataResponse.md)
- [Requirements](docs/Requirements.md)
- [SendHTMLRequest](docs/SendHTMLRequest.md)
- [SendResponse](docs/SendResponse.md)
- [SendTemplateRequest](docs/SendTemplateRequest.md)
- [Session](docs/Session.md)
- [SessionAuthenticationMethod](docs/SessionAuthenticationMethod.md)
- [SessionDevice](docs/SessionDevice.md)
- [SessionResponse](docs/SessionResponse.md)
- [StatusResult](docs/StatusResult.md)
- [StripeConfigResponse](docs/StripeConfigResponse.md)
- [StripeConfiguration](docs/StripeConfiguration.md)
- [StripeConfigurationWithIDs](docs/StripeConfigurationWithIDs.md)
- [SubjectSetRequest](docs/SubjectSetRequest.md)
- [SwitchActiveRequest](docs/SwitchActiveRequest.md)
- [SwitchActiveResponse](docs/SwitchActiveResponse.md)
- [TenantPayload](docs/TenantPayload.md)
- [Tier](docs/Tier.md)
- [UpdateRolePermissionsRow](docs/UpdateRolePermissionsRow.md)
- [UpdateRoleRequest](docs/UpdateRoleRequest.md)
- [UpdateUserRoleRequest](docs/UpdateUserRoleRequest.md)
- [UpdateUserRoleResponse](docs/UpdateUserRoleResponse.md)
- [UploadRequest](docs/UploadRequest.md)
- [UploadResponse](docs/UploadResponse.md)
- [UpsertSystemTemplateRequest](docs/UpsertSystemTemplateRequest.md)
- [UpsertSystemTemplateResponse](docs/UpsertSystemTemplateResponse.md)
- [UpsertTemplateRequest](docs/UpsertTemplateRequest.md)
- [UpsertTemplateResponse](docs/UpsertTemplateResponse.md)
- [UserResponse](docs/UserResponse.md)
- [UserTenantListItem](docs/UserTenantListItem.md)
- [VerifiableIdentityAddress](docs/VerifiableIdentityAddress.md)
- [WebhookChange](docs/WebhookChange.md)
- [WebhookChanges](docs/WebhookChanges.md)
- [WebhookEndpointConfig](docs/WebhookEndpointConfig.md)
- [WhoAmIBody](docs/WhoAmIBody.md)

### Authorization

Authentication schemes defined for the API:
<a id="AppKeyAuth"></a>

#### AppKeyAuth

- **Type**: API key
- **API key parameter name**: `X-App-Key`
- **Location**: HTTP header
  <a id="CookieAuth"></a>
#### CookieAuth

- **Type**: API key
- **API key parameter name**: `omnibase_session_token`
- **Location**:
  <a id="ServiceKeyAuth"></a>
#### ServiceKeyAuth

- **Type**: API key
- **API key parameter name**: `X-Service-Key`
- **Location**: HTTP header
  <a id="SessionTokenAuth"></a>
#### SessionTokenAuth

- **Type**: API key
- **API key parameter name**: `X-Session-Token`
- **Location**: HTTP header

## About

This TypeScript SDK client supports the [Fetch API](https://fetch.spec.whatwg.org/)
and is automatically generated by the
[OpenAPI Generator](https://openapi-generator.tech) project:

- API version: `0.25.1`
- Package version: `0.25.1`
- Generator version: `7.17.0`
- Build package: `org.openapitools.codegen.languages.TypeScriptFetchClientCodegen`

The generated npm module supports the following:

- Environments
  - Node.js
  - Webpack
  - Browserify
- Language levels
  - ES5 - you must have a Promises/A+ library installed
  - ES6
- Module systems
  - CommonJS
  - ES6 module system

For more information, please visit [https://omnibase.dev/support](https://omnibase.dev/support)

## Development

### Building

To build the TypeScript source code, you need to have Node.js and npm installed.
After cloning the repository, navigate to the project directory and run:

```bash
npm install
npm run build
```

### Publishing

Once you've built the package, you can publish it to npm:

```bash
npm publish
```

## License

[MIT](https://opensource.org/licenses/MIT)
