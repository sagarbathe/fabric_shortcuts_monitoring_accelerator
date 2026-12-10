//-----------------------------------------------------------------------
// <copyright company="Microsoft Corporation">
//        Copyright (c) Microsoft Corporation.  All rights reserved.
//        Licensed under the MIT license. See LICENSE file in the project root for full license information.
// </copyright>
//-----------------------------------------------------------------------

import { useState } from "react";
import { monitoringModelId, monitoringReportUrl } from "@/lib/app-settings";
import { ShieldCheck, Database, Moon, Sun, RotateCw, ArrowUpRight, AlertTriangle } from "lucide-react";
import { InteractionManager } from "@microsoft/fabric-interaction-manager";
import type { ManagedQueryFactoryParams } from "@microsoft/fabric-interaction-manager";
import { InteractionManagerProvider, useInteractionManager, useManagedInteractionSource } from "@microsoft/fabric-interaction-manager/react";
import { DataGrid } from "@microsoft/fabric-datagrid";
import type { GridColumnDef } from "@microsoft/fabric-datagrid";
import { KpiCard, VegaVisual } from "@microsoft/fabric-visuals";
import type { VisualizationSpec } from "@microsoft/fabric-visuals";
import { formatValue } from "@microsoft/fabric-visuals-core";
import type { DataTable } from "@microsoft/fabric-visuals-core";
import { DescriptionTooltip } from "@/components/description-tooltip";
import { MonitoringFaq } from "@/components/monitoring-faq";
import { useQueryFactoryTarget } from "@/hooks/use-query-factory-target";
import { useThemeContext } from "@/hooks/theme.context";
import type { DataQuery } from "@/lib/query-factory";
import { isThrottlingError } from "@/lib/semantic-model-errors";
import { chartDescriptions, gridMetricDescriptions, pageDescriptions, summaryDescriptions } from "@/lib/insight-descriptions";
import { copies, duplicates, engine, inventory, summary, workspace } from "@/queries";

type Factory = (params?: ManagedQueryFactoryParams) => DataQuery;
type ChartFactory = (params?: ManagedQueryFactoryParams) => DataQuery & { vegaLiteSpec: VisualizationSpec };
type Page = keyof typeof pageDescriptions;
type EvidenceId = keyof typeof gridMetricDescriptions;

function Notice({ state }: { state: { status: string; error?: Error } }) {
    if (state.status === "loading") return <p role="status" className="animate-pulse p-6 text-muted-foreground">Reading monitoring data...</p>;
    if (state.status === "error" || state.status === "refresh-error") {
        return <p role="alert" className="rounded-xl border border-destructive p-4 text-destructive">
            {state.status === "refresh-error" ? "STALE RESULTS - the latest selection could not be loaded. " : "Unable to load this insight. "}
            {state.error && isThrottlingError(state.error) ? "The service throttled this update. " : ""}
            {state.error?.message}
        </p>;
    }
    return state.status === "refreshing" ? <p role="status" className="text-muted-foreground">Refreshing selection; previous results remain visible.</p> : null;
}

function value(table: DataTable, name: string) {
    const index = table.columns.findIndex(column => column.name === name);
    if (index < 0) throw new Error(`Missing validated result column: ${name}`);
    return table.rows[0]?.[index] ?? null;
}

function numeric(table: DataTable, name: string): number | null {
    const cell = value(table, name);
    if (cell === null || typeof cell === "number") return cell;
    throw new Error(`Expected numeric result for ${name}`);
}

function utc(value: unknown): string {
    if (value === null || value === undefined) return "No timestamp available";
    const date = new Date(String(value).endsWith("Z") ? String(value) : `${String(value)}Z`);
    return Number.isNaN(date.getTime()) ? `Unrecognized timestamp: ${String(value)}` : `${date.toISOString().slice(0, 19).replace("T", " ")} UTC`;
}

