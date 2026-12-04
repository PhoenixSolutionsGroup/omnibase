# @omnibase/ui-mitosis

Source for the OmniBase UI components. Edit only the `*.lite.tsx` files here. `bun run build` compiles them with Mitosis into `ui-react/src/generated` and `ui-vue/src/generated`, which are gitignored and rebuilt on every package build.

Shared logic (class names, variants, data helpers) lives in `@omnibase/ui-core`. These files should stay thin views over that package.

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
