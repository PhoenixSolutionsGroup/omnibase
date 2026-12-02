# PlatformService

## Properties

| Name                  | Type                                                   | Description | Notes      |
| --------------------- | ------------------------------------------------------ | ----------- | ---------- |
| **AnonRole**          | Pointer to **string**                                  |             | [optional] |
| **AuthenticatedRole** | Pointer to **string**                                  |             | [optional] |
| **Extensions**        | Pointer to **[]string**                                |             | [optional] |
| **Identity**          | Pointer to [**PlatformIdentity**](PlatformIdentity.md) |             | [optional] |
| **Image**             | **string**                                             |             |
| **Roles**             | Pointer to **[]string**                                |             | [optional] |
| **ServiceRole**       | Pointer to **string**                                  |             | [optional] |
| **Settings**          | Pointer to **map[string]string**                       |             | [optional] |
| **Version**           | **string**                                             |             |

## Methods

### NewPlatformService

`func NewPlatformService(image string, version string, ) *PlatformService`

NewPlatformService instantiates a new PlatformService object
This constructor will assign default values to properties that have it defined,
and makes sure properties required by API are set, but the set of arguments
will change when the set of required properties is changed

### NewPlatformServiceWithDefaults

`func NewPlatformServiceWithDefaults() *PlatformService`

NewPlatformServiceWithDefaults instantiates a new PlatformService object
This constructor will only assign default values to properties that have it defined,
but it doesn't guarantee that properties required by API are set

### GetAnonRole

`func (o *PlatformService) GetAnonRole() string`

GetAnonRole returns the AnonRole field if non-nil, zero value otherwise.

### GetAnonRoleOk

`func (o *PlatformService) GetAnonRoleOk() (*string, bool)`

GetAnonRoleOk returns a tuple with the AnonRole field if it's non-nil, zero value otherwise
and a boolean to check if the value has been set.

### SetAnonRole

`func (o *PlatformService) SetAnonRole(v string)`

SetAnonRole sets AnonRole field to given value.

### HasAnonRole

`func (o *PlatformService) HasAnonRole() bool`

HasAnonRole returns a boolean if a field has been set.

### GetAuthenticatedRole

`func (o *PlatformService) GetAuthenticatedRole() string`

GetAuthenticatedRole returns the AuthenticatedRole field if non-nil, zero value otherwise.

### GetAuthenticatedRoleOk

`func (o *PlatformService) GetAuthenticatedRoleOk() (*string, bool)`

GetAuthenticatedRoleOk returns a tuple with the AuthenticatedRole field if it's non-nil, zero value otherwise
and a boolean to check if the value has been set.

### SetAuthenticatedRole

`func (o *PlatformService) SetAuthenticatedRole(v string)`

SetAuthenticatedRole sets AuthenticatedRole field to given value.

### HasAuthenticatedRole

`func (o *PlatformService) HasAuthenticatedRole() bool`

HasAuthenticatedRole returns a boolean if a field has been set.

### GetExtensions

`func (o *PlatformService) GetExtensions() []string`

GetExtensions returns the Extensions field if non-nil, zero value otherwise.

### GetExtensionsOk

`func (o *PlatformService) GetExtensionsOk() (*[]string, bool)`

GetExtensionsOk returns a tuple with the Extensions field if it's non-nil, zero value otherwise
and a boolean to check if the value has been set.

### SetExtensions

`func (o *PlatformService) SetExtensions(v []string)`

SetExtensions sets Extensions field to given value.

### HasExtensions

`func (o *PlatformService) HasExtensions() bool`

HasExtensions returns a boolean if a field has been set.

### SetExtensionsNil

`func (o *PlatformService) SetExtensionsNil(b bool)`

SetExtensionsNil sets the value for Extensions to be an explicit nil

### UnsetExtensions

`func (o *PlatformService) UnsetExtensions()`

UnsetExtensions ensures that no value is present for Extensions, not even an explicit nil

