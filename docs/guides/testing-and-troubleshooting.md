# Testing and troubleshooting

[Home](../../README.md) | [Rules](detection-and-data-model.md) | [App checks](app.md)

## What is and is not established

Previously reported December 9 Spark checks observed a 32/32 retained case flagged
and a 1/32 (3.1%) retained case not flagged. Those are two cases, not exhaustive
coverage or a scale test. The Warehouse live pair was **not executed** because
the SQL MCP returned `-32601 requested resource not found`; that error is not
proof of a permissions problem. This source/documentation integration does not
rerun Fabric jobs, insert telemetry, change schedules or claim live acceptance.

## Reproducible detector acceptance plan

Run only in an authorized test workspace with a known inventory shortcut and a
writable disposable destination. Record source schema, explicit source fields,
engine run/statement ID, start time, detector time, stored threshold, retained
count and resulting flag. Do not manufacture evidence by inserting rows into
monitoring tables.

The derived-column ratios below are Spark/source-lineage expectations. Warehouse
uses parsed output count, so test exact ratios there with simple source-only
projections first; separately record its known derived-expression approximation.

| Case (threshold 80) | Expected outcome |
|---|---|
| Plain SELECT * / identity save of all 20 fields | Flagged |
| 17 of 20 source fields, plus derived fields | 85.0%, flagged; derived fields do not dilute the ratio |
| 1 of 20 source fields, plus derived fields | 5.0%, not flagged |
| Exactly 16 of 20, no SELECT-star equivalent | 80.0%, not flagged |
| 81 of 100, no SELECT-star equivalent | 81.0%, flagged |
| A fractional ratio rounding to 80.0, no SELECT-star equivalent | Not flagged under the stored one-decimal comparison |
| Same source twice in the same hosting item | High duplicate group |
| Same source across distinct items in the same workspace | Medium duplicate group, subject to two-pass grouping |
| Same source reused only across different workspaces | No duplicate group from that reuse |

For example, 1 source field plus 19 derived projections from a 20-field source
should be 5% under the source-lineage interpretation, but Warehouse currently
estimates `min(20, 20) / 20 = 100%` and flags it. This is an approximation
limitation, not a new successful negative test or a diluted denominator.

Use [`NB_OpenLineage_Validate`](../../fabric/notebooks/NB_OpenLineage_Validate.Notebook/notebook-content.py)
as a Spark starting point: configure its source/output paths, attach the local
listener environment and run actual DataFrame writes. Add explicit projections
and derived columns for the non-star cases. Check raw capture and populated
COMPLETE lineage, then run the detector after inventory.

For Warehouse, issue a real supported CTAS or INSERT-SELECT in the monitored
Warehouse, replacing the schema/table/field placeholders:

```sql
CREATE TABLE dbo.validation_all_columns
AS SELECT * FROM dbo.your_shortcut;

CREATE TABLE dbo.validation_projection
AS SELECT source_col_1, source_col_2 FROM dbo.your_shortcut;
```

Choose the projection to match the desired ratio for the actual source width;
two fields is not inherently a negative case. Avoid complex expressions when
checking the basic parser contract. Confirm the statements appear in Query
Insights and the next detector run. Review FactCopyEvent/model results rather
than just the UI's latest query time. Remove only your named disposable output
tables when the test owner approves cleanup.

Test replay/incremental behavior by recording row IDs before/after another run;
do not reset watermarks casually. Include missing facets, multi-input Spark jobs,
unsupported SQL and repeated identity projections as documented limitations,
not promised detections.

## Source checks

From `app`, `npm test` runs the included Vitest suite and `npm run build`
type-checks/bundles. Focused integration checks:

```powershell
npm test -- src/App.spec.tsx src/components/description-tooltip.spec.tsx src/services/rayfin-auth.service.spec.ts src/lib/app-settings.spec.ts scripts/app-settings.spec.mjs
```

These mock data/auth boundaries; they do not prove delegated access or rendered
live metric correctness. Retained visual/query helper scripts can make external
calls when explicitly configured: they are not required for offline build checks.
Do not substitute a scaffold preview for authenticated acceptance evidence.

**Known local suite gap:** integration checks passed, but the full imported suite
had one failure in the unchanged `src/main.spec.tsx` late-localization case
(`Kopiera` expected, `Copy` received); it also failed in isolation. Its test,
runtime entry point and dependency lockfile match the incoming export. This was
not hidden/skipped or repaired by changing unrelated runtime behavior.
The same case was also rerun against the unchanged extracted export using those
locked dependencies and failed identically. It checks that an already-rendered
Copy button updates after translations arrive, without restarting auth or losing
typed input; the observed failure is the button remaining in English. This does
not demonstrate a monitoring-rule or sign-in failure, and live-browser impact
has not been verified.
The host used Node 27 alpha (outside the locked Rayfin CLI's supported range);
no claim is made that the failure is caused by Node or that Node 24 resolves it.
Lint has no errors and retains a pre-existing fast-refresh warning in `main.tsx`.

## Diagnose the right layer

| Symptom | Check |
|---|---|
| App fails before sign-in or reports missing environment | Local app settings, generated Rayfin environment, target app backend and supported Node version |
| Configured build rejects model mismatch | `monitoring` connector item ID must equal `semanticModelId`, not app backend ID |
| Sign-in returns to the wrong tenant | Owning `tenantId`, generated portal URL, approved return origin; rebuild after changes |
| Auth works but queries fail | User's semantic-model permissions, delegated connector target/alias, expected tables/measures and model framing |
| Query just ran but inventory/duplicates look old | Latest inventory run and `detected_ts`; UI refresh does not run inventory |
| No new Spark copy evidence | Workload's listener attachment, active Eventstream, central Eventhouse raw events, raw staging, populated COMPLETE facets, shortcut match and each stage's watermark |
| No Warehouse evidence | Query Insights visibility, supported statement shape, inventory/source name/schema match, column metadata and watermark |
| Object IDs or blank usernames | Workspace Monitoring job logs and Graph resolution; not evidence of anonymous access |
| HTTP 429 or growing detector runtime | Thread-pool setting, concurrent workload, service throttling and run errors; raise concurrency gradually, not blindly |
| Blank report after successful upload | Shared theme/resource package, dataset binding and Direct Lake framing |
| MCP `-32601 requested resource not found` | Tool/endpoint availability and routing; diagnose before changing permissions |

Run summaries under Lakehouse `Files/reports` and notebook output help distinguish
quiet activity from a failed detector. Lost telemetry while ingestion is inactive
is not guaranteed to backfill after reactivation; check retained upstream events
and watermarks before considering a controlled replay.
