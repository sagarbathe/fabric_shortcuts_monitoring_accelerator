export const faqSourceRevision = "43ef9ebeb828284f09713b53427b29286a8e13f7";
const repository = "https://github.com/sagarbathe/fabric_shortcuts_monitoring_accelerator";
export const faqRepositoryUrl = `${repository}/tree/${faqSourceRevision}`;
export const currentDocumentationUrl = `${repository}/blob/main/README.md`;

function source(label: string, path: string, firstLine: number, lastLine: number) {
    return {
        label,
        href: `${repository}/blob/${faqSourceRevision}/${path.split("/").map(encodeURIComponent).join("/")}#L${firstLine}-L${lastLine}`,
    };
}

const dictionary = "docs/data-model/Data Dictionary.md";
const spark = "fabric/notebooks/NB_CopyEventDetection_SparkKafka.Notebook/notebook-content.py";
const warehouse = "fabric/notebooks/NB_CopyEventDetection_Warehouse.Notebook/notebook-content.py";

export const faqSources = {
    overview: source("Detection overview", "README.md", 46, 99),
    configuration: source("Configuration and schedule", "README.md", 204, 237),
    exampleDefaults: source("Example threshold and engine defaults", "config/config.example.json", 6, 16),
    scope: source("Implemented engine scope", "README.md", 20, 21),
    alerting: source("Alerting is future scope", "docs/architecture/Shortcut Monitoring Solution - Design Document.md", 454, 464),
    analytics: source("Current analytics layer", "README.md", 180, 202),
    identity: source("Identity enrichment", "README.md", 101, 129),
    inventory: source("Inventory and lifecycle dictionary", dictionary, 26, 95),
    duplicates: source("Duplicate group dictionary", dictionary, 99, 128),
    events: source("Copy-event dictionary", dictionary, 134, 170),
    sparkRule: source("Implemented Spark retention rule", spark, 1112, 1135),
    sparkIngestion: source("Implemented raw-event ingestion", spark, 325, 351),
    sparkComplete: source("COMPLETE-event filtering", spark, 414, 495),
    sparkScope: source("Single-input shortcut matching", spark, 703, 748),
    warehouseRule: source("Implemented Warehouse rule and severity", warehouse, 569, 605),
};

interface FaqEntry {
    id: string;
    question: string;
    paragraphs: readonly string[];
    example?: string;
    sources: readonly (keyof typeof faqSources)[];
}

interface FaqSection {
    id: string;
    title: string;
    entries: readonly FaqEntry[];
}

