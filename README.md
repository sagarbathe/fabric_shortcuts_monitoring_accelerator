# Fabric Shortcuts Monitoring Accelerator

**Find avoidable data copies and redundant OneLake shortcuts.** Shortcuts let teams
reuse data without copying it, but a downstream job can still read a shortcut and
persist most of its columns into a new table. This accelerator collects evidence
for review; it is a detective control, not a way to block reads or prove misuse.

## What is available

| Implemented in this repository | Planned or not covered |
|---|---|
| Shortcut inventory, additions/removals, same-workspace duplicate checks | Dataflow Gen2 detection |
| Spark/OpenLineage and Warehouse CTAS/INSERT-SELECT copy detection | Copy Job and pipeline Copy Activity detection |
| Parallel discovery/scans and persisted Monitoring KQL connection cache | Multi-hop lineage and general SQL parsing |
| Direct Lake semantic model, five-page Power BI report, Data Agent definitions | Automatic Activator alerts and fully real-time detection orchestration |
| Actual read-only Fabric App source, theme, hover help and 18-question FAQ | Source-only build does not provide sign-in or live data |

The report includes **Executive Summary, Copy Events, User Analysis, Duplicate
Shortcuts, and Inventory & Churn**. Older four-page presentation material is not
the current report specification. The app has its own Overview, Copy evidence,
Inventory, Duplicates and FAQ views; it is not an embedded copy of that report.

## Architecture at a glance

Inventory and both detectors write to `LH_ShortcutMonitoring`. The orchestrator
runs inventory first, then the two copy detectors in parallel. Spark telemetry
travels through OpenLineage, Kafka/Eventstream, Eventhouse raw capture, Lakehouse
staging and populated COMPLETE events. Warehouse detection reads Query Insights.

The Fabric App queries **`SM_ShortcutMonitoring` through a delegated, read-only
semantic-model connector**. That Direct Lake model reads the monitoring
Lakehouse; the app does not query SQL tables directly. The Power BI report and
Data Agent use the same model. See the [architecture overview](docs/guides/architecture.md).

## Quick start

1. **Understand the rules first.** A copy is flagged when `is_select_star` is true
   **or** `retention_pct > threshold_pct_at_detection` (default 80, strictly greater).
   Derived output columns do not dilute the source-column denominator. Duplicate
   High means the same source in the same hosting item; Medium means different
   items in the same workspace. Cross-workspace source reuse is not a duplicate.
2. **Prepare a development Fabric workspace.** You need running capacity, rights
   to deploy the selected items, a monitoring service principal with access to
   monitored workspaces, and engine-specific permissions. Review
   [configuration and prerequisites](docs/guides/configuration.md); never commit
   credentials or local deployment state.
3. **Deploy intentionally.** Copy the sanitized deployment example and follow the
   [deployment guide](docs/guides/deployment.md). Review its model-recreation warning
   before updating an existing workspace. Keep scheduling disabled until validated.
4. **Build the app locally.** From `app`, use a supported Node version, then
   `npm ci`, `npm test` and `npm run build`. No Fabric account or local Rayfin
   deployment is needed for these source checks. For authenticated runtime setup,
   follow the [app guide](docs/guides/app.md).
5. **Validate evidence and freshness.** Use the [testing and troubleshooting guide](docs/guides/testing-and-troubleshooting.md).
   Refreshing the app reruns queries; it does not rerun detectors or inventory.

## Documentation map

| Need | Read |
|---|---|
| Components and data flow | [Architecture overview](docs/guides/architecture.md) |
| Permissions, thresholds, workspaces, concurrency, cadence | [Configuration](docs/guides/configuration.md) |
| Exact rules, limitations, table grains, freshness | [Detection and data model](docs/guides/detection-and-data-model.md) |
| Install or update Fabric items safely | [Deployment](docs/guides/deployment.md) |
| Configure, build or update the actual Fabric App | [App development](docs/guides/app.md) |
| Reproduce positive/negative/boundary checks; diagnose gaps | [Testing and troubleshooting](docs/guides/testing-and-troubleshooting.md) |
| Full table/column reference | [Data Dictionary](docs/data-model/Data%20Dictionary.md) |
| Original design, planned engines and scale-out rationale | [Design document](docs/architecture/Shortcut%20Monitoring%20Solution%20-%20Design%20Document.md) |
| Semantic-model AI preparation | [Prep Data for AI](docs/ai/Prep%20Data%20for%20AI%20-%20SM_ShortcutMonitoring.md) |
| Preserved detailed setup/implementation history | [Implementation notes](docs/reference/implementation-notes.md) |

## Repository layout

`app/` contains the real React/TypeScript Fabric-core app and lockfile, not a mock
replacement. `fabric/` contains item definitions grouped by type; `deploy/`
contains the config-driven deployer; `config/` contains the runtime configuration
example; `scripts/` contains analytics generators and the item deploy helper.
`docs/guides/` is the user-facing path; design and reference documents retain the
technical depth and historical decisions.
