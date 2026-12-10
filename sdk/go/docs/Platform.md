# Platform

## Properties

| Name         | Type                                                 | Description | Notes |
| ------------ | ---------------------------------------------------- | ----------- | ----- |
| **Services** | [**map[string]PlatformService**](PlatformService.md) |             |

## Methods

### NewPlatform

`func NewPlatform(services map[string]PlatformService, ) *Platform`

NewPlatform instantiates a new Platform object
This constructor will assign default values to properties that have it defined,
and makes sure properties required by API are set, but the set of arguments
will change when the set of required properties is changed

### NewPlatformWithDefaults

`func NewPlatformWithDefaults() *Platform`

NewPlatformWithDefaults instantiates a new Platform object
This constructor will only assign default values to properties that have it defined,
but it doesn't guarantee that properties required by API are set

### GetServices

`func (o *Platform) GetServices() map[string]PlatformService`

GetServices returns the Services field if non-nil, zero value otherwise.

### GetServicesOk

`func (o *Platform) GetServicesOk() (*map[string]PlatformService, bool)`

GetServicesOk returns a tuple with the Services field if it's non-nil, zero value otherwise
and a boolean to check if the value has been set.

### SetServices

`func (o *Platform) SetServices(v map[string]PlatformService)`

SetServices sets Services field to given value.

[[Back to Model list]](../README.md#documentation-for-models) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to README]](../README.md)
