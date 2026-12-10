import { afterEach, describe, expect, it, vi } from "vitest";
import { bootstrapAuth } from "./rayfin-auth.service";

const mocks = vi.hoisted(() => ({
    client: { auth: {} },
    signIn: vi.fn().mockResolvedValue(null),
}));

vi.mock("@/lib/rayfin-client", () => ({
    getRayfinClient: () => mocks.client,
}));

vi.mock("@microsoft/rayfin-auth-provider-fabric", () => ({
    ensureSignedInWithFabric: mocks.signIn,
    initEmbeddedAuth: vi.fn(),
}));

afterEach(() => {
    vi.unstubAllEnvs();
    vi.clearAllMocks();
});

describe("Fabric tenant routing", () => {
    it.each([
        "https://app.fabric.microsoft.com/?experience=fabric-developer",
        "https://app.fabric.microsoft.com/?experience=fabric-developer&ctid=another-tenant",
    ])("routes the broker to the owning tenant while preserving portal parameters: %s", async (portalUrl) => {
        vi.stubEnv("VITE_FABRIC_WORKSPACE_ID", "workspace");
        vi.stubEnv("VITE_FABRIC_ITEM_ID", "app");
        vi.stubEnv("VITE_FABRIC_PORTAL_URL", portalUrl);
        vi.stubEnv("VITE_MONITORING_TENANT_ID", "test-tenant");

        const service = bootstrapAuth();
        expect(mocks.signIn).not.toHaveBeenCalled();
        const signIn = service.signIn();
        expect(mocks.signIn).toHaveBeenCalledWith(mocks.client.auth, {
            workspaceId: "workspace",
            projectId: "app",
            fabricPortalUrl: "https://app.fabric.microsoft.com/?experience=fabric-developer&ctid=test-tenant",
            returnOrigin: window.location.origin,
        });
        await signIn;
    });
});
