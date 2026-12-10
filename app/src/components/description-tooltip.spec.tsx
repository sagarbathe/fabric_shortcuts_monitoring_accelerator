import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { DescriptionTooltip } from "./description-tooltip";

const controller = vi.hoisted(() => ({
    show: vi.fn(),
    hide: vi.fn(),
    dispose: vi.fn(),
}));

vi.mock("@microsoft/fabric-visuals-core", () => ({
    createTooltip: () => controller,
}));

vi.mock("@/hooks/theme.context", () => ({
    useThemeContext: () => ({ theme: { isDark: false } }),
}));

afterEach(() => {
    cleanup();
    vi.clearAllMocks();
});

describe("DescriptionTooltip", () => {
    it.each(["pointer", "keyboard"])("shows metric help through %s interaction and dismisses on Escape", (interaction) => {
        render(<DescriptionTooltip description="Flagged events divided by all detected events.">Saved-as-is share</DescriptionTooltip>);
        const trigger = screen.getByText("Saved-as-is share");
        expect(trigger).toHaveAccessibleDescription("Flagged events divided by all detected events.");

        if (interaction === "pointer") fireEvent.pointerEnter(trigger);
        else fireEvent.focus(trigger);

        expect(controller.show).toHaveBeenCalledWith(expect.objectContaining({
            content: { kind: "text", text: "Flagged events divided by all detected events." },
        }));
        fireEvent.keyDown(trigger, { key: "Escape" });
        expect(controller.hide).toHaveBeenCalledOnce();
    });

    it("describes a native tab button without adding a second tab stop", () => {
        const { container } = render(<DescriptionTooltip description="Browse stored shortcut inventory." focusable={false}>
            {id => <button aria-describedby={id}>Inventory</button>}
        </DescriptionTooltip>);

        const button = screen.getByRole("button", { name: "Inventory" });
        expect(button).toHaveAccessibleDescription("Browse stored shortcut inventory.");
        expect(container.querySelector("[tabindex]")).toBeNull();
        fireEvent.focus(button);
        expect(controller.show).toHaveBeenCalledOnce();
        fireEvent.blur(button);
        expect(controller.hide).toHaveBeenCalledOnce();
    });

    it("keeps focused help visible when the pointer leaves and disposes it on unmount", () => {
        const { unmount } = render(<DescriptionTooltip description="Distinct duplicate-group IDs.">Duplicate groups</DescriptionTooltip>);
        const trigger = screen.getByText("Duplicate groups");
        fireEvent.pointerEnter(trigger);
        fireEvent.focus(trigger);
        fireEvent.pointerLeave(trigger);
        expect(controller.hide).not.toHaveBeenCalled();
        fireEvent.blur(trigger);
        expect(controller.hide).toHaveBeenCalledOnce();
        unmount();
        expect(controller.dispose).toHaveBeenCalledOnce();
    });
});
