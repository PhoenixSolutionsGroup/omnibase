# PlatformService

## Properties

| Name                | Type                                    |
| ------------------- | --------------------------------------- |
| `anonRole`          | string                                  |
| `authenticatedRole` | string                                  |
| `extensions`        | Array&lt;string&gt;                     |
| `identity`          | [PlatformIdentity](PlatformIdentity.md) |
| `image`             | string                                  |
| `roles`             | Array&lt;string&gt;                     |
| `serviceRole`       | string                                  |
| `settings`          | { [key: string]: string; }              |
| `version`           | string                                  |

## Example

```typescript
import type { PlatformService } from "@omnibase/core-js";

// TODO: Update the object below with actual values
const example = {
	anonRole: null,
	authenticatedRole: null,
	extensions: null,
	identity: null,
	image: null,
	roles: null,
	serviceRole: null,
	settings: null,
	version: null,
} satisfies PlatformService;

console.log(example);

// Convert the instance to a JSON string
const exampleJSON: string = JSON.stringify(example);
console.log(exampleJSON);

// Parse the JSON string back to an object
const exampleParsed = JSON.parse(exampleJSON) as PlatformService;
console.log(exampleParsed);
```

[[Back to top]](#) [[Back to API list]](../README.md#api-endpoints) [[Back to Model list]](../README.md#models) [[Back to README]](../README.md)
