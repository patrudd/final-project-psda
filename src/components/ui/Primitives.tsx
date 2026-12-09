import type { ReactNode } from 'react';

export function BrandLogo({ size = 20 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      className="shrink-0"
    >
      <rect
        x="2.5"
        y="2.5"
        width="19"
        height="19"
        rx="5"
        stroke="rgba(255,255,255,0.2)"
        strokeWidth="1.25"
        fill="#14161B"
      />
      <path
        d="M7 16L10.5 8L13.5 13.5L17 7.5"
        stroke="#5E6AD2"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="17" cy="7.5" r="1.75" fill="#F7F8F8" />
    </svg>
  );
}

export function Kbd({ children }: { children: ReactNode }) {
  return (
    <kbd className="inline-flex items-center justify-center rounded border border-white/12 bg-[#14161B] px-1.5 py-0.5 font-mono text-[11px] font-medium text-[#8A8F98] shadow-[inset_0_1px_0_rgba(255,255,255,0.05)]">
      {children}
    </kbd>
  );
}
