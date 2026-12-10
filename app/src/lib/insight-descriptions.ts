export const pageDescriptions = {
    Overview: "Summary metrics and saved-as-is events by hosting workspace and detection engine. Select a bar to explore.",
    "Copy evidence": "Inspect grouped copy events, their immediate destinations, saved-as-is flags and column retention.",
    Inventory: "Browse the current stored shortcut snapshot by hosting workspace, item and source type.",
    Duplicates: "Inspect redundant shortcut groups and member counts. Reuse across workspaces is not flagged.",
    FAQ: "Plain-language answers about metrics, detection rules, duplicate groups, coverage and freshness, with repository sources.",
};

export const summaryDescriptions = {
    Shortcuts: "How many shortcuts are listed in the saved inventory. The smaller number shows how many workspaces host those shortcuts.",
    Flagged: "How many detected copies kept all or most of the shortcut's original columns. The smaller total includes all detected copies.",
    FlaggedShare: "Out of every 100 detected copies, how many kept all or most of the shortcut's original columns.",
    DuplicateGroups: "How many sets of shortcuts point to the same data within a workspace. The smaller number counts the shortcuts in those sets, not more sets.",
    Internal: "Stored shortcuts classified as internal OneLake sources.",
    External: "Stored shortcuts classified as external sources, such as ADLS Gen2, external data shares or Amazon S3.",
    Added: "Recorded shortcut additions in the lifecycle log. Initial discovery also records additions, so this is not a recent growth rate.",
    Removed: "Recorded shortcut removals in the lifecycle log. No matching records may appear as no matching rather than zero.",
    LatestInventory: "Latest inventory snapshot timestamp in the current selection, shown in UTC; not the time this app was reloaded.",
    LatestDetection: "Latest stored copy-event detection timestamp in the current selection, shown in UTC; not proof that monitoring is currently running.",
    Age: "Whole days between app opening and the latest stored copy detection. Selection changes can change this timestamp; reloading does not run monitoring.",
};

export const chartDescriptions = {
    workspace: "Saved-as-is flagged event count by source-shortcut hosting workspace. Bar tooltips also show all detected events, including unflagged ones.",
    engine: "Saved-as-is flagged event count by detection engine. Bar tooltips also show all detected events; engine selections affect copy metrics only.",
};

export const gridMetricDescriptions: Record<"copies" | "inventory" | "duplicates", Readonly<Record<string, string>>> = {
    copies: {
        SavedAsIs: "Stored flag for a shortcut read persisted essentially as-is: SELECT star (or Spark's all-columns equivalent), or source-column retention strictly above the threshold used at detection.",
        SelectStar: "Whether the detected query selected all source columns. This is separate from the column-retention percentage.",
        Threshold: "Effective column-retention percentage threshold when the event was detected, not today's configuration.",
        Events: "Detected copy events in this source, destination, engine and flag grouping; not unique destination tables.",
        Retention: "Arithmetic mean of stored source-column retention percentages for these events. Retention uses retained / available source columns; extra derived columns do not dilute it.",
        LatestDetected: "Latest stored copy-event detection timestamp in this grouped row, in UTC.",
    },
    inventory: {
        Shortcuts: "Shortcut rows in this hosting workspace, item and source-type grouping of the current stored inventory.",
        Snapshot: "Latest stored inventory snapshot timestamp for this grouping, in UTC.",
    },
    duplicates: {
        Severity: "High: same source within one hosting item. Medium: different hosting items in one workspace. Cross-workspace reuse is not flagged.",
        Members: "Duplicate membership rows in this group and source grouping; not the number of duplicate groups.",
        Detected: "Latest stored detection timestamp for this duplicate group and source grouping, in UTC.",
    },
};
