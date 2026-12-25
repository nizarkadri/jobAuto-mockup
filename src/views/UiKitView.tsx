import { Check, Download, Inbox, Play, RefreshCw, Search, Terminal, Trash2 } from 'lucide-react';
import {
  Button,
  ChannelPill,
  EmptyState,
  IconButton,
  JobsAppIcon,
  ScoreRing,
  SourceTag,
  StatusPill,
} from '../components/ui';

export function UiKitView({
  onOpenModalDemo,
  onToast,
}: {
  onOpenModalDemo: (tier: 1 | 2 | 3) => void;
  onToast: (title: string, subtitle?: string, tone?: 'success' | 'warning' | 'error' | 'info') => void;
}) {
  const swatches = [
    { name: 'Ink Rail', hex: '#111111' },
    { name: 'Canvas', hex: '#F4F4F1' },
    { name: 'Surface', hex: '#FFFFFF' },
    { name: 'Brand Accent', hex: '#2F5BFF' },
    { name: 'Submitted / Pass', hex: '#1F8A5B' },
    { name: 'Needs You / Alert', hex: '#D14A2B' },
  ];

  return (
    <div className="flex flex-col gap-4">
      <header className="flex items-center gap-2.5">
        <h1 className="m-0 text-[24px] font-bold leading-none tracking-[-0.02em] text-[#121212]">
          UI Kit
        </h1>
        <span className="font-mono text-[11.5px] text-[#68665f]">tokens &amp; icon patterns</span>
      </header>

      {/* Design tokens & typography scale */}
      <section className="flex flex-col gap-4 rounded-[10px] border border-[#e4e3de] bg-white p-5 shadow-[0_1px_2px_rgba(17,17,17,0.04)]">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="m-0 text-[14px] font-semibold text-[#121212]">
            Design Tokens &amp; Typography Scale
          </h3>
          <span className="font-mono text-[11px] text-[#68665f]">
            Plus Jakarta Sans + JetBrains Mono · radii 6 / 10 / 14 / 999px
          </span>
        </div>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-6">
          {swatches.map((s) => (
            <div key={s.hex} className="overflow-hidden rounded-[8px] border border-[#e4e3de] bg-white">
              <div className="h-[36px] border-b border-[#e4e3de]" style={{ backgroundColor: s.hex }} />
              <div className="px-2.5 py-2">
                <div className="text-[11px] font-semibold text-[#121212]">{s.name}</div>
                <div className="font-mono text-[10.5px] text-[#68665f]">{s.hex}</div>
              </div>
            </div>
          ))}
        </div>

        <div className="flex flex-wrap items-end gap-7 border-t border-[#e4e3de] pt-3">
          <div>
            <span className="font-mono text-[10.5px] text-[#68665f]">Page Title · 28/700</span>
            <div className="text-[24px] font-bold tracking-[-0.02em] text-[#121212]">Overview</div>
          </div>
          <div>
            <span className="font-mono text-[10.5px] text-[#68665f]">KPI Value · 28/700</span>
            <div className="text-[24px] font-bold tabular-nums text-[#121212]">$14.82</div>
          </div>
          <div>
            <span className="font-mono text-[10.5px] text-[#68665f]">Card Title · 16/600</span>
            <div className="text-[16px] font-semibold text-[#121212]">Needs your input</div>
          </div>
          <div>
            <span className="font-mono text-[10.5px] text-[#68665f]">Body · 14/400</span>
            <div className="text-[14px] text-[#52514c]">Local-first pipeline queue</div>
          </div>
          <div>
            <span className="font-mono text-[10.5px] text-[#68665f]">Mono ID · 12/400</span>
            <div className="font-mono text-[12px] text-[#121212]">li:4092817 · sha 9f4c</div>
          </div>
        </div>
      </section>

      {/* Interactive Modal & Toast Triggers */}
      <section className="flex flex-col gap-3 rounded-[10px] border border-[#e4e3de] bg-white p-5 shadow-[0_1px_2px_rgba(17,17,17,0.04)]">
        <h3 className="m-0 text-[14px] font-semibold text-[#121212]">
          Interactive Overlays &amp; Notifications Preview
        </h3>
        <div className="flex flex-wrap gap-2">
          <Button variant="secondary" size="sm" onClick={() => onOpenModalDemo(1)}>
            Tier 1 · Simple Confirm
          </Button>
          <Button variant="secondary" size="sm" onClick={() => onOpenModalDemo(2)}>
            Tier 2 · Preview Confirm
          </Button>
          <Button variant="danger-outline" size="sm" onClick={() => onOpenModalDemo(3)}>
            Tier 3 · Type-to-Confirm
          </Button>
          <Button
            variant="secondary"
            size="sm"
            onClick={() =>
              onToast('Saved apply_profile.yaml', 'Backup created · chmod 0600 preserved.', 'success')
            }
          >
            Trigger Success Toast
          </Button>
          <Button
            variant="secondary"
            size="sm"
            onClick={() =>
              onToast('LinkedIn Discover failed (429)', 'Rate limited · retry after cooldown.', 'warning')
            }
          >
            Trigger Warning Toast
          </Button>
        </div>
      </section>

      {/* Buttons, Pills, Score Rings, App Icon */}
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
        <div className="flex flex-col gap-5 rounded-[10px] border border-[#e4e3de] bg-white p-5 shadow-[0_1px_2px_rgba(17,17,17,0.04)]">
          <div className="flex flex-col gap-2">
            <h3 className="m-0 text-[14px] font-semibold text-[#121212]">Icon Actions &amp; Tooltips</h3>
            <div className="flex flex-wrap items-center gap-2">
              <IconButton variant="primary" label="Run pipeline" tooltipSide="top" icon={<Play className="h-3.5 w-3.5" />} />
              <IconButton label="Sync issues" tooltipSide="top" icon={<RefreshCw className="h-3.5 w-3.5" />} />
              <IconButton label="Discover leads" tooltipSide="top" icon={<Search className="h-3.5 w-3.5" />} />
              <IconButton label="Export CSV" tooltipSide="top" icon={<Download className="h-3.5 w-3.5" />} />
              <IconButton variant="ghost" label="View runs" tooltipSide="top" icon={<Terminal className="h-3.5 w-3.5" />} />
              <IconButton variant="danger-outline" label="Wipe all" tooltipSide="top" icon={<Trash2 className="h-3.5 w-3.5" />} />
            </div>
            <div className="mt-1 flex flex-wrap gap-2">
              <Button variant="primary" size="sm">Primary</Button>
              <Button variant="secondary" size="sm">Secondary</Button>
              <Button variant="ghost" size="sm">Ghost</Button>
              <Button variant="danger" size="sm">Danger</Button>
              <Button variant="danger-outline" size="sm">Outline</Button>
            </div>
          </div>

          <div className="flex flex-col gap-2">
            <h3 className="m-0 text-[14px] font-semibold text-[#121212]">
              Status Pills, Channel Pills &amp; Source Tags
            </h3>
            <div className="flex flex-wrap gap-2">
              <StatusPill status="submitted" />
              <StatusPill status="needs" />
              <StatusPill status="manual" />
              <StatusPill status="auto" />
              <StatusPill status="progress" />
              <StatusPill status="closed" />
            </div>
            <div className="flex flex-wrap gap-2">
              <ChannelPill channel="Manual" />
              <ChannelPill channel="Auto" />
              <SourceTag source="LinkedIn" />
              <SourceTag source="ok-job-check" />
              <SourceTag source="Manual" />
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-start justify-between gap-6 rounded-[10px] border border-[#e4e3de] bg-white p-5 shadow-[0_1px_2px_rgba(17,17,17,0.04)]">
          <div className="flex flex-col gap-2">
            <h3 className="m-0 text-[14px] font-semibold text-[#121212]">Score Ring Variants</h3>
            <div className="flex items-center gap-4">
              <div className="text-center">
                <ScoreRing value={92} />
                <div className="mt-1 text-[11px] text-[#68665f]">Pass ≥ 90</div>
              </div>
              <div className="text-center">
                <ScoreRing value={78} />
                <div className="mt-1 text-[11px] text-[#68665f]">Borderline</div>
              </div>
              <div className="text-center">
                <ScoreRing value={61} />
                <div className="mt-1 text-[11px] text-[#68665f]">Below bar</div>
              </div>
            </div>
          </div>

          <div className="flex flex-col gap-2">
            <h3 className="m-0 text-[14px] font-semibold text-[#121212]">
              PWA App Icon (<span className="font-mono">j.</span> SVG)
            </h3>
            <div className="flex items-end gap-3">
              <JobsAppIcon size={64} />
              <JobsAppIcon size={40} />
              <JobsAppIcon size={24} />
              <JobsAppIcon size={16} />
            </div>
            <span className="font-mono text-[11px] text-[#68665f]">#111111 tile · #2f5bff dot</span>
          </div>
        </div>
      </div>

      {/* Empty States */}
      <section className="flex flex-col gap-3 rounded-[10px] border border-[#e4e3de] bg-white p-5 shadow-[0_1px_2px_rgba(17,17,17,0.04)]">
        <h3 className="m-0 text-[14px] font-semibold text-[#121212]">Empty States</h3>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          <EmptyState
            icon={<Check className="h-4 w-4" />}
            title="Nothing needs you"
            description="All active applications are either running smoothly or already submitted."
          />
          <EmptyState
            icon={<Inbox className="h-4 w-4" />}
            title="No pending leads"
            description="Run Discover or Sync Issues to pull fresh openings into Intake."
          />
          <EmptyState
            icon={<Terminal className="h-4 w-4" />}
            title="No recent runs"
            description="Background pipeline jobs and SSE logs will appear here when started."
          />
        </div>
      </section>
    </div>
  );
}
