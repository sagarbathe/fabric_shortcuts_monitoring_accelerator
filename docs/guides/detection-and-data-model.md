# Detection and data model

[Home](../../README.md) | [Dictionary](../data-model/Data%20Dictionary.md) | [Tests](testing-and-troubleshooting.md)

## Copy evidence, not an automatic policy verdict

Both current notebooks calculate:

```text
retention_pct = round(retained_source_columns / source_column_count * 100, 1)
saved_as_is   = is_select_star OR retention_pct > configured_threshold
```

Default threshold: **80**, not `>= 80`. At a stored retention of exactly 80.0,
an event without the SELECT-star equivalent is not flagged. Comparison uses the
one-decimal stored result; a mathematical fraction just above 80 can round to
80.0. SELECT-star remains an independent condition.

The intended ratio measures preservation of the source, not output width.
For 20 source columns, retaining 17 and adding 10 derived columns is 85%,
not 17/27. Retaining one plus many derived columns remains 5%.
Those are source-lineage interpretations; the Warehouse approximation below can
inflate the numerator by counting derived projections as retained.
`is_shortcut_read_and_saved_as_is` indicates **copy risk**; do not relabel every
true row as severity High or apply duplicate severity to copy events.

## Implemented engine differences

**Warehouse:** the notebook scans incremental
`queryinsights.exec_requests_history` for CTAS and INSERT INTO ... SELECT.
It regex-parses statements and matches FROM/JOIN table references against
inventory, including qualified names. INFORMATION_SCHEMA source column count
provides the denominator. For an explicit projection, the parsed destination-list
length is capped at source width and used as retained count; source field names
are **not intersected or traced**. SELECT * has an explicit path. This is an
**output-count approximation**, not a general SQL parser or proof that an
expression kept a column's meaning. Derived projections can inflate retention;
they never enlarge the source denominator. Complex expressions,
aliases, nested commas, staged files, COPY INTO and split operations can be missed
or misinterpreted. Inspect the original query before acting.

**SparkKafka:** the current route is OpenLineage listener -> Kafka/Eventstream ->
Eventhouse `ol_raw_events` -> `ol_raw_kafka_staging` ->
populated COMPLETE rows in `ol_lineage_events_v3` -> detector. It requires schema
and column-lineage facets and matches one known shortcut input. The code counts
output lineage entries whose nonempty inputFields all contain an `IDENTITY`
transformation subtype (the native DIRECT/IDENTITY lineage convention). It
does not validate arbitrary transformations merely because names match.
The explicit all-columns equivalent also requires retained count and destination
width both equal input width; all source columns plus derived columns ordinarily
qualify through retention instead. This is single-hop, single-input detection,
not transitive tracing or general multi-input join attribution.

**Implementation caveat:** Spark currently counts qualifying output lineage
entries, not a set of unique source fields, and does not cap that count in the
calculation. Repeated identity projections can inflate it. Warehouse caps its
matched count at source width. Do not treat either heuristic as byte-level proof.
No notebook logic is changed by this documentation integration.

Warehouse identity comes from `login_name`. Spark extracts a job instance ID,
queries that workspace's Monitoring KQL logs for the executing principal, then
attempts Graph resolution. Unresolved identity is not proof of anonymous access.

## Duplicate rules

The source key is the underlying source workspace/item/path, not the shortcut's
local name. **High:** redundant pointers to that source in the same hosting item.
**Medium:** pointers in different hosting items in the same workspace (subject to
the inventory notebook's two-pass grouping). **Different workspaces:** intended
reuse, not duplicates under this rule. Different security boundaries may explain
a group; review before deleting anything.

## Grains and freshness

| Data | Meaning |
|---|---|
| `DimShortcut` | Current inventory snapshot, not an append-only event log |
| `FactShortcutInventoryDiff` | Observed additions/removals between inventory snapshots |
| `FactDuplicateShortcutGroup` | One member row per shortcut in a duplicate group; count distinct `duplicate_group_id` for groups, not rows |
| `FactCopyEvent` | Copy evidence per engine job/statement, matched shortcut and destination; retained even if not flagged |
| `vw_FactCopyEvent_SourceStatus` | Reconciles historical evidence with current inventory/removal history |
| Watermark/cache tables | Internal incremental-processing state and connection discovery cache, not business facts |

The app reads the Direct Lake model, not these SQL tables directly. Event time,
copy detection time, inventory/duplicate snapshot time, and app query time are
different clocks. A recent UI refresh cannot make an old inventory current.
The latest copy detection timestamp is not a universal pipeline-health signal,
especially in a quiet workspace. Compare watermarks, run summaries and inventory
timestamps before concluding there is a telemetry gap.

The [full dictionary](../data-model/Data%20Dictionary.md) supplies columns and
relationships. Historical target-state sections of the
[design](../architecture/Shortcut%20Monitoring%20Solution%20-%20Design%20Document.md)
also describe unbuilt tables/engines; current notebooks take precedence.
