import { Activity, Code2, PlayCircle } from 'lucide-react';

const FEATURES = [
  {
    icon: PlayCircle,
    title: 'Frame-by-Frame Playback',
    description:
      'Every algorithm precomputes deterministic frames so Step Back, scrub, and seeded Random Pivot replays stay 100% reproducible.',
  },
  {
    icon: Code2,
    title: 'Synced Python Code Trace',
    description:
      'Follow the exact Python implementation highlighted line-by-line in lockstep with every comparison, swap, probe, and visit.',
  },
  {
    icon: Activity,
    title: 'Live Complexity Telemetry',
    description:
      'Track cumulative comparisons, swaps or probes, Load Factor α, tree height, and Big-O bounds in crisp monospace KPI cards.',
  },
];

export function FeatureStrip() {
  return (
    <section id="how-it-works" className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
      <div className="grid grid-cols-1 divide-y divide-white/[0.08] overflow-hidden rounded-xl border border-white/[0.08] bg-[#101114] md:grid-cols-3 md:divide-x md:divide-y-0">
        {FEATURES.map((feat) => {
          const Icon = feat.icon;
          return (
            <div key={feat.title} className="p-6">
              <div className="mb-3 inline-flex h-8 w-8 items-center justify-center rounded-lg border border-white/[0.10] bg-[#14161B] text-[#8B95F2]">
                <Icon className="h-4 w-4" />
              </div>
              <h3 className="text-[14.5px] font-semibold text-[#F7F8F8]">
                {feat.title}
              </h3>
              <p className="mt-1.5 text-[13px] leading-relaxed text-[#8A8F98]">
                {feat.description}
              </p>
            </div>
          );
        })}
      </div>
    </section>
  );
}
