import { useEffect, useId, useRef } from "react";
import type { ReactNode } from "react";
import { createTooltip } from "@microsoft/fabric-visuals-core";
import type { TooltipController } from "@microsoft/fabric-visuals-core";
import { useThemeContext } from "@/hooks/theme.context";

interface DescriptionTooltipProps {
    description: string;
    children: ReactNode | ((descriptionId: string) => ReactNode);
    block?: boolean;
    focusable?: boolean;
    className?: string;
}

export function DescriptionTooltip({ description, children, block = false, focusable = true, className = "" }: DescriptionTooltipProps) {
    const owner = useRef<HTMLElement | null>(null);
    const tooltip = useRef<TooltipController | null>(null);
    const hovered = useRef(false);
    const focused = useRef(false);
    const descriptionId = useId();
    const { theme } = useThemeContext();
    const Wrapper = block ? "div" : "span";

    useEffect(() => {
        if (!owner.current) return;
        const controller = createTooltip({ owner: owner.current });
        tooltip.current = controller;
        return () => {
            controller.dispose();
            tooltip.current = null;
        };
    }, []);

    function show() {
        if (!owner.current) return;
        const bounds = owner.current.getBoundingClientRect();
        tooltip.current?.show({
            content: { kind: "text", text: description },
            anchor: { kind: "point", x: bounds.left + Math.min(bounds.width / 2, 120), y: bounds.bottom },
            theme,
        });
    }

    return <Wrapper
        ref={element => { owner.current = element; }}
        className={`description-trigger ${block ? "description-block" : ""} ${className}`}
        tabIndex={focusable ? 0 : undefined}
        aria-describedby={focusable ? descriptionId : undefined}
        onPointerEnter={() => { hovered.current = true; show(); }}
        onPointerLeave={() => { hovered.current = false; if (!focused.current) tooltip.current?.hide(); }}
        onFocus={() => { focused.current = true; show(); }}
        onBlur={event => {
            if (event.relatedTarget instanceof Node && event.currentTarget.contains(event.relatedTarget)) return;
            focused.current = false;
            if (!hovered.current) tooltip.current?.hide();
        }}
        onKeyDown={event => { if (event.key === "Escape") tooltip.current?.hide(); }}
    >
        {typeof children === "function" ? children(descriptionId) : children}
        <span id={descriptionId} className="sr-only">{description}</span>
    </Wrapper>;
}
