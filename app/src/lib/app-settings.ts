export function monitoringModelId(): string {
    const id = import.meta.env.VITE_MONITORING_MODEL_ID;
    if (!id) throw new Error("Missing monitoring model: configure app-settings.local.json before running the app");
    return id;
}

export function monitoringTenantId(): string {
    const id = import.meta.env.VITE_MONITORING_TENANT_ID;
    if (!id) throw new Error("Missing monitoring tenant: configure app-settings.local.json before signing in");
    return id;
}

export function monitoringReportUrl(): string | undefined {
    const workspaceId = import.meta.env.VITE_MONITORING_WORKSPACE_ID;
    const reportId = import.meta.env.VITE_MONITORING_REPORT_ID;
    return workspaceId && reportId
        ? `https://app.powerbi.com/groups/${encodeURIComponent(workspaceId)}/reports/${encodeURIComponent(reportId)}`
        : undefined;
}
