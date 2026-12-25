import { useEffect, useRef } from 'react';
import { Terminal, X } from 'lucide-react';
import { PipelineRun } from '../types';
import { Button, EmptyState, RunStatusPill } from './ui';

export function RunsDrawer({
  open,
  onClose,
  runs,
  onCancelRun,
  onRetryRun,
}: {
  open: boolean;
  onClose: () => void;
  runs: PipelineRun[];
  onCancelRun: (id: string) => void;
  onRetryRun: (run: PipelineRun) => void;
}) {
  const endRef = useRef<HTMLDivElement>(null);
  const activeRuns = runs.filter((r) => r.status === 'RUNNING');
  const pastRuns = runs.filter((r) => r.status !== 'RUNNING');

  useEffect(() => {
    if (open) {
      endRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [open, activeRuns.map((r) => r.logs.length).join(',')]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div
        className="animate-fade-in fixed inset-0 bg-black/25 backdrop-blur-[1px]"
        onClick={onClose}
        aria-hidden="true"
      />
      <aside
        role="dialog"
        aria-label="Background runs"
        className="animate-slide-right relative z-10 flex h-full w-full max-w-[440px] flex-col border-l border-[#cfcdc6] bg-white shadow-[-8px_0_30px_rgba(17,17,17,0.12)]"
      >
        <div className="flex items-center justify-between border-b border-[#e4e3de] px-5 py-4">
          <div className="flex items-center gap-2">
            <h2 className="m-0 text-[16px] font-semibold tracking-[-0.01em] text-[#121212]">Runs</h2>
            <span className="inline-flex h-[20px] items-center rounded-full bg-[#2f5bff]/10 px-2 text-[11px] font-semibold text-[#1e42c5]">
              {activeRuns.length} active
            </span>
          </div>
          <Button variant="ghost" size="sm" onClick={onClose} aria-label="Close drawer" className="w-[28px] px-0">
            <X className="h-4 w-4" />
          </Button>
        </div>

        <div className="flex flex-1 flex-col gap-4 overflow-y-auto px-5 py-4 thin-scroll">
          {activeRuns.map((run) => (
            <div
              key={run.id}
              className="flex flex-col gap-2.5 rounded-[10px] border border-[#c8d5ff] bg-[#f8faff] p-4"
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex min-w-0 items-center gap-2">
                  <span className="pulse-live h-2 w-2 shrink-0 rounded-full" />
                  <strong className="truncate text-[13px] font-semibold text-[#121212]">{run.label}</strong>
                </div>
                <Button variant="secondary" size="sm" onClick={() => onCancelRun(run.id)}>
                  Cancel
                </Button>
              </div>
              <div className="flex items-center justify-between font-mono text-[11px] text-[#68665f]">
                <span>
                  {run.id} · elapsed {run.elapsed}
                </span>
                <span>SSE stream active</span>
              </div>
              <div className="overflow-hidden rounded-[8px] border border-[#262624] bg-[#141413] font-mono text-[11.5px] leading-relaxed text-[#e9e8e3]">
                <div className="flex items-center justify-between border-b border-[#2c2c29] bg-[#1d1d1b] px-3 py-1.5 text-[11px] text-[#a7a6a0]">
                  <span>live stdout</span>
                  <span>Auto-scroll on</span>
                </div>
                <div className="max-h-[180px] overflow-y-auto px-3 py-2.5 thin-scroll dark-scroll">
                  {run.logs.map((line, i) => (
                    <div
                      key={i}
                      className={
                        line.includes('ERROR')
                          ? 'text-[#f08069]'
                          : line.includes('WARN')
                            ? 'text-[#e9b963]'
                            : line.includes('DONE') || line.includes('found') || line.includes('OK')
                              ? 'text-[#5ed09b]'
                              : 'text-[#e9e8e3]'
                      }
                    >
                      {line}
                    </div>
                  ))}
                  <div ref={endRef} />
                </div>
              </div>
            </div>
          ))}

          {activeRuns.length === 0 && pastRuns.length === 0 ? (
            <EmptyState
              icon={<Terminal className="h-4 w-4" />}
              title="No recent runs"
              description="Background pipeline jobs and live log streams will appear here when started."
            />
          ) : null}

          <div className="mt-1 text-[11px] font-semibold uppercase tracking-[0.06em] text-[#68665f]">
            Recent Runs
          </div>

          <div className="flex flex-col gap-2">
            {pastRuns.map((run) => (
              <div key={run.id} className="rounded-[10px] border border-[#e4e3de] bg-white px-3.5 py-2.5">
                <div className="flex items-center justify-between gap-2">
                  <strong className="truncate text-[13px] font-semibold text-[#121212]">{run.label}</strong>
                  <RunStatusPill status={run.status} />
                </div>
                <div className="mt-1.5 flex items-center justify-between gap-2 text-[11.5px] text-[#68665f]">
                  <span className="truncate">
                    {run.elapsed} · {run.when} · {run.summary}
                  </span>
                  {run.status === 'FAILED' || run.status === 'INTERRUPTED' ? (
                    <Button variant="secondary" size="xs" onClick={() => onRetryRun(run)}>
                      Retry
                    </Button>
                  ) : null}
                </div>
              </div>
            ))}
          </div>
        </div>
      </aside>
    </div>
  );
}