export const faqSections: readonly FaqSection[] = [
    {
        id: "reading-the-numbers",
        title: "Reading the numbers",
        entries: [
            {
                id: "what-is-monitored",
                question: "What is this app helping me find?",
                paragraphs: [
                    "A shortcut is a pointer to data, not a separate copy. This app helps you review jobs that read through a known shortcut and save the data into another table, plus redundant shortcuts that point to the same source.",
                    "A detection is evidence to review, not proof of misuse. A saved copy or a separate shortcut may have a legitimate business or security reason.",
                ],
                sources: ["overview", "duplicates"],
            },
            {
                id: "events-and-flags",
                question: "How is a detected event different from a saved-as-is event?",
                paragraphs: [
                    "A detected copy event records a matched shortcut read and immediate write. It can be flagged or unflagged. Saved-as-is events are only the flagged subset; saved-as-is share is that subset divided by all detected events in the selection.",
                    "The event grain is a job or statement, matched shortcut, and destination. The Copy evidence tab groups events, so one displayed row can represent several events. Neither row count nor event count is a count of unique destination tables.",
                ],
                example: "Illustrative example: 10 detected events with 4 flagged means 4 saved-as-is events and a 40% saved-as-is share, not 4 distinct tables.",
                sources: ["events"],
            },
            {
                id: "saved-as-is-rule",
                question: "Exactly when is a copy flagged as saved as is?",
                paragraphs: [
                    "Both implemented detectors flag a SELECT * (or Spark's all-columns equivalent), OR a stored retention percentage strictly greater than the threshold used at detection. The comparison is >, not >=.",
                    "The example configuration defaults to 80%; this FAQ does not reread your deployment's configuration. Each event stores threshold_pct_at_detection, so use its Threshold value rather than assuming today's setting applies to older events.",
                    "Some presentation and target-state wording says 'meets the threshold.' The deployed rule and current repository code use the strict comparison above. Changing configuration does not, by itself, rescore stored events.",
                ],
                example: "At an 80% threshold, a 10-column source with 9 retained columns is flagged (90%); 8 retained columns is not (exactly 80%), unless the separate SELECT * condition applies. These are illustrative examples, not dashboard data.",
                sources: ["sparkRule", "warehouseRule", "exampleDefaults", "events"],
            },
            {
                id: "retained-columns",
                question: "What does retention measure? Do new calculated columns reduce it?",
                paragraphs: [
                    "Retention is retained columns divided by available source columns, multiplied by 100. The denominator is the source column count, not the number of columns written to the destination.",
                    "Spark uses per-output-column OpenLineage mappings and requires IDENTITY transformations for the contributing input fields. New calculated columns do not enlarge the denominator, so adding them cannot dilute retained source columns. This is a column-lineage signal, not a comparison of every row or value.",
                ],
                example: "A 10-column source with 9 unchanged source columns and 20 new calculated columns still has 90% source-column retention, not 9 out of 29.",
                sources: ["events", "sparkRule"],
            },
            {
                id: "warehouse-approximation",
                question: "Is Warehouse retention as precise as Spark column lineage?",
                paragraphs: [
                    "No. Warehouse uses a simple SQL parser. SELECT * is treated as all source columns retained. For an explicit projection, the current code estimates retained columns from the destination column count, capped at the source column count.",
                    "It does not prove that every selected expression is an unchanged source column. Renames, calculated expressions and complex SQL can therefore be misclassified or missed. Review the underlying query before treating a Warehouse flag as proof of an as-is copy.",
                ],
                sources: ["warehouseRule"],
            },
        ],
    },
    {
        id: "duplicate-shortcuts",
        title: "Duplicate shortcuts",
        entries: [
            {
                id: "groups-and-members",
                question: "Why are duplicate groups and member shortcuts different numbers?",
                paragraphs: [
                    "A duplicate group contains two or more internal OneLake shortcuts pointing to the same source item and path. The stored duplicate table has one row per member shortcut, not one row per group.",
                    "The top card counts distinct group IDs; its smaller member number counts membership rows. External-source shortcuts can appear in inventory but are not eligible for this internal-OneLake duplicate rule.",
                ],
                example: "Three shortcuts in one group mean 1 duplicate group and 3 member shortcuts, not 3 groups.",
                sources: ["duplicates", "inventory"],
            },
            {
                id: "duplicate-severity",
                question: "What do High and Medium duplicate severity mean?",
                paragraphs: [
                    "High means the same source is referenced more than once inside the same hosting Lakehouse or Warehouse item: direct redundancy.",
                    "Medium means the same source is referenced from different hosting items in the same workspace. That may be intentional, for example to maintain separate item-level security boundaries, so review before acting.",
                ],
                sources: ["duplicates"],
            },
            {
                id: "cross-workspace-reuse",
                question: "Is sharing the same source across workspaces a duplicate violation?",
                paragraphs: [
                    "No. Shortcuts pointing to the same source from different workspaces are intended OneLake reuse and are not flagged by the duplicate-shortcut rule.",
                    "That is different from reading through a shortcut and persisting another physical table. The copy-event rule evaluates that immediate write separately.",
                ],
                sources: ["duplicates", "events"],
            },
            {
                id: "copy-severity",
                question: "Can I use a copy event's severity instead of its saved-as-is flag?",
                paragraphs: [
                    "No. Use is_shortcut_read_and_saved_as_is, shown as Saved as is, to identify flagged copy events. Severity is a separate field and is not the flag.",
                    "In particular, the current Warehouse detector writes High severity for every recorded Warehouse copy event, including unflagged projections. The High/Medium duplicate-group meanings apply to duplicate shortcuts, not automatically to every copy event.",
                ],
                sources: ["warehouseRule", "duplicates", "events"],
            },
        ],
    },
    {
        id: "capture-and-coverage",
        title: "Capture and coverage",
        entries: [
            {
                id: "spark-capture",
                question: "How does a Spark write reach this app?",
                paragraphs: [
                    "A notebook using the configured OpenLineage listener emits real lineage events through Kafka to ES_OpenLineageEvents. The implemented raw-capture route uses the Eventstream's Eventhouse/KQL destination; the detector reads new RawRecord payloads using ingestion-time watermarks into ol_raw_kafka_staging.",
                    "Spark parses those payloads and keeps COMPLETE events with populated inputs and outputs in ol_lineage_events_v3. Detection then matches a known shortcut, evaluates column lineage, appends FactCopyEvent, and advances its detection watermark after persistence.",
                    "The README's high-level diagram still shows a direct flattened Lakehouse destination. The detector source describes the current raw Eventhouse route; it takes precedence for this ingestion detail. Receiving a START event or completing a notebook alone is not proof of a captured copy event.",
                ],
                sources: ["sparkIngestion", "sparkComplete", "sparkScope", "sparkRule"],
            },
            {
                id: "warehouse-capture",
                question: "How are Warehouse copies captured?",
                paragraphs: [
                    "NB_CopyEventDetection_Warehouse scans queryinsights.exec_requests_history for new CREATE TABLE AS SELECT (CTAS) and INSERT ... SELECT statements after each Warehouse's watermark.",
                    "It parses the immediate destination and source, matches the source to DimShortcut, and obtains the source column count from INFORMATION_SCHEMA.COLUMNS. A matched statement becomes a FactCopyEvent row; unmatched or unsupported statements are not proof that no copy occurred.",
                ],
                sources: ["overview", "warehouseRule"],
            },
            {
                id: "missing-events",
                question: "Why might an expected copy be missing?",
                paragraphs: [
                    "Coverage is single hop: a shortcut read to its immediate write, not a complete downstream chain. Spark detection currently requires one input dataset, a known shortcut match, source schema, and populated output column lineage. Multi-input joins are intentionally excluded.",
                    "An uninstrumented Spark notebook, missing lineage, unsupported Warehouse SQL, excluded staging Warehouse, disabled engine, out-of-scope workspace, or detector that has not run can leave gaps. An empty result means no stored matching events, not that every possible copy was ruled out.",
                ],
                sources: ["sparkScope", "sparkComplete", "warehouseRule", "configuration"],
            },
        ],
    },
    {
        id: "inventory-and-freshness",
        title: "Inventory and freshness",
        entries: [
            {
                id: "inventory-lifecycle",
                question: "What do inventory additions and removals tell me?",
                paragraphs: [
                    "DimShortcut is the stored shortcut inventory. FactShortcutInventoryDiff records changes observed between inventory scans: new shortcuts and shortcuts no longer present.",
                    "The first discovery also produces additions; those are not evidence of recent business growth. A removal means absence from a later scan, not a precise deletion timestamp. Old copy events remain historical evidence even if their source shortcut is later removed.",
                ],
                sources: ["inventory"],
            },
            {
                id: "freshness-and-reload",
                question: "Why can data be stale immediately after I reload?",
                paragraphs: [
                    "Reload data reruns this app's queries against the existing semantic model. It does not execute the inventory notebook, run a copy detector, or enable a schedule. Query time, source event time, detection time and inventory snapshot time are different.",
                    "The banner's age is based on the latest stored copy detection in the current selection; inventory has its own displayed timestamp and may still be old even when copies were detected recently. A recent detection does not prove every engine or monitored workspace is current.",
                    "The repository ships an orchestrator schedule set to every 15 minutes but created disabled. That is a deployment default, not a claim that the current schedule is enabled or meeting a 15-minute freshness guarantee.",
                ],
                sources: ["configuration", "inventory", "events"],
            },
            {
                id: "workspace-scope",
                question: "Does the workspace count show every workspace configured for monitoring?",
                paragraphs: [
                    "No. The app's workspace count comes from the stored inventory: workspaces that host observed shortcuts. It is not a configuration coverage or health check.",
                    "The actual monitored scope and enabled engines come from Files/config/config.json in the monitoring Lakehouse. The repository's config.example.json and older presentation workspace counts are examples, not live coverage. The app does not expose or edit configuration or credentials.",
                ],
                sources: ["configuration", "inventory"],
            },
        ],
    },
    {
        id: "architecture-and-roadmap",
        title: "Architecture and roadmap",
        entries: [
            {
                id: "data-path",
                question: "Where do the numbers come from, and can this app change anything?",
                paragraphs: [
                    "The read path is this app to SM_ShortcutMonitoring (Direct Lake) to the monitoring Delta tables in LH_ShortcutMonitoring. The four core tables cover shortcut inventory, copy events, duplicate memberships, and lifecycle changes.",
                    "App queries use delegated Fabric authentication and are read only. Selections change which stored results you see; they do not delete shortcuts, rewrite source tables, start detectors, change schedules or send alerts. This FAQ adds no data source or write action.",
                ],
                sources: ["analytics", "configuration"],
            },
            {
                id: "implemented-versus-planned",
                question: "Which capabilities are built, and which are still planned?",
                paragraphs: [
                    "Implemented detection covers SparkKafka and Warehouse, plus shortcut inventory, duplicate checks and lifecycle changes. Kafka/Eventstream/Eventhouse raw ingestion is part of the current Spark route; it should not be confused with fully automated, low-latency alerting.",
                    "Dataflow Gen2 detection, automatic Data Activator alerts and the wider target-state real-time orchestration are not presented as live capabilities. A design or presentation diagram is not evidence that a feature is enabled here.",
                    "The current repository describes a five-page Power BI report including User Analysis and username enrichment. That is newer than the presentation's four-page description; it does not mean this app has a User Analysis tab or that the deployed report was upgraded by this FAQ change.",
                ],
                sources: ["scope", "alerting", "analytics", "identity"],
            },
            {
                id: "identity-enrichment",
                question: "Does every detected event identify the person who ran it?",
                paragraphs: [
                    "Not necessarily. The repository's Warehouse detector takes login_name from Query Insights. Spark identity enrichment correlates the notebook JobInstanceId with workspace Monitoring KQL logs, then resolves the principal through Microsoft Graph.",
                    "If lookup or permissions are unavailable, the value may be an object ID or blank. Unknown identity is not proof of an anonymous execution. This app does not display usernames; the repository documents the separate report capability.",
                ],
                sources: ["identity", "analytics"],
            },
        ],
    },
];
