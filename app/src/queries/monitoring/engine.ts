import type { ManagedQueryFactoryParams } from "@microsoft/fabric-interaction-manager";
import type { VisualizationSpec } from "@microsoft/fabric-visuals";
import { insertInteractionFilters } from "@/lib/query-factory";
import query from "./engine.dax?raw";
import spec from "./engine.json";

export function engine({ interactionFilters = [] }: ManagedQueryFactoryParams = {}) {
    return {
        connection: "monitoring",
        query: insertInteractionFilters(query, interactionFilters, "/*__FILTER_ARGUMENTS__*/", "beforeMeasures"),
        columnMetadata: {
            "FactCopyEvent[engine]": { name: "Engine", displayName: "Detection engine" },
            "[Flagged]": { name: "Flagged", displayName: "Saved as is", format: "0" },
            "[Events]": { name: "Events", displayName: "All events", format: "0" },
        },
        vegaLiteSpec: spec as VisualizationSpec,
    };
}
