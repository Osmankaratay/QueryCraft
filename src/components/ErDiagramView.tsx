import { useEffect, useMemo, useRef, useState } from 'react';
import * as d3 from 'd3';
import { Maximize2, ZoomIn, ZoomOut } from 'lucide-react';
import { useLocale } from '../i18n/LocaleContext';
import type { DatasetDefinition } from '../types';

interface ErDiagramViewProps {
  dataset: DatasetDefinition;
  onInsertToken?: (token: string) => void;
  highlightedTable?: string;
}

interface TableNodeLayout {
  name: string;
  x: number;
  y: number;
  width: number;
  height: number;
  columns: DatasetDefinition['tables'][number]['columns'];
}

interface FkEdge {
  id: string;
  fromTable: string;
  fromCol: string;
  toTable: string;
  toCol: string;
  x1: number;
  y1: number;
  x2: number;
  y2: number;
}

const CARD_WIDTH = 220;
const HEADER_HEIGHT = 32;
const ROW_HEIGHT = 24;
const COL_GAP = 86;
const ROW_GAP = 48;
const PADDING = 32;

export default function ErDiagramView({
  dataset,
  onInsertToken,
  highlightedTable,
}: ErDiagramViewProps) {
  const { isTr } = useLocale();
  const svgRef = useRef<SVGSVGElement | null>(null);
  const gRef = useRef<SVGGElement | null>(null);
  const zoomBehaviorRef = useRef<d3.ZoomBehavior<SVGSVGElement, unknown> | null>(null);
  const [hoveredTable, setHoveredTable] = useState<string | null>(null);

  const { nodes, edges, canvasWidth, canvasHeight } = useMemo(() => {
    const tables = dataset.tables;
    const colsPerRow = tables.length <= 2 ? tables.length : tables.length <= 4 ? 2 : 3;

    // Group into rows and compute max height per row for clean alignment
    const rowHeights: number[] = [];
    tables.forEach((t, idx) => {
      const row = Math.floor(idx / colsPerRow);
      const h = HEADER_HEIGHT + t.columns.length * ROW_HEIGHT + 8;
      rowHeights[row] = Math.max(rowHeights[row] ?? 0, h);
    });

    const rowYOffsets: number[] = [];
    let currentY = PADDING;
    for (let r = 0; r < rowHeights.length; r++) {
      rowYOffsets[r] = currentY;
      currentY += rowHeights[r] + ROW_GAP;
    }

    const nodeMap = new Map<string, TableNodeLayout>();
    const layoutNodes: TableNodeLayout[] = tables.map((t, idx) => {
      const col = idx % colsPerRow;
      const row = Math.floor(idx / colsPerRow);
      const height = HEADER_HEIGHT + t.columns.length * ROW_HEIGHT + 8;
      const node: TableNodeLayout = {
        name: t.name,
        x: PADDING + col * (CARD_WIDTH + COL_GAP),
        y: rowYOffsets[row],
        width: CARD_WIDTH,
        height,
        columns: t.columns,
      };
      nodeMap.set(t.name, node);
      return node;
    });

    const layoutEdges: FkEdge[] = [];
    for (const table of tables) {
      const fromNode = nodeMap.get(table.name);
      if (!fromNode) continue;
      table.columns.forEach((col, fromIdx) => {
        if (!col.foreignKey) return;
        const toNode = nodeMap.get(col.foreignKey.table);
        if (!toNode) return;
        const toIdx = Math.max(
          0,
          toNode.columns.findIndex((c) => c.name === col.foreignKey!.column)
        );
        const y1 = fromNode.y + HEADER_HEIGHT + fromIdx * ROW_HEIGHT + ROW_HEIGHT / 2;
        const y2 = toNode.y + HEADER_HEIGHT + toIdx * ROW_HEIGHT + ROW_HEIGHT / 2;

        // Connect closest horizontal sides
        const fromCenterX = fromNode.x + fromNode.width / 2;
        const toCenterX = toNode.x + toNode.width / 2;
        let x1 = fromNode.x + fromNode.width;
        let x2 = toNode.x;
        if (fromCenterX > toCenterX) {
          x1 = fromNode.x;
          x2 = toNode.x + toNode.width;
        } else if (fromNode.name === toNode.name) {
          x1 = fromNode.x + fromNode.width;
          x2 = toNode.x + toNode.width;
        }

        layoutEdges.push({
          id: `${table.name}.${col.name}->${col.foreignKey.table}.${col.foreignKey.column}`,
          fromTable: table.name,
          fromCol: col.name,
          toTable: col.foreignKey.table,
          toCol: col.foreignKey.column,
          x1,
          y1,
          x2,
          y2,
        });
      });
    }

    const totalW = Math.max(
      560,
      PADDING * 2 + colsPerRow * CARD_WIDTH + Math.max(0, colsPerRow - 1) * COL_GAP
    );
    const totalH = Math.max(340, currentY - ROW_GAP + PADDING);

    return {
      nodes: layoutNodes,
      edges: layoutEdges,
      canvasWidth: totalW,
      canvasHeight: totalH,
    };
  }, [dataset]);

  useEffect(() => {
    if (!svgRef.current || !gRef.current) return;
    const svg = d3.select(svgRef.current);
    const g = d3.select(gRef.current);

    const zoom = d3
      .zoom<SVGSVGElement, unknown>()
      .scaleExtent([0.45, 2.2])
      .on('zoom', (event) => {
        g.attr('transform', event.transform.toString());
      });

    zoomBehaviorRef.current = zoom;
    svg.call(zoom);
    svg.call(zoom.transform, d3.zoomIdentity);

    return () => {
      svg.on('.zoom', null);
    };
  }, [dataset.id]);

  const handleZoom = (factor: number) => {
    if (!svgRef.current || !zoomBehaviorRef.current) return;
    d3.select(svgRef.current).transition().duration(180).call(zoomBehaviorRef.current.scaleBy, factor);
  };

  const handleResetZoom = () => {
    if (!svgRef.current || !zoomBehaviorRef.current) return;
    d3.select(svgRef.current)
      .transition()
      .duration(220)
      .call(zoomBehaviorRef.current.transform, d3.zoomIdentity);
  };

  const activeTable = hoveredTable ?? highlightedTable ?? null;

  return (
    <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60 overflow-hidden">
      <div className="px-3 py-2 border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-3 text-[11px] text-slate-600 dark:text-slate-400">
          <span className="inline-flex items-center gap-1">
            <span className="inline-block w-2 h-2 rounded-full bg-amber-500" />
            PK
          </span>
          <span className="inline-flex items-center gap-1">
            <span className="inline-block w-2 h-2 rounded-full bg-sky-500" />
            FK
          </span>
          <span className="hidden sm:inline text-slate-400">·</span>
          <span className="hidden sm:inline">
            {isTr
              ? 'Sürükleyerek kaydırın, tabloya/sütuna tıklayarak editöre ekleyin'
              : 'Drag to pan · Click any table or column to insert into editor'}
          </span>
        </div>

        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => handleZoom(1.2)}
            title={isTr ? 'Yakınlaştır' : 'Zoom in'}
            className="p-1 rounded border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            <ZoomIn className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={() => handleZoom(0.84)}
            title={isTr ? 'Uzaklaştır' : 'Zoom out'}
            className="p-1 rounded border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            <ZoomOut className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={handleResetZoom}
            title={isTr ? 'Görünümü Sıfırla' : 'Reset View'}
            className="p-1 rounded border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            <Maximize2 className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      <div className="w-full h-[380px] overflow-hidden cursor-grab active:cursor-grabbing">
        <svg
          ref={svgRef}
          viewBox={`0 0 ${canvasWidth} ${canvasHeight}`}
          className="w-full h-full select-none"
        >
          <defs>
            <marker
              id="er-arrow"
              viewBox="0 0 10 10"
              refX="8"
              refY="5"
              markerWidth="6"
              markerHeight="6"
              orient="auto-start-reverse"
            >
              <path d="M 0 1 L 10 5 L 0 9 z" fill="#0284c7" />
            </marker>
            <marker
              id="er-arrow-muted"
              viewBox="0 0 10 10"
              refX="8"
              refY="5"
              markerWidth="6"
              markerHeight="6"
              orient="auto-start-reverse"
            >
              <path d="M 0 1 L 10 5 L 0 9 z" fill="#94a3b8" />
            </marker>
          </defs>

          <g ref={gRef}>
            {/* Relationship Curves */}
            {edges.map((edge) => {
              const isRelated =
                !activeTable ||
                edge.fromTable === activeTable ||
                edge.toTable === activeTable;
              const dx = Math.max(40, Math.abs(edge.x2 - edge.x1) * 0.45);
              const c1x = edge.x1 <= edge.x2 ? edge.x1 + dx : edge.x1 - dx;
              const c2x = edge.x1 <= edge.x2 ? edge.x2 - dx : edge.x2 + dx;
              const pathD =
                edge.fromTable === edge.toTable
                  ? `M ${edge.x1} ${edge.y1} C ${edge.x1 + 52} ${edge.y1 - 24}, ${edge.x2 + 52} ${edge.y2 + 24}, ${edge.x2} ${edge.y2}`
                  : `M ${edge.x1} ${edge.y1} C ${c1x} ${edge.y1}, ${c2x} ${edge.y2}, ${edge.x2} ${edge.y2}`;

              return (
                <path
                  key={edge.id}
                  d={pathD}
                  fill="none"
                  stroke={isRelated ? '#0284c7' : '#94a3b8'}
                  strokeWidth={isRelated ? 2 : 1.25}
                  strokeOpacity={isRelated ? 0.9 : 0.35}
                  markerEnd={isRelated ? 'url(#er-arrow)' : 'url(#er-arrow-muted)'}
                >
                  <title>{`${edge.fromTable}.${edge.fromCol} → ${edge.toTable}.${edge.toCol}`}</title>
                </path>
              );
            })}

            {/* Table Cards */}
            {nodes.map((node) => {
              const isHighlighted =
                node.name === activeTable || node.name === highlightedTable;
              return (
                <g
                  key={node.name}
                  transform={`translate(${node.x}, ${node.y})`}
                  onMouseEnter={() => setHoveredTable(node.name)}
                  onMouseLeave={() => setHoveredTable(null)}
                >
                  <rect
                    width={node.width}
                    height={node.height}
                    rx={8}
                    className={`fill-white dark:fill-slate-900 ${
                      isHighlighted
                        ? 'stroke-sky-500 dark:stroke-sky-400'
                        : 'stroke-slate-300 dark:stroke-slate-700'
                    }`}
                    strokeWidth={isHighlighted ? 2 : 1}
                  />
                  <rect
                    width={node.width}
                    height={HEADER_HEIGHT}
                    rx={8}
                    className={
                      isHighlighted
                        ? 'fill-sky-600 dark:fill-sky-700'
                        : 'fill-slate-800 dark:fill-slate-800'
                    }
                  />
                  <rect
                    y={HEADER_HEIGHT - 8}
                    width={node.width}
                    height={8}
                    className={
                      isHighlighted
                        ? 'fill-sky-600 dark:fill-sky-700'
                        : 'fill-slate-800 dark:fill-slate-800'
                    }
                  />
                  <text
                    x={12}
                    y={20}
                    onClick={() => onInsertToken?.(node.name)}
                    className="fill-white font-mono text-[12px] font-semibold cursor-pointer"
                  >
                    {node.name}
                  </text>
                  <text
                    x={node.width - 10}
                    y={20}
                    textAnchor="end"
                    className="fill-slate-300 font-mono text-[10px]"
                  >
                    {node.columns.length} cols
                  </text>

                  {node.columns.map((col, cIdx) => {
                    const rowY = HEADER_HEIGHT + cIdx * ROW_HEIGHT;
                    return (
                      <g
                        key={col.name}
                        transform={`translate(0, ${rowY})`}
                        onClick={() => onInsertToken?.(col.name)}
                        className="cursor-pointer"
                      >
                        <rect
                          x={1}
                          y={0}
                          width={node.width - 2}
                          height={ROW_HEIGHT}
                          className="fill-transparent hover:fill-sky-50 dark:hover:fill-sky-950/40"
                        />
                        {col.isPrimaryKey && (
                          <circle cx={12} cy={ROW_HEIGHT / 2} r={3.5} fill="#f59e0b" />
                        )}
                        {!col.isPrimaryKey && col.foreignKey && (
                          <circle cx={12} cy={ROW_HEIGHT / 2} r={3.5} fill="#0ea5e9" />
                        )}
                        <text
                          x={col.isPrimaryKey || col.foreignKey ? 22 : 12}
                          y={16}
                          className="fill-slate-800 dark:fill-slate-200 font-mono text-[11px]"
                        >
                          {col.name.length > 18 ? `${col.name.slice(0, 17)}…` : col.name}
                        </text>
                        <text
                          x={node.width - 10}
                          y={16}
                          textAnchor="end"
                          className="fill-slate-400 dark:fill-slate-500 font-mono text-[10px]"
                        >
                          {col.type}
                        </text>
                      </g>
                    );
                  })}
                </g>
              );
            })}
          </g>
        </svg>
      </div>
    </div>
  );
}
