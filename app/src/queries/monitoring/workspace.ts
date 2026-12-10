import type { ManagedQueryFactoryParams } from "@microsoft/fabric-interaction-manager";
import type { VisualizationSpec } from "@microsoft/fabric-visuals";
import { insertInteractionFilters } from "@/lib/query-factory";
import query from "./workspace.dax?raw";
import spec from "./workspace.json";

export function workspace({ interactionFilters = [] }: ManagedQueryFactoryParams = {}) {
    return {
        connection: "monitoring",
        query: insertInteractionFilters(query, interactionFilters, "/*__FILTER_ARGUMENTS__*/", "beforeMeasures"),
        columnMetadata: {
            "DimShortcut[hosting_workspace_name]": { name: "Workspace", displayName: "Hosting workspace" },
            "[Flagged]": { name: "Flagged", displayName: "Saved as is", format: "0" },
            "[Events]": { name: "Events", displayName: "All events", format: "0" },
        },
        vegaLiteSpec: spec as VisualizationSpec,
    };
}
