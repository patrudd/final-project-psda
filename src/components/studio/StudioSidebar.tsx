import {
  ArrowLeft,
  BarChart3,
  Binary,
  ChevronLeft,
  ChevronRight,
  GitFork,
  Hash,
  X,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { MODULES, type ModuleId } from '../../types/visualizer';
import { BrandLogo } from '../ui/Primitives';

interface StudioSidebarProps {
  activeModule: ModuleId;
  onSelectModule: (id: ModuleId) => void;
  collapsed: boolean;
  onToggleCollapse: () => void;
  presets: Array<{ id: string; label: string }>;
  activePresetId: string;
  onSelectPreset: (presetId: string) => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

const MODULE_ICONS: Record<ModuleId, typeof BarChart3> = {
  'quick-sort': BarChart3,
  'binary-search': Binary,
  'hash-table': Hash,
  bst: GitFork,
};

export function StudioSidebar({
  activeModule,
  onSelectModule,
  collapsed,
  onToggleCollapse,
  presets,
  activePresetId,
  onSelectPreset,
  mobileOpen,
  onCloseMobile,
}: StudioSidebarProps) {
  const renderNavContent = (isCompact: boolean) => (
    <div className="flex h-full flex-col bg-[#101114]">
      {/* Brand header */}
      <div className="flex h-14 items-center justify-between border-b border-white/[0.08] px-3">
        <Link
          to="/"
          className="flex items-center gap-2.5 text-[#F7F8F8] transition-opacity hover:opacity-90"
          aria-label="Back to AlgoTrace Home"
        >
          <BrandLogo size={20} />
          {!isCompact && (
            <span className="text-[13px] font-semibold tracking-[-0.02em]">
              AlgoTrace
            </span>
          )}
        </Link>

        {/* Desktop collapse button */}
        <button
          type="button"
          onClick={onToggleCollapse}
          className="hidden h-7 w-7 cursor-pointer items-center justify-center rounded-md text-[#8A8F98] transition-colors hover:bg-white/[0.06] hover:text-[#F7F8F8] lg:inline-flex"
          aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        >
          {collapsed ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
        </button>

        {/* Mobile close button */}
        {mobileOpen && (
          <button
            type="button"
            onClick={onCloseMobile}
            className="inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-md text-[#8A8F98] hover:bg-white/[0.06] hover:text-[#F7F8F8] md:hidden"
            aria-label="Close navigation menu"
          >
            <X className="h-4 w-4" />
          </button>
        )}
      </div>

      {/* Modules switcher */}
      <div className="flex-1 overflow-y-auto px-2 py-3">
        {!isCompact && (
          <div className="mb-1.5 px-2 font-mono text-[11px] font-medium uppercase tracking-wider text-[#7A7F88]">
            Modules
          </div>
        )}
        <nav aria-label="Algorithm modules" className="space-y-1">
          {MODULES.map((mod) => {
            const Icon = MODULE_ICONS[mod.id];
            const isActive = mod.id === activeModule;
            return (
              <button
                key={mod.id}
                type="button"
                onClick={() => {
                  onSelectModule(mod.id);
                  onCloseMobile();
                }}
                title={isCompact ? `${mod.name} (${mod.weekTag})` : undefined}
                aria-current={isActive ? 'page' : undefined}
                className={`group flex w-full cursor-pointer items-center gap-2.5 rounded-md px-2.5 py-2 text-left text-[13px] transition-colors ${
                  isActive
                    ? 'bg-[#5E6AD2]/15 text-[#F7F8F8] shadow-[inset_0_1px_0_rgba(255,255,255,0.06)] ring-1 ring-[#5E6AD2]/40'
                    : 'text-[#8A8F98] hover:bg-white/[0.04] hover:text-[#F7F8F8]'
                } ${isCompact ? 'justify-center px-0' : ''}`}
              >
                <Icon
                  className={`h-4 w-4 shrink-0 ${
                    isActive ? 'text-[#8B95F2]' : 'text-[#7A7F88] group-hover:text-[#F7F8F8]'
                  }`}
                />
                {!isCompact && (
                  <>
                    <span className="flex-1 truncate font-medium">{mod.shortName}</span>
                    <span className="font-mono text-[11px] text-[#7A7F88]">{mod.weekTag}</span>
                  </>
                )}
              </button>
            );
          })}
        </nav>

        {/* Quick Scenario Presets */}
        {!isCompact && presets.length > 0 && (
          <div className="mt-6">
            <div className="mb-1.5 px-2 font-mono text-[11px] font-medium uppercase tracking-wider text-[#7A7F88]">
              Scenario Presets
            </div>
            <div className="space-y-1">
              {presets.map((preset) => {
                const selected = preset.id === activePresetId;
                return (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => {
                      onSelectPreset(preset.id);
                      onCloseMobile();
                    }}
                    className={`flex w-full cursor-pointer items-center justify-between rounded-md px-2.5 py-1.5 text-left text-[12px] transition-colors ${
                      selected
                        ? 'bg-[#14161B] text-[#F7F8F8] ring-1 ring-white/[0.12]'
                        : 'text-[#8A8F98] hover:bg-white/[0.04] hover:text-[#F7F8F8]'
                    }`}
                  >
                    <span className="truncate">{preset.label}</span>
                    {selected && (
                      <span
                        className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#5E6AD2]"
                        aria-hidden="true"
                      />
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* Back to Home */}
      <div className="border-t border-white/[0.08] p-2">
        <Link
          to="/"
          className={`flex items-center gap-2 rounded-md px-2.5 py-2 text-[12px] font-medium text-[#8A8F98] transition-colors hover:bg-white/[0.04] hover:text-[#F7F8F8] ${
            isCompact ? 'justify-center px-0' : ''
          }`}
          title={isCompact ? 'Back to Home' : undefined}
        >
          <ArrowLeft className="h-3.5 w-3.5 shrink-0" />
          {!isCompact && <span>Back to Home</span>}
        </Link>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop (>= 1024px): 220px collapsible to 60px */}
      <aside
        className={`hidden shrink-0 border-r border-white/[0.08] transition-[width] duration-200 lg:block ${
          collapsed ? 'w-[60px]' : 'w-[220px]'
        }`}
      >
        {renderNavContent(collapsed)}
      </aside>

      {/* Tablet (768px - 1023px): automatic icon-only rail (56px) */}
      <aside className="hidden w-[56px] shrink-0 border-r border-white/[0.08] md:block lg:hidden">
        {renderNavContent(true)}
      </aside>

      {/* Mobile (< 768px): slide-over drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex md:hidden" role="dialog" aria-modal="true">
          <div
            className="fixed inset-0 bg-black/70 backdrop-blur-xs"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <div className="relative z-10 w-[248px] max-w-[80vw] border-r border-white/[0.08] shadow-2xl">
            {renderNavContent(false)}
          </div>
        </div>
      )}
    </>
  );
}
