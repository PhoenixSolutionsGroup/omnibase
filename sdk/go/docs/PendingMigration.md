# PendingMigration

## Properties

| Name            | Type       | Description | Notes |
| --------------- | ---------- | ----------- | ----- |
| **Description** | **string** |             |
| **Version**     | **string** |             |

## Methods

### NewPendingMigration

`func NewPendingMigration(description string, version string, ) *PendingMigration`

NewPendingMigration instantiates a new PendingMigration object
This constructor will assign default values to properties that have it defined,
and makes sure properties required by API are set, but the set of arguments
will change when the set of required properties is changed

### NewPendingMigrationWithDefaults

`func NewPendingMigrationWithDefaults() *PendingMigration`

NewPendingMigrationWithDefaults instantiates a new PendingMigration object
This constructor will only assign default values to properties that have it defined,
but it doesn't guarantee that properties required by API are set

### GetDescription

`func (o *PendingMigration) GetDescription() string`

GetDescription returns the Description field if non-nil, zero value otherwise.

### GetDescriptionOk

`func (o *PendingMigration) GetDescriptionOk() (*string, bool)`

GetDescriptionOk returns a tuple with the Description field if it's non-nil, zero value otherwise
and a boolean to check if the value has been set.

### SetDescription

`func (o *PendingMigration) SetDescription(v string)`

SetDescription sets Description field to given value.

### GetVersion

`func (o *PendingMigration) GetVersion() string`

GetVersion returns the Version field if non-nil, zero value otherwise.

### GetVersionOk

`func (o *PendingMigration) GetVersionOk() (*string, bool)`

GetVersionOk returns a tuple with the Version field if it's non-nil, zero value otherwise
and a boolean to check if the value has been set.

### SetVersion

`func (o *PendingMigration) SetVersion(v string)`

SetVersion sets Version field to given value.

[[Back to Model list]](../README.md#documentation-for-models) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to README]](../README.md)
