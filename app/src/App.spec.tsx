//-----------------------------------------------------------------------
// <copyright company="Microsoft Corporation">
//        Copyright (c) Microsoft Corporation.  All rights reserved.
//        Licensed under the MIT license. See LICENSE file in the project root for full license information.
// </copyright>
//-----------------------------------------------------------------------

import { afterEach, beforeEach, describe, it, expect, vi } from "vitest";
import { fireEvent, render, screen, within } from "@testing-library/react";
import { lightThemeColors } from "@microsoft/fabric-visuals-core";
import App from "@/App";
import { ThemeContext } from "@/hooks/theme.context";
import { pageDescriptions } from "@/lib/insight-descriptions";

vi.mock("@/hooks/use-query-factory-target", () => ({
    useQueryFactoryTarget: () => ({ status: "loading" }),
}));

describe("App navigation descriptions", () => {
    beforeEach(() => vi.stubEnv("VITE_MONITORING_MODEL_ID", "test-model"));
    afterEach(() => vi.unstubAllEnvs());
    it("describes every tab for keyboard users while preserving page navigation", () => {
        render(<ThemeContext.Provider value={{ isDark: false, toggleTheme: vi.fn(), theme: lightThemeColors }}>
            <App />
        </ThemeContext.Provider>);

        for (const [name, description] of Object.entries(pageDescriptions)) {
            const tab = screen.getByRole("button", { name });
            expect(tab).toHaveAccessibleDescription(description);
            fireEvent.click(tab);
            expect(tab).toHaveAttribute("aria-current", "page");
        }
    });

    it("opens sourced FAQ answers while monitoring queries are loading and returns to insights", () => {
        render(<ThemeContext.Provider value={{ isDark: false, toggleTheme: vi.fn(), theme: lightThemeColors }}>
            <App />
        </ThemeContext.Provider>);

        fireEvent.click(screen.getByRole("button", { name: "FAQ" }));
        const faq = screen.getByRole("region", { name: "Shortcut Monitoring FAQ" });
        const question = within(faq).getByText("Exactly when is a copy flagged as saved as is?");
        const answer = question.closest("details");
        expect(answer).not.toBeNull();
        fireEvent.click(question);
        expect(answer).toHaveAttribute("open");
        expect(within(faq).getByText(/strictly greater than the threshold/)).toBeVisible();
        expect(within(faq).getByRole("navigation", { name: "FAQ topics" })).toBeVisible();
        const sources = within(faq).getByRole("list", {
            name: "Sources for Exactly when is a copy flagged as saved as is?",
        });
        expect(within(sources).getByRole("link", { name: "Implemented Spark retention rule" }))
            .toHaveAttribute("href", expect.stringContaining("#L1112-L1135"));
        fireEvent.click(question);
        expect(answer).not.toHaveAttribute("open");

        fireEvent.click(screen.getByRole("button", { name: "Overview" }));
        expect(screen.queryByRole("region", { name: "Shortcut Monitoring FAQ" })).not.toBeInTheDocument();
        expect(screen.getByRole("button", { name: "Overview" })).toHaveAttribute("aria-current", "page");
    });
});
