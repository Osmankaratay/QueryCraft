import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import * as d3 from 'd3';
import {
  AlertTriangle,
  ArrowUpDown,
  CheckCircle2,
  Database,
  Filter,
  GitMerge,
  Info,
  Layers,
  Maximize2,
  Scissors,
  Table2,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { useLocale } from '../i18n/LocaleContext';
import type { QueryAnalysisResult } from '../types';
import { buildQueryPlanGraph, type PlanOperatorCategory, type QueryPlanGraphNode } from '../lib/queryPlanGraph';

interface D3QueryPlanGraphProps {
  analysis: QueryAnalysisResult;
}

const NODE_W = 204;
const NODE_H = 82;
const V_GAP = 108;
const H_GAP = 276;

interface PositionedNode {
  data: QueryPlanGraphNode;
  x: number;
  y: number;
  depth: number;
}

interface PositionedLink {
  id: string;
  sourceNode: QueryPlanGraphNode;
  targetNode: QueryPlanGraphNode;
  pathD: string;
  labelX: number;
  labelY: number;
  rowCount: number | null;
  strokeWidth: number;
}

function getCategoryTheme(category: PlanOperatorCategory, efficiency: QueryPlanGraphNode['efficiency']) {
  if (category === 'scan') {
    if (efficiency === 'optimal') {
      return {
        cardClass:
          'fill-emerald-50/95 stroke-emerald-400 dark:fill-emerald-950/60 dark:stroke-emerald-700',
        headerFillClass: 'fill-emerald-100/90 dark:fill-emerald-900/60',
        badgeTextClass: 'fill-emerald-800 dark:fill-emerald-300',
        dotClass: 'fill-emerald-600 dark:fill-emerald-400',
        pillBg: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/80 dark:text-emerald-300',
      };
    }
    if (efficiency === 'heavy') {
      return {
        cardClass:
          'fill-amber-50/95 stroke-amber-400 dark:fill-amber-950/50 dark:stroke-amber-700',
        headerFillClass: 'fill-amber-100/90 dark:fill-amber-900/50',
        badgeTextClass: 'fill-amber-900 dark:fill-amber-300',
        dotClass: 'fill-amber-600 dark:fill-amber-400',
        pillBg: 'bg-amber-100 text-amber-800 dark:bg-amber-950/80 dark:text-amber-300',
      };
    }
    return {
      cardClass: 'fill-sky-50/95 stroke-sky-300 dark:fill-sky-950/50 dark:stroke-sky-700',
      headerFillClass: 'fill-sky-100/90 dark:fill-sky-900/50',
      badgeTextClass: 'fill-sky-800 dark:fill-sky-300',
      dotClass: 'fill-sky-600 dark:fill-sky-400',
      pillBg: 'bg-sky-100 text-sky-800 dark:bg-sky-950/80 dark:text-sky-300',
    };
  }

  switch (category) {
    case 'join':
      return {
        cardClass:
          'fill-indigo-50/95 stroke-indigo-300 dark:fill-indigo-950/55 dark:stroke-indigo-700',
        headerFillClass: 'fill-indigo-100/90 dark:fill-indigo-900/55',
        badgeTextClass: 'fill-indigo-800 dark:fill-indigo-300',
        dotClass: 'fill-indigo-600 dark:fill-indigo-400',
        pillBg: 'bg-indigo-100 text-indigo-800 dark:bg-indigo-950/80 dark:text-indigo-300',
      };
    case 'filter':
      return {
        cardClass:
          'fill-orange-50/95 stroke-orange-300 dark:fill-orange-950/50 dark:stroke-orange-700',
        headerFillClass: 'fill-orange-100/90 dark:fill-orange-900/50',
        badgeTextClass: 'fill-orange-900 dark:fill-orange-300',
        dotClass: 'fill-orange-600 dark:fill-orange-400',
        pillBg: 'bg-orange-100 text-orange-800 dark:bg-orange-950/80 dark:text-orange-300',
      };
    case 'aggregate':
    case 'window':
      return {
        cardClass: 'fill-teal-50/95 stroke-teal-300 dark:fill-teal-950/50 dark:stroke-teal-700',
        headerFillClass: 'fill-teal-100/90 dark:fill-teal-900/50',
        badgeTextClass: 'fill-teal-800 dark:fill-teal-300',
        dotClass: 'fill-teal-600 dark:fill-teal-400',
        pillBg: 'bg-teal-100 text-teal-800 dark:bg-teal-950/80 dark:text-teal-300',
      };
    default:
      return {
        cardClass: 'fill-white stroke-slate-300 dark:fill-slate-900 dark:stroke-slate-700',
        headerFillClass: 'fill-slate-100 dark:fill-slate-800/90',
        badgeTextClass: 'fill-slate-700 dark:fill-slate-300',
        dotClass: 'fill-slate-500 dark:fill-slate-400',
        pillBg: 'bg-slate-100 text-slate-800 dark:bg-slate-800 dark:text-slate-300',
      };
  }
}

function CategoryIcon({ category, className }: { category: PlanOperatorCategory; className?: string }) {
  switch (category) {
    case 'scan':
      return <Database className={className} />;
    case 'join':
      return <GitMerge className={className} />;
    case 'filter':
      return <Filter className={className} />;
    case 'aggregate':
    case 'window':
      return <Layers className={className} />;
    case 'sort':
      return <ArrowUpDown className={className} />;
    case 'limit':
      return <Scissors className={className} />;
    default:
      return <Table2 className={className} />;
  }
}

function truncateText(text: string, maxLen: number): string {
  const clean = text.replace(/\s+/g, ' ').trim();
  if (clean.length <= maxLen) return clean;
  return `${clean.slice(0, maxLen - 1)}…`;
}

export default function D3QueryPlanGraph({ analysis }: D3QueryPlanGraphProps) {
  const { locale, ui } = useLocale();
  const containerRef = useRef<HTMLDivElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const zoomBehaviorRef = useRef<d3.ZoomBehavior<SVGSVGElement, unknown> | null>(null);
  const zoomLayerRef = useRef<SVGGElement>(null);

  const graphRoot = useMemo(() => buildQueryPlanGraph(analysis, locale), [analysis, locale]);
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null);
  const [zoomPercent, setZoomPercent] = useState<number>(100);
  const [canvasSize, setCanvasSize] = useState<{ width: number; height: number }>({
    width: 800,
    height: 360,
  });

  // Compute D3 tree layout: data flows left (Scan leaves) -> right (Result root)
  const layout = useMemo(() => {
    if (!graphRoot) {
      return {
        nodes: [] as PositionedNode[],
        links: [] as PositionedLink[],
        bounds: { minX: 0, maxX: 300, minY: 0, maxY: 200 },
      };
    }

    const root = d3.hierarchy(graphRoot, (d) => d.children);
    const treeLayout = d3.tree<QueryPlanGraphNode>().nodeSize([V_GAP, H_GAP]);
    const laidOut = treeLayout(root);
    const descendants = laidOut.descendants();

    const maxTreeY = Math.max(0, ...descendants.map((d) => d.y));

    const coordMap = new Map<string, { x: number; y: number }>();
    const positionedNodes: PositionedNode[] = descendants.map((d) => {
      // Reverse horizontal tree coordinate so leaf scans sit on the left and flow right
      const x = maxTreeY - d.y;
      const y = d.x;
      coordMap.set(d.data.id, { x, y });
      return {
        data: d.data,
        x,
        y,
        depth: d.depth,
      };
    });

    const maxRows = Math.max(
      1,
      ...descendants.map((d) => (d.data.rowCount !== null ? d.data.rowCount : 0))
    );

    const linkGenerator = d3
      .linkHorizontal<{ source: [number, number]; target: [number, number] }, [number, number]>()
      .x((p) => p[0])
      .y((p) => p[1]);

    // Data flows from child (left) -> parent (right)
    const positionedLinks: PositionedLink[] = laidOut.links().map((link, idx) => {
      const parentCoord = coordMap.get(link.source.data.id)!;
      const childCoord = coordMap.get(link.target.data.id)!;

      const startPt: [number, number] = [childCoord.x + NODE_W / 2, childCoord.y];
      const endPt: [number, number] = [parentCoord.x - NODE_W / 2 - 4, parentCoord.y];
      const pathD = linkGenerator({ source: startPt, target: endPt }) || '';

      const rowCount = link.target.data.rowCount;
      const strokeWidth =
        rowCount !== null && maxRows > 0
          ? 1.75 + Math.min(2.75, (rowCount / maxRows) * 2.75)
          : 2;

      return {
        id: `link_${idx}_${link.target.data.id}_${link.source.data.id}`,
        sourceNode: link.target.data,
        targetNode: link.source.data,
        pathD,
        labelX: (startPt[0] + endPt[0]) / 2,
        labelY: (startPt[1] + endPt[1]) / 2,
        rowCount,
        strokeWidth,
      };
    });

    const xs = positionedNodes.map((n) => n.x);
    const ys = positionedNodes.map((n) => n.y);
    const minX = Math.min(...xs) - NODE_W / 2 - 36;
    const maxX = Math.max(...xs) + NODE_W / 2 + 36;
    const minY = Math.min(...ys) - NODE_H / 2 - 32;
    const maxY = Math.max(...ys) + NODE_H / 2 + 32;

    return {
      nodes: positionedNodes,
      links: positionedLinks,
      bounds: { minX, maxX, minY, maxY },
    };
  }, [graphRoot]);

  // Select root or first interesting node whenever analysis changes
  useEffect(() => {
    if (layout.nodes.length === 0) {
      setSelectedNodeId(null);
      return;
    }
    const preferred =
      layout.nodes.find((n) => n.data.category === 'filter') ||
      layout.nodes.find((n) => n.data.category === 'join') ||
      layout.nodes[0];
    setSelectedNodeId(preferred.data.id);
  }, [layout.nodes]);

  const selectedNode = useMemo(
    () => layout.nodes.find((n) => n.data.id === selectedNodeId)?.data ?? layout.nodes[0]?.data ?? null,
    [layout.nodes, selectedNodeId]
  );

  // Track container dimensions for accurate fit-to-view
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const updateSize = () => {
      const rect = el.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) {
        setCanvasSize({ width: rect.width, height: rect.height });
      }
    };
    updateSize();
    const observer = new ResizeObserver(updateSize);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const fitToView = useCallback(() => {
    const svgEl = svgRef.current;
    const zoomBehavior = zoomBehaviorRef.current;
    if (!svgEl || !zoomBehavior || layout.nodes.length === 0) return;

    const { minX, maxX, minY, maxY } = layout.bounds;
    const graphW = Math.max(1, maxX - minX);
    const graphH = Math.max(1, maxY - minY);

    const scale = Math.min(1.05, Math.max(0.35, Math.min((canvasSize.width - 32) / graphW, (canvasSize.height - 28) / graphH)));
    const centerX = (minX + maxX) / 2;
    const centerY = (minY + maxY) / 2;

    const tx = canvasSize.width / 2 - centerX * scale;
    const ty = canvasSize.height / 2 - centerY * scale;

    d3.select(svgEl)
      .transition()
      .duration(260)
      .call(zoomBehavior.transform, d3.zoomIdentity.translate(tx, ty).scale(scale));
  }, [canvasSize.height, canvasSize.width, layout.bounds, layout.nodes.length]);

  // Bind D3 zoom & pan behavior
  useEffect(() => {
    const svgEl = svgRef.current;
    const layerEl = zoomLayerRef.current;
    if (!svgEl || !layerEl) return;

    const zoomBehavior = d3
      .zoom<SVGSVGElement, unknown>()
      .scaleExtent([0.3, 2.2])
      .on('zoom', (event) => {
        d3.select(layerEl).attr('transform', event.transform.toString());
        setZoomPercent(Math.round(event.transform.k * 100));
      });

    zoomBehaviorRef.current = zoomBehavior;
    const svgSelection = d3.select(svgEl);
    svgSelection.call(zoomBehavior);

    // Apply initial fit cleanly without flicker
    if (layout.nodes.length > 0) {
      const { minX, maxX, minY, maxY } = layout.bounds;
      const graphW = Math.max(1, maxX - minX);
      const graphH = Math.max(1, maxY - minY);
      const scale = Math.min(
        1.05,
        Math.max(0.35, Math.min((canvasSize.width - 32) / graphW, (canvasSize.height - 28) / graphH))
      );
      const tx = canvasSize.width / 2 - ((minX + maxX) / 2) * scale;
      const ty = canvasSize.height / 2 - ((minY + maxY) / 2) * scale;
      svgSelection.call(zoomBehavior.transform, d3.zoomIdentity.translate(tx, ty).scale(scale));
    }

    return () => {
      svgSelection.on('.zoom', null);
    };
  }, [canvasSize.height, canvasSize.width, layout.bounds, layout.nodes.length]);

  const handleZoomBy = (factor: number) => {
    const svgEl = svgRef.current;
    const zoomBehavior = zoomBehaviorRef.current;
    if (!svgEl || !zoomBehavior) return;
    d3.select(svgEl).transition().duration(180).call(zoomBehavior.scaleBy, factor);
  };

  if (!graphRoot || layout.nodes.length === 0) {
    return (
      <div className="rounded-lg border border-slate-200 dark:border-slate-800 p-6 text-center text-xs text-slate-500 dark:text-slate-400">
        {ui.execution.graphNoTree}
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {/* Graph Toolbar + Legend */}
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
        <div className="flex flex-wrap items-center gap-3 text-[11px] text-slate-600 dark:text-slate-400">
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-xs bg-sky-500 dark:bg-sky-400" />
            {ui.execution.legendTableScan}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-xs bg-emerald-500 dark:bg-emerald-400" />
            {ui.execution.legendIndexSeek}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-xs bg-indigo-500 dark:bg-indigo-400" />
            {ui.execution.legendJoin}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-xs bg-orange-500 dark:bg-orange-400" />
            {ui.execution.legendFilter}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-xs bg-teal-500 dark:bg-teal-400" />
            {ui.execution.legendAggWindow}
          </span>
        </div>

        <div className="flex items-center gap-1">
          <span className="font-mono tabular-nums text-[11px] text-slate-500 dark:text-slate-400 mr-1.5">
            {zoomPercent}%
          </span>
          <button
            type="button"
            onClick={() => handleZoomBy(0.82)}
            title={ui.execution.zoomOut}
            aria-label={ui.execution.zoomOut}
            className="p-1.5 rounded-md border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          >
            <ZoomOut className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={() => handleZoomBy(1.22)}
            title={ui.execution.zoomIn}
            aria-label={ui.execution.zoomIn}
            className="p-1.5 rounded-md border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          >
            <ZoomIn className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={fitToView}
            title={ui.execution.fitView}
            className="px-2 py-1.5 rounded-md border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 text-[11px] font-medium inline-flex items-center gap-1 whitespace-nowrap shrink-0 transition-colors"
          >
            <Maximize2 className="w-3 h-3" />
            {ui.execution.fitView}
          </button>
        </div>
      </div>

      {/* D3 SVG Interactive Canvas */}
      <div
        ref={containerRef}
        className="relative w-full h-[340px] rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950 overflow-hidden select-none"
      >
        {/* Subtle dot grid pattern */}
        <svg
          ref={svgRef}
          className="w-full h-full cursor-grab active:cursor-grabbing"
          role="img"
          aria-label={ui.execution.tabGraph}
        >
          <defs>
            <pattern id="qc-plan-grid" width="20" height="20" patternUnits="userSpaceOnUse">
              <circle
                cx="2"
                cy="2"
                r="0.9"
                className="fill-slate-300/70 dark:fill-slate-800"
              />
            </pattern>
            <marker
              id="qc-flow-arrow"
              viewBox="0 0 10 10"
              refX="8"
              refY="5"
              markerWidth="6"
              markerHeight="6"
              orient="auto-start-reverse"
            >
              <path d="M 0 1 L 10 5 L 0 9 z" className="fill-slate-400 dark:fill-slate-500" />
            </marker>
            <marker
              id="qc-flow-arrow-active"
              viewBox="0 0 10 10"
              refX="8"
              refY="5"
              markerWidth="6"
              markerHeight="6"
              orient="auto-start-reverse"
            >
              <path d="M 0 1 L 10 5 L 0 9 z" className="fill-sky-500 dark:fill-sky-400" />
            </marker>
          </defs>

          <rect width="100%" height="100%" fill="url(#qc-plan-grid)" />

          <g ref={zoomLayerRef}>
            {/* Links (Data flow edges from Scans -> Joins -> Filters -> Result) */}
            {layout.links.map((link) => {
              const isRelatedToSelected =
                selectedNode?.id === link.sourceNode.id || selectedNode?.id === link.targetNode.id;

              return (
                <g key={link.id}>
                  <path
                    d={link.pathD}
                    fill="none"
                    strokeWidth={link.strokeWidth}
                    markerEnd={
                      isRelatedToSelected ? 'url(#qc-flow-arrow-active)' : 'url(#qc-flow-arrow)'
                    }
                    className={
                      isRelatedToSelected
                        ? 'stroke-sky-500 dark:stroke-sky-400 transition-colors'
                        : 'stroke-slate-300 dark:stroke-slate-700 transition-colors'
                    }
                  />
                  {link.rowCount !== null && (
                    <g transform={`translate(${link.labelX}, ${link.labelY})`}>
                      <rect
                        x={-26}
                        y={-10}
                        width={52}
                        height={20}
                        rx={5}
                        className="fill-white/95 stroke-slate-200 dark:fill-slate-900/95 dark:stroke-slate-700"
                        strokeWidth={1}
                      />
                      <text
                        textAnchor="middle"
                        dominantBaseline="central"
                        className="font-mono text-[10px] font-medium fill-slate-700 dark:fill-slate-300"
                      >
                        {link.rowCount.toLocaleString()}r
                      </text>
                    </g>
                  )}
                </g>
              );
            })}

            {/* Operator Nodes */}
            {layout.nodes.map((item) => {
              const { data: node, x, y } = item;
              const isSelected = selectedNode?.id === node.id;
              const theme = getCategoryTheme(node.category, node.efficiency);
              const left = x - NODE_W / 2;
              const top = y - NODE_H / 2;

              return (
                <g
                  key={node.id}
                  transform={`translate(${left}, ${top})`}
                  onClick={() => setSelectedNodeId(node.id)}
                  className="cursor-pointer group"
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      setSelectedNodeId(node.id);
                    }
                  }}
                >
                  <title>{`${node.operatorLabel}: ${node.expression}`}</title>

                  {/* Active selection outer halo */}
                  {isSelected && (
                    <rect
                      x={-3}
                      y={-3}
                      width={NODE_W + 6}
                      height={NODE_H + 6}
                      rx={12}
                      fill="none"
                      strokeWidth={2}
                      className="stroke-sky-500 dark:stroke-sky-400"
                    />
                  )}

                  {/* Card background */}
                  <rect
                    width={NODE_W}
                    height={NODE_H}
                    rx={10}
                    strokeWidth={1.5}
                    className={`${theme.cardClass} transition-colors`}
                  />

                  {/* Header strip */}
                  <path
                    d={`M 0 10 Q 0 0 10 0 L ${NODE_W - 10} 0 Q ${NODE_W} 0 ${NODE_W} 10 L ${NODE_W} 24 L 0 24 Z`}
                    className={theme.headerFillClass}
                  />

                  {/* Status dot */}
                  <circle cx={13} cy={12} r={3.5} className={theme.dotClass} />

                  {/* Operator Badge Text */}
                  <text
                    x={22}
                    y={12.5}
                    dominantBaseline="central"
                    className={`font-mono text-[10px] font-bold tracking-wide ${theme.badgeTextClass}`}
                  >
                    {truncateText(node.operatorLabel, 18)}
                  </text>

                  {/* Row count on top right */}
                  {node.rowCount !== null && (
                    <text
                      x={NODE_W - 10}
                      y={12.5}
                      textAnchor="end"
                      dominantBaseline="central"
                      className="font-mono text-[10px] font-semibold fill-slate-700 dark:fill-slate-200"
                    >
                      {node.rowCount.toLocaleString()} {ui.common.rows}
                    </text>
                  )}

                  {/* Primary Title */}
                  <text
                    x={11}
                    y={41}
                    className="text-[12px] font-semibold fill-slate-900 dark:fill-slate-100"
                  >
                    {truncateText(node.title, 25)}
                  </text>

                  {/* SQL Expression Snippet */}
                  <text
                    x={11}
                    y={60}
                    className="font-mono text-[10.5px] fill-slate-600 dark:fill-slate-400"
                  >
                    {truncateText(node.expression, 27)}
                  </text>

                  {/* Delta indicator if rows changed */}
                  {node.deltaFromPrev !== null && node.deltaFromPrev !== 0 && (
                    <text
                      x={NODE_W - 10}
                      y={72}
                      textAnchor="end"
                      className={`font-mono text-[9.5px] font-medium ${
                        node.deltaFromPrev < 0
                          ? 'fill-amber-700 dark:fill-amber-400'
                          : 'fill-emerald-700 dark:fill-emerald-400'
                      }`}
                    >
                      {node.deltaFromPrev > 0 ? `+${node.deltaFromPrev}` : `${node.deltaFromPrev}`}
                    </text>
                  )}
                </g>
              );
            })}
          </g>
        </svg>

        <div className="pointer-events-none absolute bottom-2 left-2.5 text-[10.5px] text-slate-500 dark:text-slate-400 bg-white/85 dark:bg-slate-900/85 px-2 py-0.5 rounded-md border border-slate-200/80 dark:border-slate-800">
          {ui.execution.graphFooterHint}
        </div>
      </div>

      {/* Selected Node Inspector */}
      {selectedNode && (
        <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-3">
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div className="flex items-start gap-2.5 min-w-0">
              <div
                className={`p-2 rounded-lg shrink-0 ${
                  getCategoryTheme(selectedNode.category, selectedNode.efficiency).pillBg
                }`}
              >
                <CategoryIcon category={selectedNode.category} className="w-4 h-4" />
              </div>
              <div className="min-w-0">
                <div className="text-[11px] font-mono font-semibold text-slate-500 dark:text-slate-400">
                  {selectedNode.operatorLabel}
                  {selectedNode.rowCount !== null
                    ? ` · ${selectedNode.rowCount.toLocaleString()} ${ui.execution.outputRowsSuffix}`
                    : ''}
                  {selectedNode.deltaFromPrev !== null && selectedNode.deltaFromPrev !== 0
                    ? ` (${selectedNode.deltaFromPrev > 0 ? `+${selectedNode.deltaFromPrev}` : selectedNode.deltaFromPrev} ${ui.execution.vsPriorStep})`
                    : ''}
                </div>
                <h4 className="text-sm font-semibold text-slate-900 dark:text-slate-100 mt-0.5">
                  {selectedNode.title}
                </h4>
              </div>
            </div>

            <div className="flex items-center gap-1.5 text-xs font-medium whitespace-nowrap shrink-0">
              {selectedNode.efficiency === 'optimal' ? (
                <>
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                  <span className="text-emerald-700 dark:text-emerald-300">
                    {ui.execution.statusOptimalCost}
                  </span>
                </>
              ) : selectedNode.efficiency === 'heavy' ? (
                <>
                  <AlertTriangle className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
                  <span className="text-amber-800 dark:text-amber-300">
                    {ui.execution.statusHeavyScan}
                  </span>
                </>
              ) : (
                <>
                  <Info className="w-3.5 h-3.5 text-sky-600 dark:text-sky-400" />
                  <span className="text-sky-800 dark:text-sky-300">
                    {ui.execution.statusModerateBuffered}
                  </span>
                </>
              )}
            </div>
          </div>

          <div className="rounded-md bg-slate-100 dark:bg-slate-950 px-3 py-2 font-mono text-xs text-slate-800 dark:text-slate-200 overflow-x-auto">
            {selectedNode.expression}
          </div>

          <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
            {selectedNode.explanation}
          </p>

          {selectedNode.physicalDetail && (
            <div className="text-xs font-mono text-slate-600 dark:text-slate-400 bg-slate-50 dark:bg-slate-800/50 rounded-md px-3 py-1.5 border border-slate-200/80 dark:border-slate-800">
              EXPLAIN QUERY PLAN: {selectedNode.physicalDetail}
            </div>
          )}

          {selectedNode.stage?.isLiveSnapshot && selectedNode.stage.previewColumns.length > 0 && (
            <div className="pt-1">
              <div className="text-[11px] font-medium text-slate-500 dark:text-slate-400 mb-1.5">
                {ui.execution.intermediateSampleTitle}
              </div>
              <div className="overflow-x-auto rounded-md border border-slate-200 dark:border-slate-800">
                <table className="w-full text-left text-xs font-mono tabular-nums">
                  <thead className="bg-slate-50 dark:bg-slate-800/70 text-slate-600 dark:text-slate-300">
                    <tr>
                      {selectedNode.stage.previewColumns.map((col, idx) => (
                        <th
                          key={`${col}_${idx}`}
                          className="px-3 py-1.5 font-medium whitespace-nowrap border-b border-slate-200 dark:border-slate-800"
                        >
                          {col}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
                    {selectedNode.stage.previewRows.length === 0 ? (
                      <tr>
                        <td
                          colSpan={selectedNode.stage.previewColumns.length}
                          className="px-3 py-2.5 text-slate-500 dark:text-slate-400 text-center font-sans"
                        >
                          {ui.execution.zeroRowsExit}
                        </td>
                      </tr>
                    ) : (
                      selectedNode.stage.previewRows.map((row, rIdx) => (
                        <tr key={rIdx} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                          {row.map((cell, cIdx) => (
                            <td
                              key={cIdx}
                              className="px-3 py-1.5 whitespace-nowrap text-slate-800 dark:text-slate-200"
                            >
                              {cell === null ? (
                                <span className="italic text-slate-400 dark:text-slate-500">
                                  NULL
                                </span>
                              ) : (
                                String(cell)
                              )}
                            </td>
                          ))}
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
