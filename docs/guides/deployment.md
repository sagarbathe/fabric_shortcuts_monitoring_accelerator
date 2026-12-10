# Deploying and updating Fabric items

[Home](../../README.md) | [Prerequisites](configuration.md) | [App deployment](app.md)

**Running a deployment changes Fabric resources.** These instructions do not
perform a deployment. Start in an approved development workspace and review
the target IDs, optional items, initial-run switch and schedule before execution.
Use PowerShell with Azure CLI available and the appropriate Fabric access.

## Fresh installation

1. Copy `deploy\deploy.config.example.json` to `deploy\deploy.config.json`.
   Set the target workspace (or explicit create/capacity choice), monitored
   workspaces and monitoring service principal IDs. Leave secrets out of it.
   The deployer prompts for `clientSecret` and uploads runtime config.
2. Keep `pipeline.scheduleEnabled` false. Decide whether
   `runInitialPipelineJob` should seed tables; analytics need the notebook-created
   tables before Direct Lake framing can succeed. The optional validation
   notebook is disabled in the current example unless explicitly selected.
3. Review a local preview first, then authenticate and deploy only when approved:

   ```powershell
   .\deploy\Deploy-ShortcutMonitoring.ps1 -ConfigPath .\deploy\deploy.config.json -WhatIf
   az login
   .\deploy\Deploy-ShortcutMonitoring.ps1 -ConfigPath .\deploy\deploy.config.json
   ```

4. The 12 numbered steps create/resolve workspace and folders, Lakehouse,
   runtime config, Eventstream/Eventhouse, monitored-workspace environments,
   notebooks, pipeline, initial run, semantic model, report and Data Agent.
   Each step has its own verification. Resolved IDs live in the ignored
   `deploy\.deploy-state.<workspaceId>.json`; protect and retain this file for
   intended retries. A successful create call is not a successful end-to-end test.
5. Attach the local listener environment to actual emitting Spark notebooks.
   Verify raw ingestion, detector evidence and model queries before enabling
   the schedule. The example cron is every six hours, not a promised SLA.

`fabric/` holds item templates; `deploy/parameters.json` maps their original
literals to resolved target values. Eventhouse/raw-table creation is implemented
in the deployment library, not a git-tracked `fabric/eventhouses/` template.
Never paste credentials into item definitions or add unparameterized target IDs.

## Existing workspace: read this before rerunning

The script is **not uniformly an in-place update**. In particular,
`Step10-SemanticModel` deletes an existing model of the expected name and creates
a new one. That changes its ID and can break consumers if subsequent work fails.
This is the deployer's current strategy after a recorded Direct Lake
updateDefinition limitation; it is not a blanket claim that every model change
always requires deletion on every current Fabric API.

Before any authorized update, back up definitions, record bindings/permissions,
choose steps deliberately and plan rollback. If the semantic model changes ID,
rebind the report, Data Agent **and the app's `monitoring` connector plus local
app model settings**, then rebuild/redeploy the frontend as needed. The deployer
does not deploy this app or automatically update its Rayfin connector.

Use the failure's reported `-SkipSteps` guidance only when prerequisite state
and outputs still exist; skipping a step does not recreate its outputs.
`deploySemanticModel`, `deployReport`, `deployDataAgent` and initial-run flags
must match the intended update. Do not copy a sample skip list blindly.

The low-level [item helper](../../scripts/deploy_item.ps1) supports an existing
item ID but has legacy machine/workspace defaults. If using it, explicitly pass
`-SourceDir`, `-WorkspaceId`, `-DisplayName` and the intended `-ExistingItemId`;
review its API response and operation result. Never run it against implicit
defaults. Inspect analytics generators for target bindings before regeneration.

## Git, CI/CD and manual alternatives

Fabric Git integration needs matching repository/workspace folder structure;
it does not configure runtime credentials, listener attachment or safe rebinding
automatically. Fabric CI/CD libraries and deployment pipelines are alternatives
for an organization-managed release process, not extra commands to run after
the quick-install script.

The [preserved detailed deployment notes](../reference/implementation-notes.md#deployment)
retain original Git/REST/CI/CD options, listener configuration, analytics
generation and theme-package requirements. Shared report themes need both the
theme JSON and resource package declaration; omitting either can yield a blank
report even if upload succeeds.
