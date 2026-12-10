# Configuration and prerequisites

[Home](../../README.md) | [Deployment](deployment.md) | [App settings](app.md)

## Keep the three configurations separate

| Configuration | Purpose | Handling |
|---|---|---|
| [Runtime example](../../config/config.example.json) | Notebook workspace list, rules, engine switches, concurrency and service principal | Real file lives at `LH_ShortcutMonitoring/Files/config/config.json` |
| [Deployment example](../../deploy/deploy.config.example.json) | Target workspace, item choices, initial run and pipeline schedule | Copy to ignored `deploy/deploy.config.json` |
| [App example](../../app/app-settings.example.json) and [Rayfin example](../../app/rayfin/rayfin.example.yml) | Frontend tenant/model/report identity and delegated connector | Copy to ignored local files; no secrets or generated environment in Git |

The deployer prompts for `clientSecret` and uploads it into runtime configuration.
That deployed file currently contains a **plaintext secret**, not a Key Vault
reference. Restrict its access, rotate it deliberately, and review hardening
before production. Never put secrets in frontend settings: bundled values are
visible to app users.

## Access checklist

- Running Fabric capacity and a deployer authorized to create/update selected
  item types. Onboarding other teams' workspaces needs their owners' approval;
  the script does not magically grant that access.
- Monitoring service principal: at least Viewer in each monitored workspace
  for item discovery. Warehouse scanning additionally needs item-level
  **Monitor** for Query Insights and sufficient metadata visibility for source
  columns. Do not equate Monitor with business-data read permission.
- Spark identity enrichment: enable Workspace Monitoring and grant access to
  its Monitoring KQL database. Graph application permission such as
  `User.Read.All`/`Directory.Read.All`, with admin consent, supports friendly
  principal resolution. Missing enrichment can leave an object ID or blank.
- Spark telemetry: publish local `ENV_OpenLineage` with the listener library and
  Kafka transport, attach it to the actual emitting notebooks, and keep the
  Eventstream source/destinations active. The central Eventhouse/raw path needs
  working ingestion and detector read access too.
- App users: authorized Fabric access and semantic-model query permissions in
  the owning tenant. Delegated auth does not grant model access on its own.

## Runtime knobs

`monitoredWorkspaces` is the maintained workspace list.
`detection.columnRetentionThresholdPercent` defaults to 80 and both engines
compare **strictly greater than** it, with a separate SELECT-star/all-source
condition. The threshold is stored on each event; changing configuration does
not automatically rescore historical facts.

`orchestration.enabledEngines` currently supports `warehouse` and `sparkKafka`.
The pipeline invokes both notebooks; disabled engines exit without doing work.
Do not add planned `dataflowGen2` settings expecting a working detector.
`maxParallelWorkers` defaults to 8 and bounds the notebook thread pools. Increase
gradually while observing throttling; it is not a capacity-sizing guarantee.
`excludeWarehouseNamePatterns` skips staging/system warehouses.

**Cadence is a pipeline schedule, not a notebook polling setting.** The current
deployment example leaves scheduling disabled and supplies `0 */6 * * *` in UTC
(every six hours if enabled). Earlier 15-minute references are historical
examples, not the current default or a live deployment observation.

For manual listener configuration, Kafka credential rotation and the detailed
permission rationale, see [preserved prerequisites](../reference/implementation-notes.md#prerequisites)
and [environment setup](../reference/implementation-notes.md#building-the-env_openlineage-environment-spark--kafka-secret).