function Summary() {
    const result = useQueryFactoryTarget("summary", summary, {});
    const { theme } = useThemeContext();
    const [openedAt] = useState(() => Date.now());
    if (result.status === "loading" || result.status === "error") return <Notice state={result} />;
    if (result.data.rows.length === 0) return <p>No monitoring results are available in this scope.</p>;
    const table = result.data;
    const last = value(table, "LatestDetection");
    const stamp = last === null ? NaN : new Date(`${String(last).replace(/Z$/, "")}Z`).getTime();
    const ageDays = Number.isFinite(stamp) ? Math.max(0, Math.floor((openedAt - stamp) / 86_400_000)) : null;
    const cards = [
        ["Shortcuts", "Observed shortcuts", `${numeric(table, "ObservedWorkspaces") ?? "Unknown"} workspaces with inventory`],
        ["Flagged", "Saved-as-is events", `Of ${numeric(table, "CopyEvents") ?? "unknown"} detected events`],
        ["FlaggedShare", "Saved-as-is share", "Detection flag, not severity"],
        ["DuplicateGroups", "Duplicate groups", `${numeric(table, "DuplicateMembers") ?? "Unknown"} member shortcuts; not group count`],
    ] as const;
    return <>
        <Notice state={result} />
        <section className={`source-freshness rounded-2xl border p-5 ${ageDays === null || ageDays > 0 ? "source-freshness-warning" : "border-border bg-accent"}`} aria-label="Source freshness">
            <div className="flex items-start gap-3">
                <AlertTriangle className="freshness-icon icon-size-400 shrink-0" aria-hidden="true" />
                <div>
                    <h2 className="font-semibold text-emphasis-foreground"><DescriptionTooltip description={summaryDescriptions.Age}>{ageDays === null ? "Freshness is unknown" : ageDays > 0 ? `Historical source data - latest detection is ${ageDays} days old` : "Source detection timestamp is within the last day"}</DescriptionTooltip></h2>
                    <p className="mt-1 text-300 text-muted-foreground"><DescriptionTooltip description={summaryDescriptions.LatestInventory}>Inventory: {utc(value(table, "LatestInventory"))}</DescriptionTooltip> · <DescriptionTooltip description={summaryDescriptions.LatestDetection}>Latest copy detection: {utc(last)}</DescriptionTooltip></p>
                    <p className="mt-2 text-300">Live queries read the existing stored results; they do not prove the detector or schedule is running. Reloading this app does not run monitoring.</p>
                </div>
            </div>
        </section>
        <section className="grid gap-(--grid-gap) sm:grid-cols-2 xl:grid-cols-4" aria-label="Key monitoring insights">
            {cards.map(([field, title, subtitle]) => <DescriptionTooltip key={field} block description={summaryDescriptions[field]}>
                <KpiCard header={{ title, subtitle }} theme={theme}
                    callout={{ metric: { value: numeric(table, field), format: table.columns.find(column => column.name === field)?.format } }} />
            </DescriptionTooltip>)}
        </section>
        <p className="text-300 text-muted-foreground">
            Inventory mix: <DescriptionTooltip description={summaryDescriptions.Internal}>{numeric(table, "Internal") ?? "unknown"} internal OneLake</DescriptionTooltip> / <DescriptionTooltip description={summaryDescriptions.External}>{numeric(table, "External") ?? "unknown"} external</DescriptionTooltip>.
            {" "}Lifecycle log: <DescriptionTooltip description={summaryDescriptions.Added}>{numeric(table, "Added") ?? "no matching"} additions</DescriptionTooltip>; <DescriptionTooltip description={summaryDescriptions.Removed}>{numeric(table, "Removed") ?? "no matching"} removals</DescriptionTooltip>.
            {" "}An initial discovery is not evidence of recent growth. Inventory and duplicate metrics are independent of copy-engine selections.
        </p>
    </>;
}

