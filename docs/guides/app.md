# Fabric App source, local checks and updates

[Home](../../README.md) | [Configuration](configuration.md) | [Troubleshooting](testing-and-troubleshooting.md)

## What this source is

[`app/`](../../app) contains the actual exported React 19/TypeScript/Vite
Fabric-core app: light/dark theme, accessible hover help, cross-filtering,
copy evidence, inventory, duplicates, and an 18-question FAQ in five sections.
It preserves the original manifests/lockfile, generated connector schema,
tests, tooling, license and source-owned assets. It is not a replacement demo.

The exported package ranges permit Rayfin 2.0/2.1; the committed lockfile is
authoritative for exact versions. No generated `dist`, `node_modules`, auth
cache, local deployment state, real settings or live query reports are source.
[`SOURCE_HANDOFF.md`](../../app/SOURCE_HANDOFF.md) and
[`SOURCE_INVENTORY.json`](../../app/SOURCE_INVENTORY.json) record the incoming
sanitized export, not post-integration file hashes.

The app only queries `SM_ShortcutMonitoring` through the delegated `monitoring`
connector. The model uses Direct Lake over `LH_ShortcutMonitoring`. It cannot
deploy notebooks, repair ingestion or refresh inventory from the UI.
The separate Power BI report has five pages including User Analysis; this app
does not gain a User Analysis tab merely because that report has one.

## Source-only checks (no Fabric sign-in required)

Use **Node 24 LTS**, supported by the locked CLI and Vite. An unsupported Node
version can warn or fail in native tooling even if TypeScript compiles.

```powershell
Set-Location app
npm ci
npm test
npm run build
```

`npm run build` type-checks and bundles without fetching Rayfin environment.
`npm run build:fabric` retains the equivalent hosting-build entry point.
Neither build proves authentication or live data connectivity. An unconfigured
bundle deliberately has no usable deployment identity and is **not runnable as
an authenticated app**.

`npm run env:fabric` explicitly invokes the old `rayfin env --framework vite`
step when configured local Rayfin state exists. It is no longer an automatic
predev/prebuild hook. Review generated `.env.local` locally; never commit it.

## Configure a target runtime

1. From `app`, copy `app-settings.example.json` to `app-settings.local.json`.
   Supply the owning `tenantId`, model `workspaceId` and `semanticModelId`.
   `reportId` is optional; blank hides the footer report link.
2. Copy `rayfin\rayfin.example.yml` to `rayfin\rayfin.yml`. Set its connector
   workspace/model IDs to exactly the same target and replace the protected host.
   The model ID is **not** the Fabric AppBackend item ID.
3. Preserve protected static assets, enabled Fabric auth, delegated
   `executeQuery` only, and disabled backend data/storage/functions. Restrict
   redirects to approved origins. Do not enable external Entra exchange or
   public assets as a sign-in workaround.
4. Use the installed local Rayfin CLI's `--help` and your approved Fabric App
   setup process to associate/configure the target AppBackend and register the
   existing semantic-model connector as **`monitoring`**. Preserve that alias:
   query factories, generated schema and typed client wiring depend on it.
   No deployment command is implied by a local build.
5. Generate the frontend environment with `npm run env:fabric`. Required generated
   names are `VITE_RAYFIN_API_URL`, `VITE_RAYFIN_PUBLISHABLE_KEY`,
   `VITE_FABRIC_WORKSPACE_ID`, `VITE_FABRIC_ITEM_ID` and
   `VITE_FABRIC_PORTAL_URL`. Here the Fabric workspace/item identify the **app
   backend**, not necessarily the model workspace/item.
6. Run `npm run dev` in the supported Fabric development/embedded context,
   sign in as an authorized test user, and check model queries and cross-filters.
   Local source-only tests do not replace this authenticated acceptance check.

Vite reads local app settings at startup/build time and validates the
`monitoring` connector target against them. It emits frontend monitoring settings
for tenant routing, interaction management and optional report navigation.
Restart/rebuild after changes. Malformed placeholders or mismatched model IDs
fail the configured build rather than silently querying another model.

## Updating the existing app

Review changes locally, run focused tests and build, then use the target owner's
approved Rayfin/Fabric publishing workflow against the **existing** app item.
Do not create a replacement app/backend by accident. Protected host/origin,
auth settings, connector permissions and model bindings are acceptance criteria.
If the semantic model was recreated, update both configurations before building.
Deploying the monitoring pipeline does not publish this frontend.

The 15 FAQ source references remain pinned to their original reviewed commit for
historical provenance. A separate current-documentation link points at the
repository's main README; use the local checkout guides when reviewing uncommitted
changes. No historical line link was silently retargeted to a different revision.
The FAQ no longer asserts a particular deployment's last-observed threshold.

No authenticated screenshot is supplied. The retained scaffold preview asset
is a source asset, not evidence of this app running against current live data.
