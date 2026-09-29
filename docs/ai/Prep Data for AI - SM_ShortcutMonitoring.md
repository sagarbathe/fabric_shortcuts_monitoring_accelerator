# Prep Data for AI — `SM_ShortcutMonitoring` semantic model

This document is the output of the **repo-side audit** (Phase 1) for Power BI's **Prep data for AI**
(preview) feature, plus **ready-to-paste content** for the **manual UI steps** (Phase 2) that only
Power BI Desktop/Service can perform. See "Why this is a two-phase process" at the bottom.

## Phase 1 — audit findings

Reviewed every table, column, and measure in `fabric/semanticmodels/SM_ShortcutMonitoring.SemanticModel/model.bim`
(4 tables, 3 relationships, ~30 measures) against the model-quality bar Copilot/Q&A grounding needs:

| Check | Result |
|---|---|
| Every table has a business-meaning `description` | ✅ Already present on all 4 tables (`DimShortcut`, `FactShortcutInventoryDiff`, `FactDuplicateShortcutGroup`, `FactCopyEvent`) |
| Every column has a `description` | ✅ Already present on all columns, including per-engine semantics (e.g. `username`, `hosting_item_name`) |
| Technical/join-only/raw columns hidden (`isHidden: true`) | ✅ Surrogate keys, GUIDs, and the raw `source_external_details_json` blob are all hidden |
| Measures are explicit DAX (not implicit aggregations) | ✅ All ~30 measures are named, described DAX expressions |
| Ambiguous business terms clarified in-line | ✅ e.g. `is_shortcut_read_and_saved_as_is` description explicitly states it's "the flag this whole solution exists to raise"; `matched_shortcut_database` description clarifies it's an item name, not a literal database |
| Relationships correctly modeled (one-directional, on surrogate keys) | ✅ 3 relationships, all `oneDirection`, all on `shortcut_sk` |
| Classic Q&A synonyms / linguistic metadata | ❌ None defined yet (see Phase 2 below — synonym authoring is UI-only) |

