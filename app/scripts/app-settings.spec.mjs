// @vitest-environment node
import { afterEach, describe, expect, it } from "vitest";
import { mkdtempSync, mkdirSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { appSettingsDefines } from "./app-settings.mjs";

const roots = [];
afterEach(() => roots.splice(0).forEach((root) => rmSync(root, { recursive: true, force: true })));
function fixture(model = "00000000-0000-0000-0000-000000000003") {
    const root = mkdtempSync(join(tmpdir(), "monitoring-settings-"));
    roots.push(root);
    mkdirSync(join(root, "rayfin"));
    writeFileSync(join(root, "app-settings.local.json"), JSON.stringify({
        tenantId: "00000000-0000-0000-0000-000000000001",
        workspaceId: "00000000-0000-0000-0000-000000000002",
        semanticModelId: "00000000-0000-0000-0000-000000000003",
        reportId: "",
    }));
    writeFileSync(join(root, "rayfin", "rayfin.yml"), `connectors:
  - name: monitoring
    type: fabric-semanticmodel
    config:
      workspaceId: 00000000-0000-0000-0000-000000000002
      itemId: ${model}
`);
    return root;
}

describe("portable app settings", () => {
    it("allows source-only builds without deployment state", () => {
        expect(appSettingsDefines(join(tmpdir(), "nonexistent-monitoring-settings"))).toEqual({});
    });
    it("uses the same model for interactions and the monitoring connector", () => {
        expect(appSettingsDefines(fixture())["import.meta.env.VITE_MONITORING_MODEL_ID"])
            .toBe('"00000000-0000-0000-0000-000000000003"');
    });
    it("rejects a mismatched model rather than building against the AppBackend identity", () => {
        expect(() => appSettingsDefines(fixture("00000000-0000-0000-0000-000000000004")))
            .toThrow("monitoring connector target must match");
    });
    it("rejects the example placeholders", () => {
        const root = fixture();
        writeFileSync(join(root, "app-settings.local.json"), '{"tenantId":"REPLACE_WITH_TENANT_ID"}');
        expect(() => appSettingsDefines(root)).toThrow("tenantId must be a UUID");
    });
});
