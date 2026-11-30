# StatusResult

## Properties

| Name         | Type                                                 |
| ------------ | ---------------------------------------------------- |
| `applied`    | [Array&lt;AppliedMigration&gt;](AppliedMigration.md) |
| `baseline`   | string                                               |
| `current`    | string                                               |
| `error`      | string                                               |
| `next`       | string                                               |
| `outOfOrder` | [Array&lt;PendingMigration&gt;](PendingMigration.md) |
| `pending`    | [Array&lt;PendingMigration&gt;](PendingMigration.md) |
| `status`     | string                                               |

## Example

```typescript
import type { StatusResult } from "@omnibase/core-js";

// TODO: Update the object below with actual values
const example = {
	applied: null,
	baseline: null,
	current: null,
	error: null,
	next: null,
	outOfOrder: null,
	pending: null,
	status: null,
} satisfies StatusResult;

console.log(example);

// Convert the instance to a JSON string
const exampleJSON: string = JSON.stringify(example);
console.log(exampleJSON);

// Parse the JSON string back to an object
const exampleParsed = JSON.parse(exampleJSON) as StatusResult;
console.log(exampleParsed);
```

[[Back to top]](#) [[Back to API list]](../README.md#api-endpoints) [[Back to Model list]](../README.md#models) [[Back to README]](../README.md)
