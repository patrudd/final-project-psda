import { useState } from 'react';
import { Activity, Code2 } from 'lucide-react';
import type { FramePhase, Telemetry } from '../../types/visualizer';
import { CodeTrace } from './CodeTrace';

interface InspectorPanelProps {
  telemetry: Telemetry;
  codeLines: string[];
  activeCodeLine: number;
  codeTitle: string;
  narration: string;
  phase: FramePhase;
}

const PHASE_BADGE: Record<FramePhase, { label: string; className: string }> = {
  init: { label: 'READY', className: 'bg-white/[0.06] text-[#8A8F98] border-white/[0.10]' },
  compare: { label: 'COMPARE', className: 'bg-[#F59E0B]/15 text-[#FBBF24] border-[#F59E0B]/35' },
  swap: { label: 'SWAP', className: 'bg-[#F43F5E]/15 text-[#FB7185] border-[#F43F5E]/35' },
  probe: { label: 'PROBE', className: 'bg-[#6366F1]/15 text-[#A5B4FC] border-[#6366F1]/35' },
  collision: { label: 'COLLISION', className: 'bg-[#F43F5E]/15 text-[#FB7185] border-[#F43F5E]/35' },
  found: { label: 'FOUND', className: 'bg-[#10B981]/15 text-[#34D399] border-[#10B981]/35' },
  not_found: { label: 'NOT FOUND', className: 'bg-[#F43F5E]/15 text-[#FB7185] border-[#F43F5E]/35' },
  sorted: { label: 'LOCKED', className: 'bg-[#10B981]/15 text-[#34D399] border-[#10B981]/35' },
  visit: { label: 'VISIT', className: 'bg-[#10B981]/15 text-[#34D399] border-[#10B981]/35' },
  done: { label: 'COMPLETE', className: 'bg-[#10B981]/15 text-[#34D399] border-[#10B981]/35' },
};

export function InspectorPanel({
  telemetry,
  codeLines,
  activeCodeLine,
  codeTitle,
  narration,
  phase,
}: InspectorPanelProps) {
  // Mobile/Tablet tab switcher (< 1024px)
  const [mobileTab, setMobileTab] = useState<'code' | 'telemetry'>('code');
  const badge = PHASE_BADGE[phase];

  const telemetryGrid = (
    <div className="grid grid-cols-2 gap-2">
      <div className="surface-elevated rounded-lg p-2.5">
        <div className="font-mono text-[11px] text-[#7A7F88]">Comparisons</div>
        <div className="mt-1 font-mono text-lg font-semibold tabular-nums text-[#F7F8F8]">
          {telemetry.comparisons}
        </div>
      </div>
      <div className="surface-elevated rounded-lg p-2.5">
        <div className="font-mono text-[11px] text-[#7A7F88]">
          {telemetry.swapsOrProbesLabel}
        </div>
        <div className="mt-1 font-mono text-lg font-semibold tabular-nums text-[#F7F8F8]">
          {telemetry.swapsOrProbes}
        </div>
      </div>
      <div className="surface-elevated rounded-lg p-2.5">
        <div className="font-mono text-[11px] text-[#7A7F88]">
          {telemetry.metricLabel}
        </div>
        <div className="mt-1 font-mono text-[13px] font-semibold tabular-nums text-[#F7F8F8]">
          {telemetry.metricValue}
        </div>
      </div>
      <div className="surface-elevated rounded-lg p-2.5">
        <div className="font-mono text-[11px] text-[#7A7F88]">Time / Space</div>
        <div className="mt-1 font-mono text-[12px] font-medium text-[#8B95F2]">
          {telemetry.timeComplexity}
        </div>
        <div className="font-mono text-[11px] text-[#8A8F98]">
          {telemetry.spaceComplexity}
        </div>
      </div>
    </div>
  );

  const narrationBox = (
    <div className="surface-elevated rounded-lg px-3 py-2.5">
      <div className="mb-1 flex items-center justify-between">
        <span className="font-mono text-[11px] text-[#7A7F88]">Current Step</span>
        <span
          className={`inline-flex items-center rounded border px-1.5 py-0.5 font-mono text-[10px] font-semibold ${badge.className}`}
        >
          {badge.label}
        </span>
      </div>
      <p className="text-[12.5px] leading-relaxed text-[#F7F8F8]">{narration}</p>
    </div>
  );

  return (
    <aside
      aria-label="Algorithm Inspector"
      className="flex flex-col border-t border-white/[0.08] bg-[#101114] lg:h-full lg:w-[36%] lg:min-w-[330px] lg:max-w-[440px] lg:border-t-0 lg:border-l"
    >
      {/* Mobile/Tablet Tab Header (< 1024px) */}
      <div className="flex items-center gap-1 border-b border-white/[0.08] px-3 py-2 lg:hidden">
        <button
          type="button"
          onClick={() => setMobileTab('code')}
          className={`inline-flex cursor-pointer items-center gap-1.5 rounded-md px-2.5 py-1.5 text-[12px] font-medium transition-colors ${
            mobileTab === 'code'
              ? 'bg-[#5E6AD2]/15 text-[#F7F8F8] ring-1 ring-[#5E6AD2]/40'
              : 'text-[#8A8F98] hover:text-[#F7F8F8]'
          }`}
        >
          <Code2 className="h-3.5 w-3.5" />
          <span>Python Trace</span>
        </button>
        <button
          type="button"
          onClick={() => setMobileTab('telemetry')}
          className={`inline-flex cursor-pointer items-center gap-1.5 rounded-md px-2.5 py-1.5 text-[12px] font-medium transition-colors ${
            mobileTab === 'telemetry'
              ? 'bg-[#5E6AD2]/15 text-[#F7F8F8] ring-1 ring-[#5E6AD2]/40'
              : 'text-[#8A8F98] hover:text-[#F7F8F8]'
          }`}
        >
          <Activity className="h-3.5 w-3.5" />
          <span>Telemetry</span>
        </button>
      </div>

      {/* Desktop full stack */}
      <div className="hidden h-full min-h-0 flex-col gap-3 p-3.5 lg:flex">
        {telemetryGrid}
        {narrationBox}
        <CodeTrace lines={codeLines} activeLine={activeCodeLine} title={codeTitle} />
      </div>

      {/* Tablet/Mobile tabbed content */}
      <div className="flex flex-col gap-3 p-3 lg:hidden">
        {narrationBox}
        {mobileTab === 'telemetry' ? (
          telemetryGrid
        ) : (
          <div className="h-[260px] flex flex-col">
            <CodeTrace lines={codeLines} activeLine={activeCodeLine} title={codeTitle} />
          </div>
        )}
      </div>
    </aside>
  );
}
