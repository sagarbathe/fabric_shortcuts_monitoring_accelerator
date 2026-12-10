import type { ManagedQueryFactoryParams } from "@microsoft/fabric-interaction-manager";
import type { ColumnMetadataMap } from "@/lib/to-data-table";
import { insertInteractionFilters } from "@/lib/query-factory";
import summaryQuery from "./summary.dax?raw";
import inventoryQuery from "./inventory.dax?raw";
import copiesQuery from "./copy-detail.dax?raw";
import duplicatesQuery from "./duplicates.dax?raw";

export { workspace } from "./workspace";
export { engine } from "./engine";

function factory(query: string, columnMetadata: ColumnMetadataMap) {
    return ({ interactionFilters = [] }: ManagedQueryFactoryParams = {}) => ({
        connection: "monitoring",
        query: insertInteractionFilters(query, interactionFilters, "/*__FILTER_ARGUMENTS__*/", "beforeMeasures"),
        columnMetadata,
    });
}

export const summary = factory(summaryQuery, {
    "[Shortcuts]": { name: "Shortcuts", displayName: "Shortcuts", format: "0" },
    "[Internal]": { name: "Internal", displayName: "Internal OneLake", format: "0" },
    "[External]": { name: "External", displayName: "External", format: "0" },
    "[CopyEvents]": { name: "CopyEvents", displayName: "Detected events", format: "0" },
    "[Flagged]": { name: "Flagged", displayName: "Saved-as-is events", format: "0" },
    "[FlaggedShare]": { name: "FlaggedShare", displayName: "Saved-as-is share", format: "0.0%" },
    "[DuplicateGroups]": { name: "DuplicateGroups", displayName: "Duplicate groups", format: "0" },
    "[DuplicateMembers]": { name: "DuplicateMembers", displayName: "Duplicate members", format: "0" },
    "[Added]": { name: "Added", displayName: "Recorded additions", format: "0" },
    "[Removed]": { name: "Removed", displayName: "Recorded removals", format: "0" },
    "[LatestInventory]": { name: "LatestInventory", displayName: "Inventory snapshot" },
    "[LatestDetection]": { name: "LatestDetection", displayName: "Latest copy detection" },
    "[ObservedWorkspaces]": { name: "ObservedWorkspaces", displayName: "Workspaces with observed inventory", format: "0" },
    "[OrphanedCopyEvents]": { name: "OrphanedCopyEvents", displayName: "Orphaned source events", format: "0" },
});

export const inventory = factory(inventoryQuery, {
    "DimShortcut[hosting_workspace_name]": { name: "Workspace", displayName: "Hosting workspace" },
    "DimShortcut[hosting_item_name]": { name: "Item", displayName: "Hosting item" },
    "DimShortcut[hosting_item_type]": { name: "ItemType", displayName: "Item type" },
    "DimShortcut[target_type]": { name: "TargetType", displayName: "Source type" },
    "[Shortcuts]": { name: "Shortcuts", displayName: "Shortcuts", format: "0" },
    "[Snapshot]": { name: "Snapshot", displayName: "Inventory snapshot (UTC)" },
});

export const copies = factory(copiesQuery, {
    "FactCopyEvent[hosting_workspace_name]": { name: "Workspace", displayName: "Hosting workspace" },
    "FactCopyEvent[engine]": { name: "Engine", displayName: "Engine" },
    "FactCopyEvent[matched_shortcut_name]": { name: "Shortcut", displayName: "Source shortcut" },
    "FactCopyEvent[dest_table]": { name: "Destination", displayName: "Immediate destination" },
    "FactCopyEvent[is_shortcut_read_and_saved_as_is]": { name: "SavedAsIs", displayName: "Saved as is" },
    "FactCopyEvent[is_select_star]": { name: "SelectStar", displayName: "SELECT star" },
    "FactCopyEvent[threshold_pct_at_detection]": { name: "Threshold", displayName: "Threshold at detection", format: '0.0"%"' },
    "[Events]": { name: "Events", displayName: "Events", format: "0" },
    "[Retention]": { name: "Retention", displayName: "Mean column retention", format: '0.0"%"' },
    "[LatestDetected]": { name: "LatestDetected", displayName: "Latest detection (UTC)" },
});

export const duplicates = factory(duplicatesQuery, {
    "FactDuplicateShortcutGroup[duplicate_group_id]": { name: "Group", displayName: "Duplicate group" },
    "FactDuplicateShortcutGroup[hosting_workspace_name]": { name: "Workspace", displayName: "Hosting workspace" },
    "FactDuplicateShortcutGroup[hosting_item_name]": { name: "Item", displayName: "Hosting item" },
    "FactDuplicateShortcutGroup[source_item_name]": { name: "SourceItem", displayName: "Source item" },
    "FactDuplicateShortcutGroup[source_path]": { name: "SourcePath", displayName: "Source path" },
    "FactDuplicateShortcutGroup[severity]": { name: "Severity", displayName: "Severity" },
    "[Members]": { name: "Members", displayName: "Member shortcuts", format: "0" },
    "[Detected]": { name: "Detected", displayName: "Detected (UTC)" },
});
