# PlatformIdentity

## Properties

| Name             | Type                |
| ---------------- | ------------------- |
| `requiredTraits` | Array&lt;string&gt; |
| `schemaId`       | string              |

## Example

```typescript
import type { PlatformIdentity } from "@omnibase/core-js";

// TODO: Update the object below with actual values
const example = {
	requiredTraits: null,
	schemaId: null,
} satisfies PlatformIdentity;

console.log(example);

// Convert the instance to a JSON string
const exampleJSON: string = JSON.stringify(example);
console.log(exampleJSON);

// Parse the JSON string back to an object
const exampleParsed = JSON.parse(exampleJSON) as PlatformIdentity;
console.log(exampleParsed);
```

[[Back to top]](#) [[Back to API list]](../README.md#api-endpoints) [[Back to Model list]](../README.md#models) [[Back to README]](../README.md)
