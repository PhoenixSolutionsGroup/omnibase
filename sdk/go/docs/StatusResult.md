# StatusResult

## Properties

| Name           | Type                                                     | Description | Notes      |
| -------------- | -------------------------------------------------------- | ----------- | ---------- |
| **Applied**    | [**[]AppliedMigration**](AppliedMigration.md)            |             |
| **Baseline**   | Pointer to **string**                                    |             | [optional] |
| **Current**    | Pointer to **string**                                    |             | [optional] |
| **Error**      | Pointer to **string**                                    |             | [optional] |
| **Next**       | Pointer to **string**                                    |             | [optional] |
| **OutOfOrder** | Pointer to [**[]PendingMigration**](PendingMigration.md) |             | [optional] |
| **Pending**    | [**[]PendingMigration**](PendingMigration.md)            |             |
| **Status**     | **string**                                               |             |

## Methods

### NewStatusResult

`func NewStatusResult(applied []AppliedMigration, pending []PendingMigration, status string, ) *StatusResult`

NewStatusResult instantiates a new StatusResult object
This constructor will assign default values to properties that have it defined,
and makes sure properties required by API are set, but the set of arguments
will change when the set of required properties is changed

### NewStatusResultWithDefaults

`func NewStatusResultWithDefaults() *StatusResult`

NewStatusResultWithDefaults instantiates a new StatusResult object
This constructor will only assign default values to properties that have it defined,
but it doesn't guarantee that properties required by API are set

### GetApplied

`func (o *StatusResult) GetApplied() []AppliedMigration`

GetApplied returns the Applied field if non-nil, zero value otherwise.

### GetAppliedOk

`func (o *StatusResult) GetAppliedOk() (*[]AppliedMigration, bool)`

GetAppliedOk returns a tuple with the Applied field if it's non-nil, zero value otherwise
and a boolean to check if the value has been set.

### SetApplied

`func (o *StatusResult) SetApplied(v []AppliedMigration)`

SetApplied sets Applied field to given value.

### SetAppliedNil

`func (o *StatusResult) SetAppliedNil(b bool)`

SetAppliedNil sets the value for Applied to be an explicit nil

### UnsetApplied

`func (o *StatusResult) UnsetApplied()`

UnsetApplied ensures that no value is present for Applied, not even an explicit nil

### GetBaseline

`func (o *StatusResult) GetBaseline() string`

GetBaseline returns the Baseline field if non-nil, zero value otherwise.

### GetBaselineOk

`func (o *StatusResult) GetBaselineOk() (*string, bool)`

GetBaselineOk returns a tuple with the Baseline field if it's non-nil, zero value otherwise
and a boolean to check if the value has been set.

### SetBaseline

`func (o *StatusResult) SetBaseline(v string)`

SetBaseline sets Baseline field to given value.

### HasBaseline

`func (o *StatusResult) HasBaseline() bool`

HasBaseline returns a boolean if a field has been set.

### GetCurrent

`func (o *StatusResult) GetCurrent() string`

GetCurrent returns the Current field if non-nil, zero value otherwise.

### GetCurrentOk

`func (o *StatusResult) GetCurrentOk() (*string, bool)`

GetCurrentOk returns a tuple with the Current field if it's non-nil, zero value otherwise
and a boolean to check if the value has been set.

### SetCurrent

`func (o *StatusResult) SetCurrent(v string)`

SetCurrent sets Current field to given value.

### HasCurrent

`func (o *StatusResult) HasCurrent() bool`

HasCurrent returns a boolean if a field has been set.

### GetError

`func (o *StatusResult) GetError() string`

GetError returns the Error field if non-nil, zero value otherwise.

### GetErrorOk

`func (o *StatusResult) GetErrorOk() (*string, bool)`

GetErrorOk returns a tuple with the Error field if it's non-nil, zero value otherwise
and a boolean to check if the value has been set.

### SetError

`func (o *StatusResult) SetError(v string)`

SetError sets Error field to given value.

### HasError

`func (o *StatusResult) HasError() bool`

HasError returns a boolean if a field has been set.

### GetNext

`func (o *StatusResult) GetNext() string`

GetNext returns the Next field if non-nil, zero value otherwise.

### GetNextOk

`func (o *StatusResult) GetNextOk() (*string, bool)`

GetNextOk returns a tuple with the Next field if it's non-nil, zero value otherwise
and a boolean to check if the value has been set.

### SetNext

`func (o *StatusResult) SetNext(v string)`

SetNext sets Next field to given value.

### HasNext

`func (o *StatusResult) HasNext() bool`

HasNext returns a boolean if a field has been set.

### GetOutOfOrder

`func (o *StatusResult) GetOutOfOrder() []PendingMigration`

GetOutOfOrder returns the OutOfOrder field if non-nil, zero value otherwise.

### GetOutOfOrderOk

`func (o *StatusResult) GetOutOfOrderOk() (*[]PendingMigration, bool)`

GetOutOfOrderOk returns a tuple with the OutOfOrder field if it's non-nil, zero value otherwise
and a boolean to check if the value has been set.

### SetOutOfOrder

`func (o *StatusResult) SetOutOfOrder(v []PendingMigration)`

SetOutOfOrder sets OutOfOrder field to given value.

### HasOutOfOrder

`func (o *StatusResult) HasOutOfOrder() bool`

HasOutOfOrder returns a boolean if a field has been set.

### SetOutOfOrderNil

`func (o *StatusResult) SetOutOfOrderNil(b bool)`

SetOutOfOrderNil sets the value for OutOfOrder to be an explicit nil

### UnsetOutOfOrder

`func (o *StatusResult) UnsetOutOfOrder()`

UnsetOutOfOrder ensures that no value is present for OutOfOrder, not even an explicit nil

### GetPending

`func (o *StatusResult) GetPending() []PendingMigration`

GetPending returns the Pending field if non-nil, zero value otherwise.

### GetPendingOk

`func (o *StatusResult) GetPendingOk() (*[]PendingMigration, bool)`

GetPendingOk returns a tuple with the Pending field if it's non-nil, zero value otherwise
and a boolean to check if the value has been set.

### SetPending

`func (o *StatusResult) SetPending(v []PendingMigration)`

SetPending sets Pending field to given value.

### SetPendingNil

`func (o *StatusResult) SetPendingNil(b bool)`

SetPendingNil sets the value for Pending to be an explicit nil

### UnsetPending

`func (o *StatusResult) UnsetPending()`

UnsetPending ensures that no value is present for Pending, not even an explicit nil

### GetStatus

`func (o *StatusResult) GetStatus() string`

GetStatus returns the Status field if non-nil, zero value otherwise.

### GetStatusOk

`func (o *StatusResult) GetStatusOk() (*string, bool)`

GetStatusOk returns a tuple with the Status field if it's non-nil, zero value otherwise
and a boolean to check if the value has been set.

### SetStatus

`func (o *StatusResult) SetStatus(v string)`

SetStatus sets Status field to given value.

[[Back to Model list]](../README.md#documentation-for-models) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to README]](../README.md)
