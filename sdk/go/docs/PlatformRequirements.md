# PlatformRequirements

## Properties

| Name            | Type                                | Description | Notes |
| --------------- | ----------------------------------- | ----------- | ----- |
| **Permissions** | [**Requirements**](Requirements.md) |             |
| **Platform**    | [**Platform**](Platform.md)         |             |

## Methods

### NewPlatformRequirements

`func NewPlatformRequirements(permissions Requirements, platform Platform, ) *PlatformRequirements`

NewPlatformRequirements instantiates a new PlatformRequirements object
This constructor will assign default values to properties that have it defined,
and makes sure properties required by API are set, but the set of arguments
will change when the set of required properties is changed

### NewPlatformRequirementsWithDefaults

`func NewPlatformRequirementsWithDefaults() *PlatformRequirements`

NewPlatformRequirementsWithDefaults instantiates a new PlatformRequirements object
This constructor will only assign default values to properties that have it defined,
but it doesn't guarantee that properties required by API are set

### GetPermissions

`func (o *PlatformRequirements) GetPermissions() Requirements`

GetPermissions returns the Permissions field if non-nil, zero value otherwise.

### GetPermissionsOk

`func (o *PlatformRequirements) GetPermissionsOk() (*Requirements, bool)`

GetPermissionsOk returns a tuple with the Permissions field if it's non-nil, zero value otherwise
and a boolean to check if the value has been set.

### SetPermissions

`func (o *PlatformRequirements) SetPermissions(v Requirements)`

SetPermissions sets Permissions field to given value.

### GetPlatform

`func (o *PlatformRequirements) GetPlatform() Platform`

GetPlatform returns the Platform field if non-nil, zero value otherwise.

### GetPlatformOk

`func (o *PlatformRequirements) GetPlatformOk() (*Platform, bool)`

GetPlatformOk returns a tuple with the Platform field if it's non-nil, zero value otherwise
and a boolean to check if the value has been set.

### SetPlatform

`func (o *PlatformRequirements) SetPlatform(v Platform)`

SetPlatform sets Platform field to given value.

[[Back to Model list]](../README.md#documentation-for-models) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to README]](../README.md)
