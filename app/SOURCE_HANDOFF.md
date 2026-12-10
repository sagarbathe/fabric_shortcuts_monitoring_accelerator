# Original FAQ-complete source handoff (export provenance)

> This note and `SOURCE_INVENTORY.json` describe the incoming archive, not the
> integrated files' current hashes. Integration added portable local settings,
> connector-target validation, an explicit `env:fabric` command instead of
> automatic prebuild/predev, current documentation navigation, and focused tests.
> It removed deployment-specific threshold-observation prose. Follow the
> [current app guide](../docs/guides/app.md), not the historical instructions below.

This is a separately sanitized export of the source used by the existing deployed
read-only app after the FAQ revision. It is not a new deployment or a repository
rewrite. Original app source files were not edited by this export operation.

## Layout

- `src/App.tsx`: overview, copy evidence, inventory, duplicates and FAQ navigation;
  read-only cross-filter interaction wiring and report footer.
- `src/lib/faq-content.ts` and `src/components/monitoring-faq.tsx`: 18 expandable
  answers in five sections, with 15 links pinned to the reviewed repository
  revision. FAQ and threshold caveats reflect actual detector implementations.
- `src/lib/insight-descriptions.ts` and
  `src/components/description-tooltip.tsx`: simplified top KPI descriptions,
  metric/tab hover and keyboard-focus descriptions, strict-threshold copy tooltip.
- `src/global.css`: Fabric teal/green accents, light/dark neutral surfaces,
  severity colors, accessible tooltip/disclosure/link focus styles.
- `src/queries/monitoring`: original DAX queries, metadata, visual factories and
  Vega-Lite specs. `src/hooks`/`src/lib` preserve cache/error/interaction behavior.
- `src/services`, `src/main.tsx`: Fabric brokered auth and localization bootstrap.
- `rayfin/connectors/monitoring/schema.ts`: required generated typed connector
  contract (no deployment identity or credentials); connector alias is `monitoring`.
- `scripts`: original local query/render validation helpers and their specs.
- Root package manifest/lockfile, Vite/TypeScript/Vitest/ESLint configuration and
  original MIT license are retained. Empty `public` had no required assets.
  The existing source-owned preview PNG/component are retained unchanged, even
  though the completed dashboard is the mounted application.

## Deliberate sanitization / integration work

Only four concrete identity substitutions were applied to copied source:
workspace/report IDs in the footer, model ID in `InteractionManager`, and tenant
ID in auth routing plus its matching test. See per-file inventory for exact
changed files and original/export hashes. All other copied bytes are unchanged.

`REPLACE_WITH_*` values are intentionally nonfunctional placeholders, not actual
identities. Replace or parameterize them in the repository integration; this
handoff does not implement a new configuration abstraction. The tenant routing
test must change with the auth service. The model UUID must match the connector
target, not the AppBackend item UUID.

`rayfin/rayfin.example.yml` is a portable sample, NOT the live app config.
Copy it to `rayfin/rayfin.yml` only after local review and replacement.
`app-settings.example.json` documents placeholders and generated environment
variable names; it is not read by the app. No `.env` file is shipped.
Use supported `npx rayfin` connector registration for actual target values,
and keep alias `monitoring` or consistently update query factories/client wiring.

Retain protected assets, enabled Fabric auth, delegated `executeQuery` only,
and disabled data/storage/functions. Configure redirects only for authorized
origins. Do not copy deployment state, auth caches, publishable values, or
environment files from the original machine.

The app expects the existing monitoring model table/measure schema. It does not
provision a model, lakehouse, connectors, authentication or monitoring pipelines.
Footer/report IDs, model identity and owning tenant must be supplied by the
target owner. The FAQ includes a dated December 9 configuration observation,
not a live configuration query; refresh that wording when operationally verified.
Pinned FAQ source links are intentional reproducible provenance, not a moving
main-branch compatibility guarantee.

## Tooling

Use the committed lockfile with `npm ci`; retain the package versions initially.
The project uses React 19, TypeScript, Vite 8, Tailwind 4, Microsoft Fabric visual/
interaction packages and local Rayfin CLI 2.x. Check package `engines` requirements
for an appropriate Node version; do not assume an older system Node works.
Package download requires access to the listed npm dependencies.

The existing scripts `predev`/`prebuild` run `rayfin env --framework vite` and
therefore need configured Rayfin local state. With generated environment available,
use `npm run build`; `npm run build:fabric` skips the prebuild hook but still
requires valid environment for actual runtime. A compile-only build does not
prove authenticated connectivity or authorize a deployment.

Focused existing checks:

```text
npx vitest run src/App.spec.tsx src/components/description-tooltip.spec.tsx
npx vitest run src/services/rayfin-auth.service.spec.ts
npm run build
```

The original FAQ delivery passed six focused UI tests, affected-file lint and
typecheck/build before deployment. This handoff is a packaging/sanitization task;
it does not rerun live monitoring tests or assert a fresh runtime sign-in.
The original generic scaffold tests/helpers are retained as source, not a claim
that every scaffold test has been rerun. Query/render helpers use Rayfin SDK/CLI
interfaces and may need compatibility review when dependency versions change.

No deploy command was run for this export. The source session previously verified
all 95 deployed frontend file hashes against the FAQ build; the local dist still
matches those stored hashes at export time. Dist and deployment identities are
not included. No raw live-test reports, query output, usernames, source
presentation, generated deployment artifacts or secret-bearing files are shipped.
