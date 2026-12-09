import { useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import type { BstState } from '../../../types/visualizer';
import { shortTrackTitle, type SpotifyTrack } from '../../../types/spotify';
import { TrackDetailBar } from '../TrackDetailBar';

interface BstCanvasProps {
  state: BstState;
}

export function BstCanvas({ state }: BstCanvasProps) {
  const prefersReduced = useReducedMotion();
  const [inspected, setInspected] = useState<SpotifyTrack | null>(null);

  const {
    nodes,
    operation,
    activeNodeId,
    pathNodeIds,
    visitedOrder,
    visitedTracks,
    visitedNodeIds,
    queueValues,
  } = state;

  const nodeMap = new Map(nodes.map((n) => [n.id, n]));
  const pathSet = new Set(pathNodeIds);
  const visitedRank = new Map<number, number>();
  visitedNodeIds.forEach((id, idx) => visitedRank.set(id, idx + 1));

  const hasTrackData = nodes.some((n) => Boolean(n.track));
  const activeAutoTrack =
    activeNodeId !== null ? nodeMap.get(activeNodeId)?.track ?? null : null;

  const edges: Array<{ from: number; to: number; x1: number; y1: number; x2: number; y2: number }> = [];
  for (const n of nodes) {
    if (n.leftId !== null) {
      const child = nodeMap.get(n.leftId);
      if (child) edges.push({ from: n.id, to: child.id, x1: n.x, y1: n.y, x2: child.x, y2: child.y });
    }
    if (n.rightId !== null) {
      const child = nodeMap.get(n.rightId);
      if (child) edges.push({ from: n.id, to: child.id, x1: n.x, y1: n.y, x2: child.x, y2: child.y });
    }
  }

  return (
    <div className="flex h-full w-full flex-col justify-between gap-2.5">
      {/* Legend */}
      <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#8A8F98]">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5">
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-[#272A30] ring-1 ring-white/20" />
            Unvisited
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-[#6366F1]" />
            Search Path
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-[#F59E0B]" />
            Active Node
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-[#10B981]" />
            Visited / Found (#order)
          </span>
        </div>

        {operation === 'levelorder' && (
          <div className="flex items-center gap-1.5 rounded-md border border-white/[0.08] bg-[#14161B] px-2.5 py-1 font-mono text-[11px]">
            <span className="text-[#7A7F88]">FIFO Queue:</span>
            <span className="text-[#A5B4FC]">
              [{queueValues.length > 0 ? queueValues.join(', ') : 'empty'}]
            </span>
          </div>
        )}
      </div>

      {/* SVG Tree Stage */}
      <div className="relative flex min-h-[235px] flex-1 items-center justify-center overflow-hidden rounded-lg border border-white/[0.06] bg-[#0B0C0E]/70">
        {nodes.length === 0 ? (
          <p className="font-mono text-[12px] text-[#7A7F88]">
            Empty BST — insert a key or pick a preset.
          </p>
        ) : (
          <svg
            viewBox="0 0 900 430"
            className="h-full max-h-[340px] w-full"
            role="img"
            aria-label="Binary Search Tree visualization"
          >
            {/* Edges */}
            {edges.map((e) => {
              const isHighlighted = pathSet.has(e.from) && pathSet.has(e.to);
              return (
                <line
                  key={`${e.from}-${e.to}`}
                  x1={e.x1}
                  y1={e.y1}
                  x2={e.x2}
                  y2={e.y2}
                  stroke={isHighlighted ? '#6366F1' : 'rgba(255,255,255,0.14)'}
                  strokeWidth={isHighlighted ? 2.5 : 1.5}
                />
              );
            })}

            {/* Nodes */}
            {nodes.map((node) => {
              const isActive = node.id === activeNodeId;
              const isVisited = visitedRank.has(node.id);
              const isOnPath = pathSet.has(node.id);
              const rank = visitedRank.get(node.id);

              let fill = '#14161B';
              let stroke = 'rgba(255,255,255,0.22)';
              if (isActive) {
                fill = 'rgba(245, 158, 11, 0.25)';
                stroke = '#F59E0B';
              } else if (isVisited) {
                fill = 'rgba(16, 185, 129, 0.22)';
                stroke = '#10B981';
              } else if (isOnPath) {
                fill = 'rgba(99, 102, 241, 0.22)';
                stroke = '#6366F1';
              }

              return (
                <motion.g
                  key={node.id}
                  tabIndex={node.track ? 0 : undefined}
                  role={node.track ? 'button' : undefined}
                  aria-label={
                    node.track
                      ? `${node.track.name} by ${node.track.artist}, popularity ${node.value}`
                      : `Node ${node.value}`
                  }
                  onClick={() => node.track && setInspected(node.track)}
                  onFocus={() => node.track && setInspected(node.track)}
                  onKeyDown={(e) => {
                    if ((e.key === 'Enter' || e.key === ' ') && node.track) {
                      e.preventDefault();
                      setInspected(node.track);
                    }
                  }}
                  initial={prefersReduced ? false : { opacity: 0, scale: 0.85 }}
                  animate={{ opacity: 1, scale: isActive ? 1.1 : 1 }}
                  transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                  style={{
                    transformOrigin: `${node.x}px ${node.y}px`,
                    cursor: node.track ? 'pointer' : 'default',
                  }}
                >
                  <circle
                    cx={node.x}
                    cy={node.y}
                    r={21}
                    fill={fill}
                    stroke={stroke}
                    strokeWidth={isActive ? 2.5 : 1.75}
                  />
                  <text
                    x={node.x}
                    y={node.y + 5}
                    textAnchor="middle"
                    fill="#F7F8F8"
                    fontSize="13.5"
                    fontWeight="600"
                    fontFamily="JetBrains Mono, monospace"
                  >
                    {node.value}
                  </text>

                  {/* Track short title under circle */}
                  {node.track && (
                    <text
                      x={node.x}
                      y={node.y + 34}
                      textAnchor="middle"
                      fill="#8A8F98"
                      fontSize="10.5"
                      fontFamily="Inter, sans-serif"
                    >
                      {shortTrackTitle(node.track.name, 13)}
                    </text>
                  )}

                  {/* Non-color visit order badge (#1, #2, ...) */}
                  {rank !== undefined && (
                    <g transform={`translate(${node.x + 17}, ${node.y - 17})`}>
                      <rect x="-11" y="-9" width="22" height="16" rx="4" fill="#10B981" />
                      <text
                        x="0"
                        y="2"
                        textAnchor="middle"
                        fill="#08090A"
                        fontSize="10"
                        fontWeight="700"
                        fontFamily="JetBrains Mono, monospace"
                      >
                        #{rank}
                      </text>
                    </g>
                  )}
                </motion.g>
              );
            })}
          </svg>
        )}
      </div>

      {hasTrackData && (
        <TrackDetailBar
          track={inspected ?? activeAutoTrack}
          hint="Click or focus any BST node to inspect full Spotify track metadata"
        />
      )}

      {/* Live Output Sequence Chips (nowrap per chip, flex-wrap container) */}
      <div className="flex min-h-[38px] flex-wrap items-center gap-1.5 rounded-lg border border-white/[0.08] bg-[#14161B] px-3 py-2">
        <span className="mr-1 shrink-0 font-mono text-[11px] text-[#7A7F88]">
          {operation === 'insert' || operation === 'search' ? 'Path:' : 'Output:'}
        </span>
        {visitedOrder.length > 0 ? (
          visitedOrder.map((val, i) => {
            const tr = visitedTracks?.[i] ?? null;
            return (
              <span
                key={`${val}-${i}`}
                className="inline-flex max-w-[180px] items-center gap-1 rounded border border-[#10B981]/35 bg-[#10B981]/15 px-2 py-0.5 font-mono text-[11px] font-medium text-[#34D399]"
              >
                <span className="shrink-0 text-[9px] text-[#10B981]/80">#{i + 1}</span>
                {tr ? (
                  <>
                    <span className="min-w-0 truncate whitespace-nowrap text-[#F7F8F8]">
                      {shortTrackTitle(tr.name, 14)}
                    </span>
                    <span className="shrink-0 text-[10px]">({val})</span>
                  </>
                ) : (
                  <span className="whitespace-nowrap">{val}</span>
                )}
              </span>
            );
          })
        ) : (
          <span className="font-mono text-[11px] text-[#7A7F88]">
            {operation === 'insert' || operation === 'search'
              ? state.pathNodeIds
                  .map((id) => nodeMap.get(id)?.value)
                  .filter((v) => v !== undefined)
                  .join(' → ') || 'Press Play or Step Forward'
              : 'Press Play or Step Forward to trace traversal'}
          </span>
        )}
      </div>
    </div>
  );
}
