import { afterEach, expect, it, vi } from "vitest";
import { monitoringModelId, monitoringReportUrl, monitoringTenantId } from "./app-settings";

afterEach(() => vi.unstubAllEnvs());

it("fails explicitly when required runtime settings are absent", () => {
    vi.stubEnv("VITE_MONITORING_MODEL_ID", "");
    vi.stubEnv("VITE_MONITORING_TENANT_ID", "");
    expect(() => monitoringModelId()).toThrow("configure app-settings.local.json");
    expect(() => monitoringTenantId()).toThrow("configure app-settings.local.json");
});

it("omits an unconfigured report and links a configured report", () => {
    vi.stubEnv("VITE_MONITORING_WORKSPACE_ID", "workspace");
    vi.stubEnv("VITE_MONITORING_REPORT_ID", "");
    expect(monitoringReportUrl()).toBeUndefined();
    vi.stubEnv("VITE_MONITORING_REPORT_ID", "report");
    expect(monitoringReportUrl()).toBe("https://app.powerbi.com/groups/workspace/reports/report");
});
