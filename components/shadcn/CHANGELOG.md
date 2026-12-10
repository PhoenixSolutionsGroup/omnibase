## [0.10.2](https://github.com/PhoenixSolutionsGroup/omnibase/compare/shadcn-v0.10.1...shadcn-v0.10.2) (2026-12-10)


### Bug Fixes

* read proper url param for auto-filled invite tokens ([d9111ca](https://github.com/PhoenixSolutionsGroup/omnibase/commit/d9111caa7e806d7e57a95f93278512797ba83f2d))

## [0.10.1](https://github.com/PhoenixSolutionsGroup/omnibase/compare/shadcn-v0.10.0...shadcn-v0.10.1) (2026-12-03)

### Bug Fixes

- remove duplicate login error message ([#255](https://github.com/PhoenixSolutionsGroup/omnibase/issues/255)) ([896c08a](https://github.com/PhoenixSolutionsGroup/omnibase/commit/896c08abdd8a00f78acc8dbc982b813237c7b79a))

# [0.10.0](https://github.com/PhoenixSolutionsGroup/omnibase/compare/shadcn-v0.9.1...shadcn-v0.10.0) (2026-11-27)

### Bug Fixes

- dark mode auth page ([ff1cef5](https://github.com/PhoenixSolutionsGroup/omnibase/commit/ff1cef5439e82b44dab227e1399ad4de6af406b6))
- tenant-switch bg color ([39720ed](https://github.com/PhoenixSolutionsGroup/omnibase/commit/39720ed25cce38d8650d029fd31f0cfba5529c2a))

### Features

- add icons to oidc ([5a875d0](https://github.com/PhoenixSolutionsGroup/omnibase/commit/5a875d053aef58ee51829c38db99d501d23e4e3e))
- **stripe:** depricate stripe endpoints for new stripe proxy ([#210](https://github.com/PhoenixSolutionsGroup/omnibase/issues/210)) ([2d6d400](https://github.com/PhoenixSolutionsGroup/omnibase/commit/2d6d400564bdc6e00ea3a8d4d4cfa0de79621bc9))
- update colors to unify ([265717b](https://github.com/PhoenixSolutionsGroup/omnibase/commit/265717b56106f9e25ca57256c5bd8e39196e54ce))
- update registration form ([0e66195](https://github.com/PhoenixSolutionsGroup/omnibase/commit/0e661956c7b500691660358dda5e93a817788af5))
- update sdk button and card ui ([2cdd899](https://github.com/PhoenixSolutionsGroup/omnibase/commit/2cdd8995281256df1b01ba2d627925012624764b))
- update tenant select sdk ui ([d8a580c](https://github.com/PhoenixSolutionsGroup/omnibase/commit/d8a580c2e5b3f6301656f2087a66e080d744a156))

## [0.9.1](https://github.com/PhoenixSolutionsGroup/omnibase/compare/shadcn-v0.9.0...shadcn-v0.9.1) (2026-10-29)

### Bug Fixes

- **release:** stamp core-js version before packing npm packages ([bcf117e](https://github.com/PhoenixSolutionsGroup/omnibase/commit/bcf117ec838e5c5b797a0222ac75180e9aa46b1b))

# [0.9.0](https://github.com/PhoenixSolutionsGroup/omnibase/compare/shadcn-v0.8.2...shadcn-v0.9.0) (2026-10-11)

### Features

- add "tree" mode for role-creator ([88fa038](https://github.com/PhoenixSolutionsGroup/omnibase/commit/88fa038df6c59dd5a4bc60380363015ee3f02818))

## [0.8.2](https://github.com/PhoenixSolutionsGroup/omnibase/compare/shadcn-v0.8.1...shadcn-v0.8.2) (2026-09-16)

### Bug Fixes

- **shadcn:** trim identifier before password login ([d928ae6](https://github.com/PhoenixSolutionsGroup/omnibase/commit/d928ae628db527ff20d698ec1c7f9ebdbae1f253))

## [0.8.1](https://github.com/PhoenixSolutionsGroup/omnibase/compare/shadcn-v0.8.0...shadcn-v0.8.1) (2026-07-24)

### Bug Fixes

- Dashboard Patches ([#48](https://github.com/PhoenixSolutionsGroup/omnibase/issues/48)) ([9c62ebb](https://github.com/PhoenixSolutionsGroup/omnibase/commit/9c62ebb14fbff33704be291e98dc40acad1ae476))

# [0.8.0](https://github.com/PhoenixSolutionsGroup/omnibase/compare/shadcn-v0.7.2...shadcn-v0.8.0) (2026-02-06)

### Features

- **shadcn:** add PermissionsSelectorTree component ([e749bf0](https://github.com/PhoenixSolutionsGroup/omnibase/commit/e749bf0e5ef3e3a5c3313887d11c3947bf977db4))

## [0.7.2](https://github.com/PhoenixSolutionsGroup/omnibase/compare/shadcn-v0.7.1...shadcn-v0.7.2) (2026-01-15)

### Bug Fixes

- **release:** use find instead of glob for .d.ts file check ([38ea742](https://github.com/PhoenixSolutionsGroup/omnibase/commit/38ea742fd2735cce8b6dfeeeba26946a7f0f66f1))

## [0.7.1](https://github.com/PhoenixSolutionsGroup/omnibase/compare/shadcn-v0.7.0...shadcn-v0.7.1) (2026-01-15)

### Bug Fixes

- **release:** build TypeScript declarations before npm publish ([45298b6](https://github.com/PhoenixSolutionsGroup/omnibase/commit/45298b6d4b3ddc464760a3361f694ed56526ce2f))

# [0.7.0](https://github.com/PhoenixSolutionsGroup/omnibase/compare/shadcn-v0.6.2...shadcn-v0.7.0) (2026-01-14)

### Bug Fixes

- **release:** add repository field for npm provenance ([d042f55](https://github.com/PhoenixSolutionsGroup/omnibase/commit/d042f55a39e996e6dbc172ffe102de200b81db0d))
- **release:** filter commits by package path in changelogs ([35721a1](https://github.com/PhoenixSolutionsGroup/omnibase/commit/35721a19019add4dbf4f64c74ad1c1c6226b0087))
- **release:** remove --provenance flag and use npm token auth ([5309948](https://github.com/PhoenixSolutionsGroup/omnibase/commit/53099480197916568874da3a982b55ce0c752a45))
- **release:** use bun publish to resolve workspace dependencies ([4885ee1](https://github.com/PhoenixSolutionsGroup/omnibase/commit/4885ee132f9f8735feba5e2d0c55cd8e9773631a))
- **release:** use npm publish with OIDC provenance for trusted publishing ([f837221](https://github.com/PhoenixSolutionsGroup/omnibase/commit/f8372211e9d77ee1d7f2059cf1fbe76733b76104))

### Features

- **sdk/shadcn:** add create tenant option and error form component ([4a4724b](https://github.com/PhoenixSolutionsGroup/omnibase/commit/4a4724bef846f57bf617800dba682f007876bc51))

# Change Log

All notable changes to this project will be documented in this file.
See [Conventional Commits](https://conventionalcommits.org) for commit guidelines.

## [0.6.2](https://github.com/PhoenixSolutionsGroup/omnibase/compare/@omnibase/shadcn@0.6.0...@omnibase/shadcn@0.6.2) (2026-01-02)

**Note:** Version bump only for package @omnibase/shadcn

## [0.6.1](https://github.com/PhoenixSolutionsGroup/omnibase/compare/@omnibase/shadcn@0.6.0...@omnibase/shadcn@0.6.1) (2026-01-01)

**Note:** Version bump only for package @omnibase/shadcn

# [0.6.0](https://github.com/PhoenixSolutionsGroup/omnibase/compare/@omnibase/shadcn@0.5.9...@omnibase/shadcn@0.6.0) (2026-01-01)

### Features

- **shadcn:** add permissions selector component and refactor role creator ([e3c3e9a](https://github.com/PhoenixSolutionsGroup/omnibase/commit/e3c3e9a1eef2aca9368368dedc578c9c4aa4fb9a))

# @omnibase/shadcn

## 0.5.10

### Patch Changes

- Fixed workspace dep issue

## 0.5.9

### Patch Changes

- Updated role creation and added Permissions selector component

## 0.5.8

### Patch Changes

- Fixed Workspace Dep Issue

## 0.5.7

### Patch Changes

- Updated role-creator for better UX

## 0.4.3

### Patch Changes

- 5b645b7: Added `login_url` to RegistrationForm and `register_url` to LoginForm to easily switch between
