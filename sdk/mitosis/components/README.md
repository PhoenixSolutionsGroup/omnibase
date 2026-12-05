# @omnibase/ui-mitosis

Source for the OmniBase UI components. Edit only the `*.lite.tsx` files here. `bun run build` compiles them with Mitosis into `sdk/frameworks/{react,vue,svelte}/src/generated`, which are gitignored and rebuilt on every package build.

Shared logic (class names, variants, data helpers) lives in `@omnibase/ui-core` (`sdk/mitosis/core`). These files should stay thin views over that package.

## Mitosis rules

`.lite.tsx` is a restricted subset of JSX.

- Use `useStore`, `onMount`, `onUpdate`, and `useDefaultProps` from `@builder.io/mitosis`. Do not use React hooks.
- Use `<Show>` and `<For>` instead of `&&` and `.map`.
- Read props as `props.x`. Do not destructure props.
- Do not declare variables inside JSX.
- Name callbacks `onX`.
- Write `class`, not `className`. Mitosis converts it per target.
- Pass children through `props.children`. That becomes the default slot in Vue. Named slots use `<Slot name="header" />`.
- Do not put comments inside the props type. The React generator's formatter drops them onto the same line and then fails to parse the file.
- Type `children` as `any`. That is the only children type both generated outputs accept.
- Do not use `import type` or inline `type` imports in `.lite.tsx`. Mitosis drops the `type` keyword, which breaks `verbatimModuleSyntax` and makes Vite warn about unused imports. Inline the type in the props interface instead (for example `tenants: { id: string; name: string }[]`).
- Do not write string literals inside event handlers. Mitosis copies them into a double-quoted Vue attribute, which breaks the template. Move the logic into a `useStore` method.
- Do not render `<For>` directly inside a native `<select>`. Prettier's HTML parser fails on `<template v-for>` there and logs a stack trace. Pass the options as children from the parent component instead.
