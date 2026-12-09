import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import { MODULES, type ModuleId } from '../../types/visualizer';

function ModuleSchematic({ id }: { id: ModuleId }) {
  if (id === 'quick-sort') {
    const bars = [42, 75, 28, 92, 58, 35, 66, 52];
    return (
      <div className="flex h-24 items-end gap-1.5 rounded-lg border border-white/[0.06] bg-[#0B0C0E] p-3">
        {bars.map((h, idx) => (
          <div
            key={idx}
            style={{ height: `${h}%` }}
            className={`flex-1 rounded-t-xs transition-colors duration-200 ${
              idx === 7
                ? 'bg-[#F59E0B]/70 group-hover:bg-[#F59E0B]'
                : idx === 2
                  ? 'bg-[#10B981]/50 group-hover:bg-[#10B981]'
                  : 'bg-[#272A30] group-hover:bg-[#353944]'
            }`}
          />
        ))}
      </div>
    );
  }

  if (id === 'binary-search') {
    const vals = [8, 17, 26, 41, 58, 73, 80];
    return (
      <div className="flex h-24 flex-col justify-center gap-2 rounded-lg border border-white/[0.06] bg-[#0B0C0E] px-3">
        <div className="flex items-center gap-1.5">
          {vals.map((v, idx) => (
            <div
              key={v}
              className={`flex h-9 flex-1 items-center justify-center rounded border font-mono text-[11px] transition-colors duration-200 ${
                idx < 3
                  ? 'border-dashed border-white/[0.07] text-[#7A7F88] opacity-40'
                  : idx === 5
                    ? 'border-[#10B981]/60 bg-[#10B981]/15 text-[#34D399]'
                    : idx === 3
                      ? 'border-[#6366F1]/60 bg-[#6366F1]/15 text-[#A5B4FC]'
                      : 'border-white/[0.10] bg-[#14161B] text-[#8A8F98]'
              }`}
            >
              {v}
            </div>
          ))}
        </div>
        <div className="flex justify-between font-mono text-[10px] text-[#7A7F88]">
          <span>discarded [0..2]</span>
          <span className="text-[#A5B4FC]">lo=3 · mid=5 · hi=6</span>
        </div>
      </div>
    );
  }

  if (id === 'hash-table') {
    const cells = ['77', 'DEL', '55', '20', '26', 'None', '31'];
    return (
      <div className="flex h-24 flex-col justify-center gap-2 rounded-lg border border-white/[0.06] bg-[#0B0C0E] px-3">
        <div className="grid grid-cols-7 gap-1">
          {cells.map((c, idx) => (
            <div
              key={idx}
              className={`flex h-9 items-center justify-center rounded border font-mono text-[10px] ${
                c === 'DEL'
                  ? 'border-dashed border-[#F43F5E]/50 bg-[#F43F5E]/15 text-[#FB7185]'
                  : c === '20'
                    ? 'border-[#10B981]/60 bg-[#10B981]/15 text-[#34D399]'
                    : c === 'None'
                      ? 'border-white/[0.06] text-[#7A7F88]'
                      : 'border-white/[0.10] bg-[#14161B] text-[#F7F8F8]'
              }`}
            >
              {c}
            </div>
          ))}
        </div>
        <div className="flex justify-between font-mono text-[10px] text-[#7A7F88]">
          <span>h(k) = k mod 11</span>
          <span>α = 0.82</span>
        </div>
      </div>
    );
  }

  // BST schematic
  return (
    <div className="flex h-24 items-center justify-center rounded-lg border border-white/[0.06] bg-[#0B0C0E] p-2">
      <svg viewBox="0 0 240 84" className="h-full w-full" aria-hidden="true">
        <line x1="120" y1="18" x2="72" y2="46" stroke="#6366F1" strokeWidth="1.5" />
        <line x1="120" y1="18" x2="168" y2="46" stroke="rgba(255,255,255,0.16)" strokeWidth="1.5" />
        <line x1="72" y1="46" x2="48" y2="70" stroke="rgba(255,255,255,0.16)" strokeWidth="1.5" />
        <line x1="72" y1="46" x2="96" y2="70" stroke="#10B981" strokeWidth="1.5" />
        <line x1="168" y1="46" x2="192" y2="70" stroke="rgba(255,255,255,0.16)" strokeWidth="1.5" />
        {[
          { x: 120, y: 18, v: '8', stroke: '#6366F1' },
          { x: 72, y: 46, v: '3', stroke: '#6366F1' },
          { x: 168, y: 46, v: '10', stroke: 'rgba(255,255,255,0.22)' },
          { x: 48, y: 70, v: '1', stroke: 'rgba(255,255,255,0.22)' },
          { x: 96, y: 70, v: '6', stroke: '#10B981' },
          { x: 192, y: 70, v: '14', stroke: 'rgba(255,255,255,0.22)' },
        ].map((n) => (
          <g key={n.v}>
            <circle cx={n.x} cy={n.y} r="10" fill="#14161B" stroke={n.stroke} strokeWidth="1.4" />
            <text
              x={n.x}
              y={n.y + 3.5}
              textAnchor="middle"
              fill="#F7F8F8"
              fontSize="8.5"
              fontFamily="JetBrains Mono, monospace"
            >
              {n.v}
            </text>
          </g>
        ))}
      </svg>
    </div>
  );
}

export function BentoModules() {
  return (
    <section id="modules" className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
      <div className="mb-8 flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
        <div>
          <span className="font-mono text-[11px] uppercase tracking-wider text-[#8B95F2]">
            Core Modules
          </span>
          <h2 className="mt-1 text-2xl font-semibold text-[#F7F8F8] sm:text-3xl">
            Four foundational algorithms, one precision workspace.
          </h2>
        </div>
        <p className="text-[13px] text-[#8A8F98]">
          Click any module to launch directly into the Studio.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {MODULES.map((mod) => (
          <Link
            key={mod.id}
            to={`/studio/${mod.id}`}
            className="group surface-card flex flex-col justify-between rounded-xl p-5 transition-colors duration-200 hover:border-white/[0.16] hover:bg-[#14161B]"
          >
            <div>
              <div className="mb-4 flex items-start justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="text-[16px] font-semibold text-[#F7F8F8]">
                      {mod.name}
                    </h3>
                    <span className="font-mono text-[11px] text-[#7A7F88]">
                      {mod.category}
                    </span>
                  </div>
                  <p className="mt-1 text-[13px] text-[#8A8F98]">{mod.description}</p>
                </div>

                <div className="flex shrink-0 items-center gap-2">
                  <span className="rounded-md border border-white/[0.10] bg-[#14161B] px-2 py-0.5 font-mono text-[11px] font-medium text-[#8B95F2]">
                    {mod.bigO}
                  </span>
                  <ArrowUpRight className="h-4 w-4 text-[#7A7F88] transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#F7F8F8]" />
                </div>
              </div>

              <ModuleSchematic id={mod.id} />
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}
