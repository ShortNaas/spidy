"use client";

import React, { useMemo, useState } from "react";
import {
  sankey,
  sankeyLinkHorizontal,
  type SankeyNode as D3SankeyNode,
  type SankeyLink as D3SankeyLink,
} from "d3-sankey";
import type { SankeyData, SankeyLink } from "@/lib/queries";
import { useTipDismiss, unlessTouch } from "@/components/viz/useTipDismiss";
import { Tooltip } from "@/components/ui/Tooltip";
import { Skeleton } from "@/components/ui/Skeleton";
import { tokens, sankeyColors } from "@/lib/theme";
import { useContainerWidth } from "@/components/viz/useContainerWidth";

export interface FlowSankeyProps {
  data?: SankeyData;
  loading?: boolean;
  className?: string;
  width?: number;
  height?: number;
  embedded?: boolean;
}

interface CustomNodeExtra {
  name: string;
  category: "referrer" | "landing" | "next";
}

interface CustomLinkExtra {
  value: number;
}

export function FlowSankey({
  data = { nodes: [], links: [] },
  loading = false,
  className = "",
  width = 680,
  height = 360,
  embedded = false,
}: FlowSankeyProps) {
  const [hoveredNode, setHoveredNode] = useState<number | null>(null);
  const [hoveredLink, setHoveredLink] = useState<number | null>(null);
  const [tooltipInfo, setTooltipInfo] = useState<{
    label: string;
    value: string;
    subtext?: string;
    x: number;
    y: number;
  } | null>(null);
  const tipRef = useTipDismiss<HTMLDivElement>(tooltipInfo !== null, () => {
    setHoveredNode(null);
    setHoveredLink(null);
    setTooltipInfo(null);
  });

  const [measureRef, chartWidth] = useContainerWidth<HTMLDivElement>(width);

  // Below 480px there is no room for side label gutters: labels move above their nodes
  const narrow = chartWidth < 480;
  const margin = narrow
    ? { top: 28, right: 4, bottom: 20, left: 4 }
    : { top: 28, right: 128, bottom: 20, left: 128 }; // fits a 17-char label at 11px mono
  const innerWidth = chartWidth - margin.left - margin.right;
  const innerHeight = height - margin.top - margin.bottom;

  // Compute Sankey layout with d3-sankey
  const layout = useMemo(() => {
    if (!data.nodes.length || !data.links.length) {
      return null;
    }

    try {
      const nodesCopy: Array<CustomNodeExtra> = data.nodes.map((n) => ({ ...n }));
      const linksCopy: Array<SankeyLink & CustomLinkExtra> = data.links.map((l) => ({ ...l }));

      const sankeyGenerator = sankey<CustomNodeExtra, CustomLinkExtra>()
        .nodeWidth(16)
        .nodePadding(18)
        .extent([
          [0, 0],
          [innerWidth, innerHeight],
        ]);

      return sankeyGenerator({
        nodes: nodesCopy,
        links: linksCopy,
      });
    } catch (e) {
      console.error("Sankey layout generation error:", e);
      return null;
    }
  }, [data, innerWidth, innerHeight]);

  if (loading) {
    return (
      <div
        className={`flex flex-col items-center justify-center min-h-[360px] ${
          embedded ? "w-full" : "bg-surface border border-border rounded-3xl p-6 sheen"
        } ${className}`}
        aria-busy="true"
        aria-label="Loading visitor flows"
      >
        <div className="w-full flex justify-between px-12 mb-6">
          <Skeleton className="h-4 w-24" />
          <Skeleton className="h-4 w-28" />
          <Skeleton className="h-4 w-24" />
        </div>
        <Skeleton className="w-full h-52 rounded-3xl" />
        <span className="text-data leading-4 text-muted font-mono mt-4">
          Computing user journey pathways...
        </span>
      </div>
    );
  }

  if (!layout || layout.nodes.length === 0 || layout.links.length === 0) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-surface border border-border rounded-3xl p-8 min-h-[360px] text-center sheen ${className}`}
      >
        <span className="text-white text-body leading-5 font-medium mb-1">User Journey Flow</span>
        <span className="text-muted text-data leading-4">
          No multi-step visitor sessions detected in the selected time range.
        </span>
      </div>
    );
  }

  const pathGenerator = sankeyLinkHorizontal();

  // Category color mapping per DESIGN.md:
  function getNodeCategoryColor(category: "referrer" | "landing" | "next"): string {
    if (category === "referrer") return sankeyColors.referrer;
    if (category === "landing") return sankeyColors.landing;
    return sankeyColors.next;
  }

  return (
    <div
      className={
        embedded
          ? `relative flex flex-col w-full ${className}`
          : `relative flex flex-col bg-surface border border-border rounded-3xl p-6 sheen overflow-hidden ${className}`
      }
      ref={tipRef}
      role="region"
      aria-label="Visitor transition pathways sankey flow"
    >
      <div className={`flex flex-wrap items-center ${embedded ? "justify-end" : "justify-between"} gap-3 mb-3`}>
        {!embedded && (
          <div className="flex items-center gap-2">
            <span className="font-sans text-label font-medium text-white">Journey Transitions</span>
            <span className="font-mono text-micro tabular-nums text-muted">
              Referrer → Landing → Next Page
            </span>
          </div>
        )}

        {/* Legend */}
        <div className="flex items-center gap-3 text-micro font-mono text-muted">
          <span className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-white inline-block" /> Referrers
          </span>
          <span className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-accent inline-block" /> Landing
          </span>
          <span className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-positive inline-block" /> Next Action
          </span>
        </div>
      </div>

      {/* Accessible summary */}
      <div className="sr-only">
        Sankey diagram displaying {layout.nodes.length} stages and {layout.links.length} transition pathways connecting incoming referrers, landing pages, and subsequent pages.
      </div>

      <div ref={measureRef} className="w-full">
        <svg
          viewBox={`0 0 ${chartWidth} ${height}`}
          className="w-full h-auto max-h-[420px]"
          role="img"
          aria-label="Sankey diagram showing visitor transitions from referrers through landing pages to next pages"
        >
          <g transform={`translate(${margin.left},${margin.top})`}>
            {/* Links */}
            {layout.links.map((link, idx) => {
              const sourceNode = link.source as D3SankeyNode<CustomNodeExtra, CustomLinkExtra>;
              const targetNode = link.target as D3SankeyNode<CustomNodeExtra, CustomLinkExtra>;
              const pathD =
                pathGenerator(link as D3SankeyLink<CustomNodeExtra, CustomLinkExtra>) || "";

              const sourceIndex = typeof link.source === "object" ? link.source.index : link.source;
              const targetIndex = typeof link.target === "object" ? link.target.index : link.target;

              const isHighlighted =
                hoveredLink === idx || hoveredNode === sourceIndex || hoveredNode === targetIndex;
              const isDimmed = (hoveredNode !== null || hoveredLink !== null) && !isHighlighted;

              return (
                <path
                  key={`link-${idx}`}
                  d={pathD}
                  fill="none"
                  stroke={isHighlighted ? tokens.colors.accent : sankeyColors.link}
                  strokeWidth={Math.max(2, link.width || 1)}
                  strokeOpacity={isHighlighted ? 0.7 : isDimmed ? 0.1 : 0.3}
                  className="transition-all duration-200 cursor-pointer"
                  data-tip
                  onPointerEnter={(e) => {
                    setHoveredLink(idx);
                    const rect = e.currentTarget.getBoundingClientRect();
                    setTooltipInfo({
                      label: `${sourceNode.name} → ${targetNode.name}`,
                      value: `${link.value} sessions`,
                      x: rect.left + rect.width / 2,
                      y: rect.top,
                    });
                  }}
                  onPointerLeave={unlessTouch(() => {
                    setHoveredLink(null);
                    setTooltipInfo(null);
                  })}
                >
                  <title>{`${sourceNode.name} → ${targetNode.name}: ${link.value} sessions`}</title>
                </path>
              );
            })}

            {/* Nodes: 12px-rounded cards with 3px left colored edge */}
            {layout.nodes.map((node, idx) => {
              const x0 = node.x0 ?? 0;
              const x1 = node.x1 ?? 0;
              const y0 = node.y0 ?? 0;
              const y1 = node.y1 ?? 0;
              const nodeHeight = Math.max(8, y1 - y0);

              const activeLink = hoveredLink !== null ? layout.links[hoveredLink] : null;
              const activeSrc = activeLink
                ? typeof activeLink.source === "object"
                  ? activeLink.source.index
                  : activeLink.source
                : null;
              const activeTgt = activeLink
                ? typeof activeLink.target === "object"
                  ? activeLink.target.index
                  : activeLink.target
                : null;

              const isHighlighted =
                hoveredNode === idx ||
                (hoveredLink !== null && (activeSrc === idx || activeTgt === idx));
              const isDimmed = (hoveredNode !== null || hoveredLink !== null) && !isHighlighted;

              const categoryColor = getNodeCategoryColor(node.category);
              const isLeftAligned = x0 < innerWidth / 2;

              return (
                <g
                  key={`node-${idx}`}
                  className="cursor-pointer"
                  opacity={isDimmed ? 0.25 : 1}
                  data-tip
                  onPointerEnter={(e) => {
                    setHoveredNode(idx);
                    const rect = e.currentTarget.getBoundingClientRect();
                    setTooltipInfo({
                      label: `${node.category.toUpperCase()}: ${node.name}`,
                      value: `${node.value} sessions`,
                      x: rect.left + rect.width / 2,
                      y: rect.top,
                    });
                  }}
                  onPointerLeave={unlessTouch(() => {
                    setHoveredNode(null);
                    setTooltipInfo(null);
                  })}
                >
                  {/* Node body: 12px rounded card */}
                  <rect
                    x={x0}
                    y={y0}
                    width={x1 - x0}
                    height={nodeHeight}
                    fill={tokens.colors.raised}
                    stroke={isHighlighted ? tokens.colors.text : tokens.colors.border}
                    strokeWidth={1}
                    rx={6}
                    className="transition-all duration-200"
                  />
                  {/* 3px colored left edge per DESIGN.md (NEXORA flow style) */}
                  <rect
                    x={x0}
                    y={y0}
                    width={3}
                    height={nodeHeight}
                    fill={categoryColor}
                    rx={1.5}
                  />

                  {/* Node Label */}
                  {narrow ? (
                    <NarrowLabel
                      name={node.name}
                      category={node.category}
                      x0={x0}
                      x1={x1}
                      y0={y0}
                      innerWidth={innerWidth}
                      highlighted={isHighlighted}
                    />
                  ) : (
                    <text
                      x={isLeftAligned ? x0 - 8 : x1 + 8}
                      y={(y0 + y1) / 2}
                      dy="0.35em"
                      textAnchor={isLeftAligned ? "end" : "start"}
                      fontSize={11}
                      fontFamily="var(--font-mono, monospace)"
                      fill={isHighlighted ? tokens.colors.text : tokens.colors.muted}
                      className="select-none pointer-events-none transition-colors duration-200"
                    >
                      {node.name.length > 18 ? `${node.name.slice(0, 16)}…` : node.name}
                    </text>
                  )}
                  <title>{`${node.name} (${node.value} sessions)`}</title>
                </g>
              );
            })}
          </g>
        </svg>
      </div>

      {/* Shared Tooltip */}
      {tooltipInfo && (
        <div
          className="fixed pointer-events-none z-50 -translate-x-1/2 -translate-y-full mb-3"
          style={{ left: tooltipInfo.x, top: tooltipInfo.y }}
        >
          <Tooltip
            label={tooltipInfo.label}
            value={tooltipInfo.value}
            subtext={tooltipInfo.subtext}
          />
        </div>
      )}
    </div>
  );
}

const MONO_CHAR_PX = 6.6; // Geist Mono advance width at 11px

function truncate(name: string, maxChars: number): string {
  return name.length > maxChars ? `${name.slice(0, Math.max(1, maxChars - 1))}…` : name;
}

interface NarrowLabelProps {
  name: string;
  category: "referrer" | "landing" | "next";
  x0: number;
  x1: number;
  y0: number;
  innerWidth: number;
  highlighted: boolean;
}

/**
 * Phone layout: label sits in the gap above its node. Referrer and landing labels
 * run right from the node, next-page labels run left; landing and next share the
 * space between their columns, so each gets half of it.
 */
function NarrowLabel({ name, category, x0, x1, y0, innerWidth, highlighted }: NarrowLabelProps) {
  const isLast = category === "next";
  const space = category === "referrer" ? innerWidth / 2 - 12 : innerWidth / 4 - 4;
  return (
    <text
      x={isLast ? x1 : x0}
      y={y0 - 5}
      textAnchor={isLast ? "end" : "start"}
      fontSize={11}
      fontFamily="var(--font-mono, monospace)"
      fill={highlighted ? tokens.colors.text : tokens.colors.muted}
      stroke={tokens.colors.surface}
      strokeWidth={3}
      strokeLinejoin="round"
      paintOrder="stroke"
      className="select-none pointer-events-none transition-colors duration-200"
    >
      {truncate(name, Math.floor(space / MONO_CHAR_PX))}
    </text>
  );
}

export default FlowSankey;