function Chart({ id, factory, title, subtitle, field }: { id: keyof typeof chartDescriptions; factory: ChartFactory; title: string; subtitle: string; field: string }) {
    const source = useManagedInteractionSource(id);
    const result = useQueryFactoryTarget(id, factory, {}, {
        groupingFields: [field],
        missingMeasureReplacementValues: { Flagged: 0, Events: 0 },
        plottedMeasureFields: ["Flagged"],
    });
    const { theme } = useThemeContext();
    return <DescriptionTooltip block className="chart-region" description={chartDescriptions[id]}>
        <Notice state={result} />
        {source.error && <p role="alert" className="text-destructive">{source.error.message}</p>}
        {result.status !== "loading" && result.status !== "error" && (
            result.data.all.rows.length === 0 ? <p className="p-6">No matching copy events in this selection.</p> :
                <VegaVisual header={{ title, subtitle }} spec={factory().vegaLiteSpec} data={result.data}
                    isCrossHighlightActive={result.isCrossHighlightActive} selections={source.selections}
                    selectableFields={source.selectableFields} onInteraction={source.onInteraction} theme={theme} />
        )}
    </DescriptionTooltip>;
}

function EvidenceGrid({ id, factory, title, subtitle }: { id: EvidenceId; factory: Factory; title: string; subtitle: string }) {
    const source = useManagedInteractionSource(id);
    const result = useQueryFactoryTarget(id, factory, {});
    const { theme } = useThemeContext();
    const columns: GridColumnDef[] | undefined = result.status === "loading" || result.status === "error" ? undefined :
        result.data.columns.map(column => ({
            id: column.name,
            header: column.displayName ?? column.name,
            numericStyling: column.format !== undefined,
            ...(gridMetricDescriptions[id][column.name] ? {
                cellRenderer: (cell: unknown) => <DescriptionTooltip description={gridMetricDescriptions[id][column.name]}>
                    {String(formatValue(cell, column.format) ?? "")}
                </DescriptionTooltip>,
            } : {}),
        }));
    return <section>
        <Notice state={result} />
        {source.error && <p role="alert" className="text-destructive">{source.error.message}</p>}
        {result.status !== "loading" && result.status !== "error" && (
            result.data.rows.length === 0 ? <p className="rounded-xl border border-border p-6">No matching rows for {title.toLowerCase()}.</p> :
                <div className="evidence-grid"><DataGrid header={{ title, subtitle }} data={result.data} columns={columns} theme={theme}
                    selections={source.selections} selectableFields={source.selectableFields} onInteraction={source.onInteraction} /></div>
        )}
    </section>;
}

