# StripeConfigRequest

## Properties

| Name               | Type                                                               | Description | Notes      |
| ------------------ | ------------------------------------------------------------------ | ----------- | ---------- |
| **Schema**         | Pointer to **string**                                              |             | [optional] |
| **Coupons**        | Pointer to [**[]Coupon**](Coupon.md)                               |             | [optional] |
| **Meters**         | Pointer to [**[]Meter**](Meter.md)                                 |             | [optional] |
| **Products**       | [**[]Product**](Product.md)                                        |             |
| **PromotionCodes** | Pointer to [**[]PromotionCode**](PromotionCode.md)                 |             | [optional] |
| **Version**        | **string**                                                         |             |
| **Webhooks**       | Pointer to [**[]WebhookEndpointConfig**](WebhookEndpointConfig.md) |             | [optional] |

## Methods

### NewStripeConfigRequest

`func NewStripeConfigRequest(products []Product, version string, ) *StripeConfigRequest`

NewStripeConfigRequest instantiates a new StripeConfigRequest object
This constructor will assign default values to properties that have it defined,
and makes sure properties required by API are set, but the set of arguments
will change when the set of required properties is changed

### NewStripeConfigRequestWithDefaults

`func NewStripeConfigRequestWithDefaults() *StripeConfigRequest`

NewStripeConfigRequestWithDefaults instantiates a new StripeConfigRequest object
This constructor will only assign default values to properties that have it defined,
but it doesn't guarantee that properties required by API are set

### GetSchema

`func (o *StripeConfigRequest) GetSchema() string`

GetSchema returns the Schema field if non-nil, zero value otherwise.

### GetSchemaOk

`func (o *StripeConfigRequest) GetSchemaOk() (*string, bool)`

GetSchemaOk returns a tuple with the Schema field if it's non-nil, zero value otherwise
and a boolean to check if the value has been set.

### SetSchema

`func (o *StripeConfigRequest) SetSchema(v string)`

SetSchema sets Schema field to given value.

### HasSchema

`func (o *StripeConfigRequest) HasSchema() bool`

HasSchema returns a boolean if a field has been set.

### GetCoupons

`func (o *StripeConfigRequest) GetCoupons() []Coupon`

GetCoupons returns the Coupons field if non-nil, zero value otherwise.

### GetCouponsOk

`func (o *StripeConfigRequest) GetCouponsOk() (*[]Coupon, bool)`

GetCouponsOk returns a tuple with the Coupons field if it's non-nil, zero value otherwise
and a boolean to check if the value has been set.

### SetCoupons

`func (o *StripeConfigRequest) SetCoupons(v []Coupon)`

SetCoupons sets Coupons field to given value.

### HasCoupons

`func (o *StripeConfigRequest) HasCoupons() bool`

HasCoupons returns a boolean if a field has been set.

### SetCouponsNil

`func (o *StripeConfigRequest) SetCouponsNil(b bool)`

SetCouponsNil sets the value for Coupons to be an explicit nil

### UnsetCoupons

`func (o *StripeConfigRequest) UnsetCoupons()`

UnsetCoupons ensures that no value is present for Coupons, not even an explicit nil

### GetMeters

`func (o *StripeConfigRequest) GetMeters() []Meter`

GetMeters returns the Meters field if non-nil, zero value otherwise.

### GetMetersOk

`func (o *StripeConfigRequest) GetMetersOk() (*[]Meter, bool)`

GetMetersOk returns a tuple with the Meters field if it's non-nil, zero value otherwise
and a boolean to check if the value has been set.

### SetMeters

`func (o *StripeConfigRequest) SetMeters(v []Meter)`

SetMeters sets Meters field to given value.

### HasMeters

`func (o *StripeConfigRequest) HasMeters() bool`

HasMeters returns a boolean if a field has been set.

### SetMetersNil

`func (o *StripeConfigRequest) SetMetersNil(b bool)`

SetMetersNil sets the value for Meters to be an explicit nil

