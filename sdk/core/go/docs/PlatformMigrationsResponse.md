# PlatformMigrationsResponse

## Properties

| Name      | Type                                                    | Description | Notes |
| --------- | ------------------------------------------------------- | ----------- | ----- |
| **Files** | [**[]PlatformMigrationFile**](PlatformMigrationFile.md) |             |

## Methods

### NewPlatformMigrationsResponse

`func NewPlatformMigrationsResponse(files []PlatformMigrationFile, ) *PlatformMigrationsResponse`

NewPlatformMigrationsResponse instantiates a new PlatformMigrationsResponse object
This constructor will assign default values to properties that have it defined,
and makes sure properties required by API are set, but the set of arguments
will change when the set of required properties is changed

### NewPlatformMigrationsResponseWithDefaults

`func NewPlatformMigrationsResponseWithDefaults() *PlatformMigrationsResponse`

NewPlatformMigrationsResponseWithDefaults instantiates a new PlatformMigrationsResponse object
This constructor will only assign default values to properties that have it defined,
but it doesn't guarantee that properties required by API are set

### GetFiles

`func (o *PlatformMigrationsResponse) GetFiles() []PlatformMigrationFile`

GetFiles returns the Files field if non-nil, zero value otherwise.

### GetFilesOk

`func (o *PlatformMigrationsResponse) GetFilesOk() (*[]PlatformMigrationFile, bool)`

GetFilesOk returns a tuple with the Files field if it's non-nil, zero value otherwise
and a boolean to check if the value has been set.

### SetFiles

`func (o *PlatformMigrationsResponse) SetFiles(v []PlatformMigrationFile)`

SetFiles sets Files field to given value.

### SetFilesNil

`func (o *PlatformMigrationsResponse) SetFilesNil(b bool)`

SetFilesNil sets the value for Files to be an explicit nil

### UnsetFiles

`func (o *PlatformMigrationsResponse) UnsetFiles()`

UnsetFiles ensures that no value is present for Files, not even an explicit nil

[[Back to Model list]](../README.md#documentation-for-models) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to README]](../README.md)