### GetIdentity

`func (o *PlatformService) GetIdentity() PlatformIdentity`

GetIdentity returns the Identity field if non-nil, zero value otherwise.

### GetIdentityOk

`func (o *PlatformService) GetIdentityOk() (*PlatformIdentity, bool)`

GetIdentityOk returns a tuple with the Identity field if it's non-nil, zero value otherwise
and a boolean to check if the value has been set.

### SetIdentity

`func (o *PlatformService) SetIdentity(v PlatformIdentity)`

SetIdentity sets Identity field to given value.

### HasIdentity

`func (o *PlatformService) HasIdentity() bool`

HasIdentity returns a boolean if a field has been set.

### GetImage

`func (o *PlatformService) GetImage() string`

GetImage returns the Image field if non-nil, zero value otherwise.

### GetImageOk

`func (o *PlatformService) GetImageOk() (*string, bool)`

GetImageOk returns a tuple with the Image field if it's non-nil, zero value otherwise
and a boolean to check if the value has been set.

### SetImage

`func (o *PlatformService) SetImage(v string)`

SetImage sets Image field to given value.

### GetRoles

`func (o *PlatformService) GetRoles() []string`

GetRoles returns the Roles field if non-nil, zero value otherwise.

### GetRolesOk

`func (o *PlatformService) GetRolesOk() (*[]string, bool)`

GetRolesOk returns a tuple with the Roles field if it's non-nil, zero value otherwise
and a boolean to check if the value has been set.

### SetRoles

`func (o *PlatformService) SetRoles(v []string)`

SetRoles sets Roles field to given value.

### HasRoles

`func (o *PlatformService) HasRoles() bool`

HasRoles returns a boolean if a field has been set.

### SetRolesNil

`func (o *PlatformService) SetRolesNil(b bool)`

SetRolesNil sets the value for Roles to be an explicit nil

### UnsetRoles

`func (o *PlatformService) UnsetRoles()`

UnsetRoles ensures that no value is present for Roles, not even an explicit nil

### GetServiceRole

`func (o *PlatformService) GetServiceRole() string`

GetServiceRole returns the ServiceRole field if non-nil, zero value otherwise.

### GetServiceRoleOk

`func (o *PlatformService) GetServiceRoleOk() (*string, bool)`

GetServiceRoleOk returns a tuple with the ServiceRole field if it's non-nil, zero value otherwise
and a boolean to check if the value has been set.

### SetServiceRole

`func (o *PlatformService) SetServiceRole(v string)`

SetServiceRole sets ServiceRole field to given value.

### HasServiceRole

`func (o *PlatformService) HasServiceRole() bool`

HasServiceRole returns a boolean if a field has been set.

### GetSettings

`func (o *PlatformService) GetSettings() map[string]string`

GetSettings returns the Settings field if non-nil, zero value otherwise.

### GetSettingsOk

`func (o *PlatformService) GetSettingsOk() (*map[string]string, bool)`

GetSettingsOk returns a tuple with the Settings field if it's non-nil, zero value otherwise
and a boolean to check if the value has been set.

### SetSettings

`func (o *PlatformService) SetSettings(v map[string]string)`

SetSettings sets Settings field to given value.

### HasSettings

`func (o *PlatformService) HasSettings() bool`

HasSettings returns a boolean if a field has been set.

### GetVersion

`func (o *PlatformService) GetVersion() string`

GetVersion returns the Version field if non-nil, zero value otherwise.

### GetVersionOk

`func (o *PlatformService) GetVersionOk() (*string, bool)`

GetVersionOk returns a tuple with the Version field if it's non-nil, zero value otherwise
and a boolean to check if the value has been set.

### SetVersion

`func (o *PlatformService) SetVersion(v string)`

SetVersion sets Version field to given value.

[[Back to Model list]](../README.md#documentation-for-models) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to README]](../README.md)
