# [0.11.0](https://github.com/PhoenixSolutionsGroup/omnibase/compare/nextjs-v0.10.0...nextjs-v0.11.0) (2026-12-10)


### Bug Fixes

* update urls to localhost:8080 ([1acd089](https://github.com/PhoenixSolutionsGroup/omnibase/commit/1acd0894884a8c98391f26202774430b1e830a21)), closes [#275](https://github.com/PhoenixSolutionsGroup/omnibase/issues/275)


### Features

* rename openapi tags ([#295](https://github.com/PhoenixSolutionsGroup/omnibase/issues/295)) ([41d820d](https://github.com/PhoenixSolutionsGroup/omnibase/commit/41d820d98b63d2401de385690973853b1ee1c934))

# [0.10.0](https://github.com/PhoenixSolutionsGroup/omnibase/compare/nextjs-v0.9.1...nextjs-v0.10.0) (2026-11-27)

### Bug Fixes

- **auth:** Logout removes `omnibase_session_token` instead of legacy `ory_*` ([5a1652e](https://github.com/PhoenixSolutionsGroup/omnibase/commit/5a1652efef67754aecf976809fe54b57bb850d64))

### Features

- proxy PostgREST through the API and remove client-held PostgREST tokens ([49d317f](https://github.com/PhoenixSolutionsGroup/omnibase/commit/49d317f00f94a78ac71e719c08ee8f76622e8553))

## [0.9.1](https://github.com/PhoenixSolutionsGroup/omnibase/compare/nextjs-v0.9.0...nextjs-v0.9.1) (2026-10-29)

### Bug Fixes

- **release:** stamp core-js version before packing npm packages ([bcf117e](https://github.com/PhoenixSolutionsGroup/omnibase/commit/bcf117ec838e5c5b797a0222ac75180e9aa46b1b))

# [0.9.0](https://github.com/PhoenixSolutionsGroup/omnibase/compare/nextjs-v0.8.4...nextjs-v0.9.0) (2026-10-11)

### Features

- **nextjs:** support custom cookie domain for session token exchange ([35cafd4](https://github.com/PhoenixSolutionsGroup/omnibase/commit/35cafd403f5de28bf9d0a76c8ff958fbebe157d2))

## [0.8.4](https://github.com/PhoenixSolutionsGroup/omnibase/compare/nextjs-v0.8.3...nextjs-v0.8.4) (2026-09-16)

### Bug Fixes

- **nextjs:** guard against empty session exchange codes ([555e655](https://github.com/PhoenixSolutionsGroup/omnibase/commit/555e655a1afdb8bd015f8c8908dd29354cba4565))

## [0.8.3](https://github.com/PhoenixSolutionsGroup/omnibase/compare/nextjs-v0.8.2...nextjs-v0.8.3) (2026-07-24)

### Bug Fixes

- Dashboard Patches ([#48](https://github.com/PhoenixSolutionsGroup/omnibase/issues/48)) ([9c62ebb](https://github.com/PhoenixSolutionsGroup/omnibase/commit/9c62ebb14fbff33704be291e98dc40acad1ae476))

## [0.8.2](https://github.com/PhoenixSolutionsGroup/omnibase/compare/nextjs-v0.8.1...nextjs-v0.8.2) (2026-01-21)

### Bug Fixes

- **nextjs:** add JWT expiration checking in PostgREST middleware ([bb5795d](https://github.com/PhoenixSolutionsGroup/omnibase/commit/bb5795df4ac2048d9f4bac479d10d704a731227b))

## [0.8.1](https://github.com/PhoenixSolutionsGroup/omnibase/compare/nextjs-v0.8.0...nextjs-v0.8.1) (2026-01-15)

### Bug Fixes

- **release:** build TypeScript declarations before npm publish ([45298b6](https://github.com/PhoenixSolutionsGroup/omnibase/commit/45298b6d4b3ddc464760a3361f694ed56526ce2f))
- **release:** use find instead of glob for .d.ts file check ([38ea742](https://github.com/PhoenixSolutionsGroup/omnibase/commit/38ea742fd2735cce8b6dfeeeba26946a7f0f66f1))
- **sdk/nextjs:** use @ory/client-fetch types for flow compatibility ([a7411b3](https://github.com/PhoenixSolutionsGroup/omnibase/commit/a7411b3d9aa15bd1496c4bfdd53796687082fc57))

# [0.8.0](https://github.com/PhoenixSolutionsGroup/omnibase/compare/nextjs-v0.7.0...nextjs-v0.8.0) (2026-01-14)

### Bug Fixes

- **release:** filter commits by package path in changelogs ([35721a1](https://github.com/PhoenixSolutionsGroup/omnibase/commit/35721a19019add4dbf4f64c74ad1c1c6226b0087))

### Features

- **sdk/nextjs:** add error flow support and verification redirect ([6440955](https://github.com/PhoenixSolutionsGroup/omnibase/commit/64409557d5c41468a6aba3918268116da8d0eb7e))

# [0.7.0](https://github.com/PhoenixSolutionsGroup/omnibase/compare/nextjs-v0.6.5...nextjs-v0.7.0) (2026-01-06)

### Bug Fixes

- **api:** add missing return after error in UpdateConfig handler ([57a6e29](https://github.com/PhoenixSolutionsGroup/omnibase/commit/57a6e29d860e1ee3649e30ce0b61b747e6ed0b00))
- **api:** add webhook duplicate URL and empty event validation ([6ec19ee](https://github.com/PhoenixSolutionsGroup/omnibase/commit/6ec19ee921f1895f908cf85f2bff815a554eafd9))
- **api:** change price amount type to float64 for decimal support ([7b072e4](https://github.com/PhoenixSolutionsGroup/omnibase/commit/7b072e48f5611311ea169d8188e7cd4b352d97fa))
- **api:** improve Stripe error handling and invoice ID validation ([4785ec3](https://github.com/PhoenixSolutionsGroup/omnibase/commit/4785ec3fc1a5450bd6f12f43c88c37be47575dac))
- **api:** resolve contract test failures for Stripe endpoints ([6faea3a](https://github.com/PhoenixSolutionsGroup/omnibase/commit/6faea3af2116fb86ce6f4e54bc9293e65008bfb3))
- **api:** return empty array instead of null for tenant users ([091058f](https://github.com/PhoenixSolutionsGroup/omnibase/commit/091058f5f5ee8dc9a9a96ffd383bc54cd8227918))
- **api:** treat Keto 400 as 404 for relationship deletion ([79df0c9](https://github.com/PhoenixSolutionsGroup/omnibase/commit/79df0c99012ca8d9868550dce4c4374ad312bf26))
- **ci:** also show logs on workflow cancellation ([19a56b5](https://github.com/PhoenixSolutionsGroup/omnibase/commit/19a56b505e409f7e299df6efa9cdbe648113feb0))
- **ci:** call scripts directly in release-api-prepare ([da13938](https://github.com/PhoenixSolutionsGroup/omnibase/commit/da13938eb460eeeff6aa164ee1a5796d98a3d7e2))
- **ci:** improve Auth readiness checks and add failure logging ([2b35ae8](https://github.com/PhoenixSolutionsGroup/omnibase/commit/2b35ae8ffd52c80a7af67c78d39d31bfbd692ba8))
- **ci:** improve caching in release workflow ([c48ce58](https://github.com/PhoenixSolutionsGroup/omnibase/commit/c48ce58d5bd47c9eb317e392fc748a83c9eaa154))
- **ci:** improve Keto readiness checks to prevent test failures ([965d700](https://github.com/PhoenixSolutionsGroup/omnibase/commit/965d700659255806bb31987c8e77a4273e72471c))
- **ci:** serialize release jobs to prevent race conditions ([ed2e043](https://github.com/PhoenixSolutionsGroup/omnibase/commit/ed2e04324b832c84874d7544ecd6f3845ba4fdf8))
- **ci:** update node version and fix ES module errors in release workflow ([bf97a60](https://github.com/PhoenixSolutionsGroup/omnibase/commit/bf97a60828da514a5b575ab94ca25033abfabc61))
- **ci:** upgrade to Node 24 for npm trusted publishing ([cf5dc10](https://github.com/PhoenixSolutionsGroup/omnibase/commit/cf5dc10128c887b0e439888aa5ad4ec46c754393))
- **ci:** use jq instead of npm for SDK version update ([20dde0e](https://github.com/PhoenixSolutionsGroup/omnibase/commit/20dde0e7894893c492ce141156e01f03456b14f6))
- **cli:** add default values for required Kratos environment variables ([40e99aa](https://github.com/PhoenixSolutionsGroup/omnibase/commit/40e99aae14111d3733bdf34b6a6a5da4e6635417))
- **cli:** add missing adm-zip dependency ([145df41](https://github.com/PhoenixSolutionsGroup/omnibase/commit/145df41ded35c64a80b3da57face700efaba270c))
- **payments:** return proper HTTP status codes for Stripe errors ([3f46cad](https://github.com/PhoenixSolutionsGroup/omnibase/commit/3f46cad9fd61120ee9d376b131e398911f93370c))
- **release:** add repository field for npm provenance ([d042f55](https://github.com/PhoenixSolutionsGroup/omnibase/commit/d042f55a39e996e6dbc172ffe102de200b81db0d))
- **release:** remove --provenance flag and use npm token auth ([5309948](https://github.com/PhoenixSolutionsGroup/omnibase/commit/53099480197916568874da3a982b55ce0c752a45))
- **release:** use bun publish to resolve workspace dependencies ([4885ee1](https://github.com/PhoenixSolutionsGroup/omnibase/commit/4885ee132f9f8735feba5e2d0c55cd8e9773631a))
- **release:** use npm publish with OIDC provenance for trusted publishing ([f837221](https://github.com/PhoenixSolutionsGroup/omnibase/commit/f8372211e9d77ee1d7f2059cf1fbe76733b76104))
- **tests:** increase schemathesis workers and rate limit ([1d0f0b6](https://github.com/PhoenixSolutionsGroup/omnibase/commit/1d0f0b6ce6be46f4b4232af809e69393302d3dfb))

### Features

- **api:** add config lookup endpoints for price/product/meter ([b11b30e](https://github.com/PhoenixSolutionsGroup/omnibase/commit/b11b30e33a5da23a7e45c5cefa4749685daa41db))
- **api:** add get single tenant subscription endpoint ([2ce8193](https://github.com/PhoenixSolutionsGroup/omnibase/commit/2ce8193f660a9bd7c6fdbebb9ce0461fc17be024))
- **api:** add invoice line item with price ID endpoint ([abfea49](https://github.com/PhoenixSolutionsGroup/omnibase/commit/abfea49e4fbacb5b13a2fa5e3d6919ae4b890208))
- **cli:** add environment variable expansion for webhook URLs ([c62dedd](https://github.com/PhoenixSolutionsGroup/omnibase/commit/c62dedd58f0bb99bd3dbd8b290a485b8dc19186f))
- **dashboard:** add subscription pricing configuration ([260feb3](https://github.com/PhoenixSolutionsGroup/omnibase/commit/260feb3832bb172435690b736b9ebf135604817c))
- **dashboard:** rewrite provisioning form for new deployment options API ([839d225](https://github.com/PhoenixSolutionsGroup/omnibase/commit/839d225cfe7d3f426a6dec79786dc2036fa53486))
- **payments:** consolidate provider pricing configs and add deployment tracking ([d2b45c4](https://github.com/PhoenixSolutionsGroup/omnibase/commit/d2b45c461189d14d109040ff3391b8e129193e14))
- **permissions:** add tenant owner role management permissions ([46fa406](https://github.com/PhoenixSolutionsGroup/omnibase/commit/46fa40642988a1329029d6890ab534f24b98a852))
- **stripe:** support multiple webhooks with pull and cleanup ([f8dea9d](https://github.com/PhoenixSolutionsGroup/omnibase/commit/f8dea9d31909be9541203a873a0aa9a92f737b99))

# Change Log

All notable changes to this project will be documented in this file.
See [Conventional Commits](https://conventionalcommits.org) for commit guidelines.

## [0.6.5](https://github.com/PhoenixSolutionsGroup/omnibase/compare/@omnibase/nextjs@0.6.4...@omnibase/nextjs@0.6.5) (2026-01-02)

### Bug Fixes

- remove api_url from FlowRouterProps interface ([af58e1f](https://github.com/PhoenixSolutionsGroup/omnibase/commit/af58e1f6c004db0e7e3550360472b8ccd21dba0c))

## [0.6.4](https://github.com/PhoenixSolutionsGroup/omnibase/compare/@omnibase/nextjs@0.6.3...@omnibase/nextjs@0.6.4) (2026-01-02)

### Bug Fixes

- env var issues ([bdfe006](https://github.com/PhoenixSolutionsGroup/omnibase/commit/bdfe006ab5823f1b5595301dea2c049c55c51553))

## [0.6.3](https://github.com/PhoenixSolutionsGroup/omnibase/compare/@omnibase/nextjs@0.6.2...@omnibase/nextjs@0.6.3) (2026-01-02)

**Note:** Version bump only for package @omnibase/nextjs

## [0.6.2](https://github.com/PhoenixSolutionsGroup/omnibase/compare/@omnibase/nextjs@0.6.0...@omnibase/nextjs@0.6.2) (2026-01-01)

### Bug Fixes

- workspace dep ([873ec22](https://github.com/PhoenixSolutionsGroup/omnibase/commit/873ec22664a213e0853fc3b80482c3f1c7a64012))

# [0.6.0](https://github.com/PhoenixSolutionsGroup/omnibase/compare/@omnibase/nextjs@0.5.0...@omnibase/nextjs@0.6.0) (2026-01-01)

### Code Refactoring

- **nextjs:** derive auth URL from api_url and remove server action exports ([cd4b975](https://github.com/PhoenixSolutionsGroup/omnibase/commit/cd4b97570d861ea2cfa4a4c60118a0d30ba1f212))

### BREAKING CHANGES

- **nextjs:** The /auth/permissions and /auth/tenants exports have been removed. Auth flow functions (getLoginFlow, getRegistrationFlow, etc.) now require an api_url parameter. Migration: pass process.env.NEXT_PUBLIC_OMNIBASE_API_URL as api_url to all auth flow functions.

# @omnibase/nextjs

## 0.5.2

### Patch Changes

- Updated auth url to get derived from api_url

## 0.5.0

### Minor Changes

- 2971db8: Added API's to update user roles in tenant
- 065f048: Added Protected Route utility function to enforce auth sessions

### Patch Changes

- daf020a: Fixed edge case where middleware would fail for new users before creating a tenant
- Updated dependencies [2971db8]
  - @omnibase/core-js@0.6.0
