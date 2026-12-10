# AppliedMigration

## Properties

| Name            | Type                     | Description | Notes      |
| --------------- | ------------------------ | ----------- | ---------- |
| **Applied**     | **int64**                |             |
| **Description** | **string**               |             |
| **Error**       | Pointer to **string**    |             | [optional] |
| **ExecutedAt**  | Pointer to **time.Time** |             | [optional] |
| **Total**       | **int64**                |             |
| **Type**        | **string**               |             |
| **Version**     | **string**               |             |

## Methods

### NewAppliedMigration

`func NewAppliedMigration(applied int64, description string, total int64, type_ string, version string, ) *AppliedMigration`

NewAppliedMigration instantiates a new AppliedMigration object
This constructor will assign default values to properties that have it defined,
and makes sure properties required by API are set, but the set of arguments
will change when the set of required properties is changed

### NewAppliedMigrationWithDefaults

`func NewAppliedMigrationWithDefaults() *AppliedMigration`

NewAppliedMigrationWithDefaults instantiates a new AppliedMigration object
This constructor will only assign default values to properties that have it defined,
but it doesn't guarantee that properties required by API are set

### GetApplied

`func (o *AppliedMigration) GetApplied() int64`

GetApplied returns the Applied field if non-nil, zero value otherwise.

### GetAppliedOk

`func (o *AppliedMigration) GetAppliedOk() (*int64, bool)`

GetAppliedOk returns a tuple with the Applied field if it's non-nil, zero value otherwise
and a boolean to check if the value has been set.

### SetApplied

`func (o *AppliedMigration) SetApplied(v int64)`

SetApplied sets Applied field to given value.

### GetDescription

`func (o *AppliedMigration) GetDescription() string`

GetDescription returns the Description field if non-nil, zero value otherwise.

### GetDescriptionOk

`func (o *AppliedMigration) GetDescriptionOk() (*string, bool)`

GetDescriptionOk returns a tuple with the Description field if it's non-nil, zero value otherwise
and a boolean to check if the value has been set.

### SetDescription

`func (o *AppliedMigration) SetDescription(v string)`

SetDescription sets Description field to given value.

### GetError

`func (o *AppliedMigration) GetError() string`

GetError returns the Error field if non-nil, zero value otherwise.

### GetErrorOk

`func (o *AppliedMigration) GetErrorOk() (*string, bool)`

GetErrorOk returns a tuple with the Error field if it's non-nil, zero value otherwise
and a boolean to check if the value has been set.

### SetError

`func (o *AppliedMigration) SetError(v string)`

SetError sets Error field to given value.

### HasError

`func (o *AppliedMigration) HasError() bool`

HasError returns a boolean if a field has been set.

### GetExecutedAt

`func (o *AppliedMigration) GetExecutedAt() time.Time`

GetExecutedAt returns the ExecutedAt field if non-nil, zero value otherwise.

### GetExecutedAtOk

`func (o *AppliedMigration) GetExecutedAtOk() (*time.Time, bool)`

GetExecutedAtOk returns a tuple with the ExecutedAt field if it's non-nil, zero value otherwise
and a boolean to check if the value has been set.

### SetExecutedAt

`func (o *AppliedMigration) SetExecutedAt(v time.Time)`

SetExecutedAt sets ExecutedAt field to given value.

### HasExecutedAt

`func (o *AppliedMigration) HasExecutedAt() bool`

HasExecutedAt returns a boolean if a field has been set.

### GetTotal

`func (o *AppliedMigration) GetTotal() int64`

GetTotal returns the Total field if non-nil, zero value otherwise.

### GetTotalOk

`func (o *AppliedMigration) GetTotalOk() (*int64, bool)`

GetTotalOk returns a tuple with the Total field if it's non-nil, zero value otherwise
and a boolean to check if the value has been set.

### SetTotal

`func (o *AppliedMigration) SetTotal(v int64)`

SetTotal sets Total field to given value.

### GetType

`func (o *AppliedMigration) GetType() string`

GetType returns the Type field if non-nil, zero value otherwise.

### GetTypeOk

`func (o *AppliedMigration) GetTypeOk() (*string, bool)`

GetTypeOk returns a tuple with the Type field if it's non-nil, zero value otherwise
and a boolean to check if the value has been set.

### SetType

`func (o *AppliedMigration) SetType(v string)`

SetType sets Type field to given value.

### GetVersion

`func (o *AppliedMigration) GetVersion() string`

GetVersion returns the Version field if non-nil, zero value otherwise.

### GetVersionOk

`func (o *AppliedMigration) GetVersionOk() (*string, bool)`

GetVersionOk returns a tuple with the Version field if it's non-nil, zero value otherwise
and a boolean to check if the value has been set.

### SetVersion

`func (o *AppliedMigration) SetVersion(v string)`

SetVersion sets Version field to given value.

[[Back to Model list]](../README.md#documentation-for-models) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to README]](../README.md)