### UnsetMeters

`func (o *StripeConfigRequest) UnsetMeters()`

UnsetMeters ensures that no value is present for Meters, not even an explicit nil

### GetProducts

`func (o *StripeConfigRequest) GetProducts() []Product`

GetProducts returns the Products field if non-nil, zero value otherwise.

### GetProductsOk

`func (o *StripeConfigRequest) GetProductsOk() (*[]Product, bool)`

GetProductsOk returns a tuple with the Products field if it's non-nil, zero value otherwise
and a boolean to check if the value has been set.

### SetProducts

`func (o *StripeConfigRequest) SetProducts(v []Product)`

SetProducts sets Products field to given value.

### SetProductsNil

`func (o *StripeConfigRequest) SetProductsNil(b bool)`

SetProductsNil sets the value for Products to be an explicit nil

### UnsetProducts

`func (o *StripeConfigRequest) UnsetProducts()`

UnsetProducts ensures that no value is present for Products, not even an explicit nil

### GetPromotionCodes

`func (o *StripeConfigRequest) GetPromotionCodes() []PromotionCode`

GetPromotionCodes returns the PromotionCodes field if non-nil, zero value otherwise.

### GetPromotionCodesOk

`func (o *StripeConfigRequest) GetPromotionCodesOk() (*[]PromotionCode, bool)`

GetPromotionCodesOk returns a tuple with the PromotionCodes field if it's non-nil, zero value otherwise
and a boolean to check if the value has been set.

### SetPromotionCodes

`func (o *StripeConfigRequest) SetPromotionCodes(v []PromotionCode)`

SetPromotionCodes sets PromotionCodes field to given value.

### HasPromotionCodes

`func (o *StripeConfigRequest) HasPromotionCodes() bool`

HasPromotionCodes returns a boolean if a field has been set.

### SetPromotionCodesNil

`func (o *StripeConfigRequest) SetPromotionCodesNil(b bool)`

SetPromotionCodesNil sets the value for PromotionCodes to be an explicit nil

### UnsetPromotionCodes

`func (o *StripeConfigRequest) UnsetPromotionCodes()`

UnsetPromotionCodes ensures that no value is present for PromotionCodes, not even an explicit nil

### GetVersion

`func (o *StripeConfigRequest) GetVersion() string`

GetVersion returns the Version field if non-nil, zero value otherwise.

### GetVersionOk

`func (o *StripeConfigRequest) GetVersionOk() (*string, bool)`

GetVersionOk returns a tuple with the Version field if it's non-nil, zero value otherwise
and a boolean to check if the value has been set.

### SetVersion

`func (o *StripeConfigRequest) SetVersion(v string)`

SetVersion sets Version field to given value.

### GetWebhooks

`func (o *StripeConfigRequest) GetWebhooks() []WebhookEndpointConfig`

GetWebhooks returns the Webhooks field if non-nil, zero value otherwise.

### GetWebhooksOk

`func (o *StripeConfigRequest) GetWebhooksOk() (*[]WebhookEndpointConfig, bool)`

GetWebhooksOk returns a tuple with the Webhooks field if it's non-nil, zero value otherwise
and a boolean to check if the value has been set.

### SetWebhooks

`func (o *StripeConfigRequest) SetWebhooks(v []WebhookEndpointConfig)`

SetWebhooks sets Webhooks field to given value.

### HasWebhooks

`func (o *StripeConfigRequest) HasWebhooks() bool`

HasWebhooks returns a boolean if a field has been set.

### SetWebhooksNil

`func (o *StripeConfigRequest) SetWebhooksNil(b bool)`

SetWebhooksNil sets the value for Webhooks to be an explicit nil

### UnsetWebhooks

`func (o *StripeConfigRequest) UnsetWebhooks()`

UnsetWebhooks ensures that no value is present for Webhooks, not even an explicit nil

[[Back to Model list]](../README.md#documentation-for-models) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to README]](../README.md)
