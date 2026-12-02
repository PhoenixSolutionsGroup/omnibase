# PlatformRequirements

## Properties

| Name          | Type                            |
| ------------- | ------------------------------- |
| `permissions` | [Requirements](Requirements.md) |
| `platform`    | [Platform](Platform.md)         |

## Example

```typescript
import type { PlatformRequirements } from "@omnibase/core-js";

// TODO: Update the object below with actual values
const example = {
	permissions: null,
	platform: null,
} satisfies PlatformRequirements;

console.log(example);

// Convert the instance to a JSON string
const exampleJSON: string = JSON.stringify(example);
console.log(exampleJSON);

// Parse the JSON string back to an object
const exampleParsed = JSON.parse(exampleJSON) as PlatformRequirements;
console.log(exampleParsed);
```

[[Back to top]](#) [[Back to API list]](../README.md#api-endpoints) [[Back to Model list]](../README.md#models) [[Back to README]](../README.md)
