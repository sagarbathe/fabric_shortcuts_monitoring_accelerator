import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { parse } from "yaml";

export function appSettingsDefines(root) {
    const path = resolve(root, "app-settings.local.json");
    if (!existsSync(path)) return {};

    const settings = JSON.parse(readFileSync(path, "utf8"));
    const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
    for (const key of ["tenantId", "workspaceId", "semanticModelId"]) {
        if (!uuid.test(settings[key])) throw new Error(`app-settings.local.json: ${key} must be a UUID`);
    }
    if (settings.reportId && !uuid.test(settings.reportId)) {
        throw new Error("app-settings.local.json: reportId must be blank or a UUID");
    }

    const configPath = resolve(root, "rayfin", "rayfin.yml");
    if (!existsSync(configPath)) throw new Error("Configured app requires rayfin/rayfin.yml with the monitoring connector");
    const config = parse(readFileSync(configPath, "utf8"));
    const connector = config.connectors?.find((entry) => entry.name === "monitoring");
    if (connector?.type !== "fabric-semanticmodel" ||
        connector.config?.workspaceId?.toLowerCase() !== settings.workspaceId.toLowerCase() ||
        connector.config?.itemId?.toLowerCase() !== settings.semanticModelId.toLowerCase()) {
        throw new Error("monitoring connector target must match app-settings.local.json workspaceId and semanticModelId (not AppBackend itemId)");
    }
    return Object.fromEntries(Object.entries({
        VITE_MONITORING_TENANT_ID: settings.tenantId,
        VITE_MONITORING_WORKSPACE_ID: settings.workspaceId,
        VITE_MONITORING_MODEL_ID: settings.semanticModelId,
        VITE_MONITORING_REPORT_ID: settings.reportId || "",
    }).map(([key, value]) => [`import.meta.env.${key}`, JSON.stringify(value)]));
}
