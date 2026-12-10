# Architecture overview

[Home](../../README.md) | [Detection](detection-and-data-model.md) | [Deployment](deployment.md)

```mermaid
flowchart LR
    W[Monitored workspaces] --> I[Shortcut inventory]
    W --> S[Spark OpenLineage]
    W --> Q[Warehouse Query Insights]
    S --> E[Kafka and Eventstream]
    E --> R[Eventhouse ol_raw_events]
    R --> T[Lakehouse raw staging]
    T --> C[Populated COMPLETE events]
    C --> D[Spark detector]
    Q --> H[Warehouse detector]
    I --> L[Monitoring Lakehouse]
    D --> L
    H --> L
    L --> M[Direct Lake model]
    M --> A[Fabric App, report, Data Agent]
```

The pipeline runs inventory first, then Warehouse and SparkKafka detectors in
parallel. Each detector advances its own watermark; raw capture, staging sync
and Spark detection have separate watermarks. Transport can stream continuously
while detection remains scheduled.

`ol_raw_kafka_staging` is the schema-free raw capture table name; it is populated
from Eventhouse KQL, not by a current direct Kafka consumer. The detector notebook
syncs populated COMPLETE events into `ol_lineage_events_v3` before evaluating
column lineage. Empty START arrays must not define the populated-event schema.

`ENV_OpenLineage` belongs in each monitored workspace and must be attached to
workloads that emit telemetry. The central detector reads telemetry and does not
need that listener environment. A workspace's Monitoring KQL database used for
identity enrichment is distinct from the central raw-capture Eventhouse.

The app's `monitoring` connector uses delegated `executeQuery` against
`SM_ShortcutMonitoring`; the model reads `LH_ShortcutMonitoring` through Direct
Lake. Protected assets and Fabric brokered auth remain enabled. Backend data,
storage and functions remain disabled in the portable example.

For detailed fan-out/cache design and deferred bottlenecks, see
[design section 15](../architecture/Shortcut%20Monitoring%20Solution%20-%20Design%20Document.md#15-scale-out-design-100s-of-monitored-workspaces-multiple-capacities).
These mechanisms are not evidence of a completed hundreds-of-workspaces load test.