function Dashboard() {
    const [page, setPage] = useState<Page>("Overview");
    const manager = useInteractionManager();
    const { isDark, toggleTheme } = useThemeContext();
    const pages = Object.keys(pageDescriptions) as Page[];
    return <main className="min-h-screen bg-background text-foreground">
        <div className="dashboard-shell mx-auto space-y-6 p-5 lg:p-9">
            <header className="flex flex-wrap items-start justify-between gap-5 border-b border-border pb-6">
                <div className="space-y-3">
                    <div className="flex items-center gap-2 text-200 font-semibold uppercase tracking-widest text-brand"><ShieldCheck className="icon-size-300" /> OneLake governance · Read only</div>
                    <h1 className="font-page-title text-page-title text-emphasis-foreground">Shortcut Monitoring</h1>
                    <p className="font-page-subtitle text-page-subtitle text-muted-foreground">Understand data duplication. Keep legitimate reuse in perspective.</p>
                </div>
                <div className="flex items-center gap-2">
                    <button className="toolbar-button" onClick={() => manager.clearAll()}>Clear selections</button>
                    <button className="toolbar-button" onClick={() => window.location.reload()}><RotateCw className="icon-size-200" /> Reload data</button>
                    <button className="toolbar-button" onClick={toggleTheme} aria-label={isDark ? "Switch to light theme" : "Switch to dark theme"}>{isDark ? <Sun className="icon-size-200" /> : <Moon className="icon-size-200" />}</button>
                </div>
            </header>
            <Summary />
            <nav className="flex flex-wrap gap-2" aria-label="Insight pages">
                {pages.map(name => <DescriptionTooltip key={name} description={pageDescriptions[name]} focusable={false}>
                    {descriptionId => <button onClick={() => { manager.clearAll(); setPage(name); }}
                        className="toolbar-button insight-tab" aria-describedby={descriptionId} aria-current={page === name ? "page" : undefined}>{name}</button>}
                </DescriptionTooltip>)}
            </nav>
            {page === "Overview" && <>
                <section className="grid gap-(--grid-gap) lg:grid-cols-5">
                    <div className="lg:col-span-3"><Chart id="workspace" factory={workspace} field="Workspace" title="Where copies are concentrated" subtitle="Saved-as-is events by source-shortcut hosting workspace. Select a bar to explore." /></div>
                    <div className="lg:col-span-2"><Chart id="engine" factory={engine} field="Engine" title="Which engines detected them" subtitle="Saved-as-is events; tooltip includes all detected events." /></div>
                </section>
                <section className="grid gap-(--grid-gap) lg:grid-cols-3">
                    <article className="insight-note"><h2 className="font-semibold">Copy risk is a flag, not severity</h2><p className="mt-2 text-300 text-muted-foreground">Use the stored saved-as-is flag and effective threshold. Retention is retained source columns / available source columns; extra derived columns do not dilute it.</p></article>
                    <article className="insight-note"><h2 className="font-semibold">Count groups, not member rows</h2><p className="mt-2 text-300 text-muted-foreground">High: same source within one hosting item. Medium: different items in one workspace. The same source used across different workspaces is intended reuse, not a duplicate violation.</p></article>
                    <article className="insight-note"><h2 className="font-semibold">Coverage is deliberately bounded</h2><p className="mt-2 text-300 text-muted-foreground">Single-hop Warehouse and SparkKafka detection only. Dataflow Gen2 detection, wider real-time wiring and Activator alerts are not presented as live capabilities.</p></article>
                </section>
            </>}
            {page === "Copy evidence" && <EvidenceGrid id="copies" factory={copies} title="Copy evidence and retention" subtitle="Grouped by source shortcut, immediate destination, engine and detection flags. Events are not unique destination tables." />}
            {page === "Inventory" && <EvidenceGrid id="inventory" factory={inventory} title="Observed shortcut inventory" subtitle="Current stored snapshot by workspace, hosting item and source type; not a configured workspace coverage list." />}
            {page === "Duplicates" && <EvidenceGrid id="duplicates" factory={duplicates} title="Redundant shortcut groups" subtitle="One row per duplicate group and source. Member shortcuts are counted separately from groups." />}
            {page === "FAQ" && <MonitoringFaq />}
            <footer className="flex flex-wrap items-center justify-between gap-3 border-t border-border pt-5 text-200 text-muted-foreground">
                <span className="flex items-center gap-2"><Database className="icon-size-200" /> LH_ShortcutMonitoring → SM_ShortcutMonitoring · Fabric SSO · Delegated read-only queries</span>
                {monitoringReportUrl() && <a className="flex items-center gap-1 text-brand underline" href={monitoringReportUrl()} target="_blank" rel="noreferrer">Existing Power BI report <ArrowUpRight className="icon-size-200" /></a>}
            </footer>
        </div>
    </main>;
}

export default function App() {
    const [manager] = useState(() => new InteractionManager({
        semanticModelId: monitoringModelId(),
        fields: {
            Workspace: { table: "DimShortcut", column: "hosting_workspace_name", dataType: "string" },
            Engine: { table: "FactCopyEvent", column: "engine", dataType: "string" },
        },
        components: {
            summary: { kind: "custom", selectableFields: [], sourceEffect: "filter", canFilter: true, canHighlight: false },
            workspace: { kind: "visual", selectableFields: ["Workspace"], canHighlight: true },
            engine: { kind: "visual", selectableFields: ["Engine"], canHighlight: true },
            copies: { kind: "grid", selectableFields: ["Workspace", "Engine"], canFilter: true },
            inventory: { kind: "grid", selectableFields: ["Workspace"], canFilter: true },
            duplicates: { kind: "grid", selectableFields: ["Workspace"], canFilter: true },
        },
    }));
    return <InteractionManagerProvider manager={manager}><Dashboard /></InteractionManagerProvider>;
}
