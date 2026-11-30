# AppliedMigration

## Properties

| Name          | Type   |
| ------------- | ------ |
| `applied`     | number |
| `description` | string |
| `error`       | string |
| `executedAt`  | Date   |
| `total`       | number |
| `type`        | string |
| `version`     | string |

## Example

```typescript
import type { AppliedMigration } from "@omnibase/core-js";

// TODO: Update the object below with actual values
const example = {
	applied: null,
	description: null,
	error: null,
	executedAt: null,
	total: null,
	type: null,
	version: null,
} satisfies AppliedMigration;

console.log(example);

// Convert the instance to a JSON string
const exampleJSON: string = JSON.stringify(example);
console.log(exampleJSON);

// Parse the JSON string back to an object
const exampleParsed = JSON.parse(exampleJSON) as AppliedMigration;
console.log(exampleParsed);
```

[[Back to top]](#) [[Back to API list]](../README.md#api-endpoints) [[Back to Model list]](../README.md#models) [[Back to README]](../README.md)