**Conclusion: no `model.bim` edits were needed.** This model was already built to a documentation
standard well above what most Copilot-grounding guidance asks for — every field explains not just
*what* it is but *why* it exists and *how* to use it (e.g. "use the 'Detected At' measure for a
proper datetime" hints). I did not make any changes to avoid unnecessary churn on a model with no
actual gaps.

## Phase 2 — manual steps (Power BI Desktop or Service)

Prep data for AI can only be authored interactively (Desktop or Service), and saves to a sidecar
LSDL file, not to `model.bim`/TMDL — there is no API/Git-scriptable path for the three items below
(confirmed: no Fabric or Power BI MCP tool in this environment exposes this). Use the drafted
content below as-is.

### 1. AI instructions (paste into the "AI instructions" box)

> This model tracks OneLake shortcuts across monitored Fabric workspaces and detects when someone
> reads data through a shortcut and saves it as a full/near-full copy elsewhere ("shortcut read and
> saved as-is") — the core governance risk this solution exists to catch. Key vocabulary:
> - A **shortcut** is a OneLake pointer to data that lives elsewhere (internal OneLake item or an
>   external source like ADLS/S3/GCS/Dataverse) — see `DimShortcut`.
> - A **duplicate shortcut** is two or more shortcuts pointing at the exact same source
>   path/item — see `FactDuplicateShortcutGroup`. High severity = duplicates in the same hosting
>   item; Medium = same workspace, different item.
> - A **copy event** is a detected read-from-shortcut write (via the Warehouse engine using
>   Query Insights, or the SparkKafka engine using OpenLineage column lineage) — see
>   `FactCopyEvent`. The `engine` column distinguishes which one detected it.
> - **"Flagged" / "read and saved as-is"** means `is_shortcut_read_and_saved_as_is = TRUE`: either
>   a `SELECT *`-equivalent copy, or column retention above the configured threshold
>   (`threshold_pct_at_detection`). This is the single most important flag in this model.
> - **Retention %** (`retention_pct`) is the percentage of source columns preserved in the
>   destination write — higher retention on a shortcut read is the risk signal.
> - When asked "who copied X" or about users, use `username` on `FactCopyEvent` and the
>   `Distinct Users` / `Copy Events - Unknown User` measures.
> - When asked about shortcuts that no longer exist, use the `Source Shortcut Exists Now` /
>   `Source Removed At` measures rather than assuming every `FactCopyEvent` row still has a live
>   source shortcut.
> - Prefer the named DAX measures (e.g. `Flagged Copy Events`, `Flagged %`, `High Severity Groups`)
>   over ad hoc `COUNTROWS`/`SUM` on raw columns — they encode this solution's exact business rules.

### 2. AI data schema (include/exclude guidance)

Include (all already unhidden, business-facing):
- `DimShortcut`: `shortcut_name`, `hosting_workspace_name`, `hosting_item_name`, `hosting_item_type`, `shortcut_path`, `target_type`, `source_workspace_name`, `source_item_name`, `source_path`, `source_external_location`, `source_external_subpath`, `is_internal_onelake`, `snapshot_ts`
- `FactShortcutInventoryDiff`: `change_type`, `shortcut_name`, `hosting_workspace_name`, `hosting_item_name`, `target_type`, `snapshot_ts`, and the 3 measures
- `FactDuplicateShortcutGroup`: `duplicate_group_id`, `shortcut_name`, `hosting_workspace_name`, `hosting_item_name`, `source_workspace_name`, `source_item_name`, `source_path`, `severity`, `explanation`, and its 5 measures
- `FactCopyEvent`: `hosting_workspace_name`, `hosting_item_name`, `engine`, `matched_shortcut_name`, `matched_shortcut_database`, `dest_table`, `retention_pct`, `is_select_star`, `is_shortcut_read_and_saved_as_is`, `threshold_pct_at_detection`, `username`, and all its measures

Exclude (already hidden, but double-check they're excluded from the AI schema too — they're
GUIDs/raw JSON/raw-string-typed-duplicates-of-a-measure with no standalone business meaning):
`shortcut_sk`, `shortcut_key`, all `*_workspace_id`/`*_item_id`/`*_connection_id` GUID columns,
`source_external_details_json`, `event_id`, `group_member_count` (raw string — use the `Group
Member Count` measure), `detected_ts`/`copy_event_starttime`/`copy_event_detected_time` (raw
strings — use the corresponding `*At` measures).

### 3. Verified answers (map to existing report pages/visuals)

Report pages available to attach verified answers to: **Executive Summary**, **Inventory & Churn**,
**Duplicate Shortcuts**, **Copy Events**, **User Analysis**. Suggested trigger phrases per page —
open each page, select the most relevant visual, then **Set up a verified answer** with these
phrases:

| Page | Visual (pick the closest match) | Suggested trigger phrases |
|---|---|---|
| Executive Summary | headline KPI card(s) | "how many copy events are flagged", "what's our shortcut copy risk", "give me the summary" |
| Inventory & Churn | shortcut count / new-removed trend | "how many shortcuts do we have", "how many shortcuts were added this week", "shortcut churn" |
| Duplicate Shortcuts | duplicate groups table/card | "how many duplicate shortcuts", "show high severity duplicates", "which shortcuts are duplicated" |
| Copy Events | flagged copy events table | "which copy events are flagged", "show shortcut read and saved as-is events", "average retention percent" |
| User Analysis | user breakdown visual | "who copied the most shortcuts", "which users have unresolved identities", "distinct users copying data" |

### 4. Synonyms (optional, add via the same dialog if a synonyms field is offered)

| Term in model | Suggested synonyms |
|---|---|
| shortcut | link, pointer, shortcut link |
| copy event | copy, data copy, extract |
| is_shortcut_read_and_saved_as_is | flagged, risky copy, full copy, exfiltration |
| retention_pct | retention percentage, column retention |
| duplicate group | dupe group, redundant shortcuts |
| username | user, identity, copier |

### 5. After applying

1. Confirm Power BI Q&A is enabled on the semantic model (Settings → Q&A setup).
2. Apply the above via **Prep data for AI** in Desktop or Service, test in the Copilot report pane
   (use **Download diagnostics** / HCAAT if answers look wrong), then mark the model **Approved for
   Copilot**.
3. This model is **Direct Lake** — after deploying/updating, you must manually refresh it in the
   Power BI service (at most once/day) for LSDL/tooling changes to sync; publishing alone isn't
   enough.

## Why this is a two-phase process

Per Microsoft's own docs (Sept 2026), **AI instructions and AI data schemas save to the LSDL**
(Linguistic Schema Definition Language), authored only through the **Prep data for AI** dialog in
Power BI Desktop or the Service — there is no documented public API, and no Fabric/Power BI MCP
tool in this environment exposes it either. `model.bim`/TMDL edits (Phase 1, already done) improve
grounding quality on their own, but the new preview tooling itself must be applied by hand.
