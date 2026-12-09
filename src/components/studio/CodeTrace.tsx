import { Code2 } from 'lucide-react';

interface CodeTraceProps {
  lines: string[];
  activeLine: number; // 1-based
  title: string;
}

export function CodeTrace({ lines, activeLine, title }: CodeTraceProps) {
  return (
    <div className="flex min-h-0 flex-1 flex-col overflow-hidden rounded-lg border border-white/[0.08] bg-[#14161B] shadow-[inset_0_1px_0_rgba(255,255,255,0.06)]">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-white/[0.08] px-3 py-2">
        <div className="flex items-center gap-2">
          <Code2 className="h-3.5 w-3.5 text-[#8B95F2]" />
          <span className="font-mono text-[11px] font-medium text-[#F7F8F8]">
            {title}
          </span>
        </div>
        <span className="rounded bg-white/[0.05] px-1.5 py-0.5 font-mono text-[10px] text-[#7A7F88]">
          Synced Trace · Read-only
        </span>
      </div>

      {/* Code lines */}
      <div className="flex-1 overflow-auto py-2 font-mono text-[12px] leading-[1.65]">
        {lines.map((line, idx) => {
          const lineNumber = idx + 1;
          const isActive = lineNumber === activeLine;
          return (
            <div
              key={lineNumber}
              className={`flex items-start px-3 transition-colors duration-150 ${
                isActive
                  ? 'border-l-2 border-[#5E6AD2] bg-[#5E6AD2]/15 text-[#F7F8F8]'
                  : 'border-l-2 border-transparent text-[#8A8F98]'
              }`}
            >
              <span
                className={`mr-3 w-5 shrink-0 select-none text-right text-[11px] tabular-nums ${
                  isActive ? 'font-semibold text-[#8B95F2]' : 'text-[#7A7F88]'
                }`}
              >
                {lineNumber}
              </span>
              <pre className="whitespace-pre">{line || ' '}</pre>
            </div>
          );
        })}
      </div>
    </div>
  );
}
