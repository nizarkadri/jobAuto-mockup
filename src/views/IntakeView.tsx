import { useMemo, useState } from 'react';
import {
  Copy,
  Eye,
  EyeOff,
  FilePlus2,
  FlaskConical,
  Inbox,
  Play,
  Plus,
  RefreshCw,
  RotateCw,
  Search,
} from 'lucide-react';
import { IntakeLead, LeadStatus } from '../types';
import { EmptyState, IconButton, LeadStatusPill, SourceTag, StatusPill, Tooltip } from '../components/ui';

interface IntakeViewProps {
  leads: IntakeLead[];
  discoveryUsed: number;
  discoveryBudget: number;
  issueRepo: string;
  readOnly: boolean;
  onOpenAddJob: (prefill?: { company?: string; title?: string; url?: string }) => void;
  onRunDiscover: () => void;
  onSyncIssues: (dryRun: boolean) => void;
  onResolveLeads: () => void;
  onRetryLead: (id: string) => void;
  onRotateRelayToken: () => void;
  relayToken: string;
  onToast: (title: string, subtitle?: string, tone?: 'success' | 'warning' | 'error' | 'info') => void;
}

export function IntakeView({
  leads,
  discoveryUsed,
  discoveryBudget,
  issueRepo,
  readOnly,
  onOpenAddJob,
  onRunDiscover,
  onSyncIssues,
  onResolveLeads,
  onRetryLead,
  onRotateRelayToken,
  relayToken,
  onToast,
}: IntakeViewProps) {
  const [bucket, setBucket] = useState<'all' | LeadStatus>('all');
  const [channelFilter, setChannelFilter] = useState<'all' | 'LinkedIn' | 'ok-job-check'>('all');
  const [dryRunSync, setDryRunSync] = useState(false);
  const [revealToken, setRevealToken] = useState(false);

  const filtered = useMemo(
    () =>
      leads.filter((l) => {
        if (bucket !== 'all' && l.status !== bucket) return false;
        if (channelFilter !== 'all' && l.channel !== channelFilter) return false;
        return true;
      }),
    [leads, bucket, channelFilter]
  );

  const counts = useMemo(() => {
    const c = { all: leads.length, new: 0, resolved: 0, needs_jd: 0, failed: 0, skipped: 0 };
    leads.forEach((l) => {
      c[l.status] += 1;
    });
    return c;
  }, [leads]);

  const handleCopyToken = async () => {
    try {
      await navigator.clipboard.writeText(relayToken);
    } catch {
      // ignore preview restriction
    }
    onToast('Copied relay token', undefined, 'success');
  };

  return (
    <div className="flex flex-col gap-4">
      <header className="flex items-center justify-between gap-3">
        <div className="flex items-baseline gap-2.5">
          <h1 className="m-0 text-[24px] font-bold leading-none tracking-[-0.025em] text-[#121212]">
            Intake
          </h1>
          <span className="font-mono text-[12px] text-[#68665f] tabular-nums">
            {counts.new} new
          </span>
        </div>
        <IconButton
          icon={<Play className="h-3.5 w-3.5" />}
          label="Resolve leads now"
          variant="primary"
          disabled={readOnly}
          onClick={onResolveLeads}
        />
      </header>

      {/* Compact 3-Card Channel Strip */}
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-3">
        <div className="flex items-center justify-between gap-3 rounded-[10px] border border-[#e4e3de] bg-white px-4 py-3.5 shadow-[0_1px_2px_rgba(17,17,17,0.04)]">
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <h3 className="m-0 text-[13.5px] font-semibold text-[#121212]">Manual Job</h3>
              <SourceTag source="Manual" label="Direct" />
            </div>
            <div className="mt-1 truncate text-[12px] text-[#68665f]">
              URL or raw JD straight into pipeline
            </div>
          </div>
          <IconButton
            icon={<Plus className="h-4 w-4" />}
            label="Paste URL or JD"
            shortcut="N"
            variant="primary"
            disabled={readOnly}
            onClick={() => onOpenAddJob()}
          />
        </div>

        <div className="flex items-center justify-between gap-3 rounded-[10px] border border-[#e4e3de] bg-white px-4 py-3.5 shadow-[0_1px_2px_rgba(17,17,17,0.04)]">
          <div className="min-w-0 flex-1">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <h3 className="m-0 text-[13.5px] font-semibold text-[#121212]">LinkedIn</h3>
                <SourceTag source="LinkedIn" label="li:" />
              </div>
              <span className="font-mono text-[11px] font-semibold tabular-nums text-[#121212]">
                {discoveryUsed}/{discoveryBudget}
              </span>
            </div>
            <div className="mt-2 h-[5px] overflow-hidden rounded-full bg-[#ecebe6]">
              <div
                className="h-full rounded-full bg-[#2f5bff]"
                style={{ width: `${Math.min(100, (discoveryUsed / discoveryBudget) * 100)}%` }}
              />
            </div>
          </div>
          <IconButton
            icon={<Search className="h-3.5 w-3.5" />}
            label="Run LinkedIn Discover"
            disabled={readOnly || discoveryUsed >= discoveryBudget}
            onClick={onRunDiscover}
          />
        </div>

        <div className="flex items-center justify-between gap-3 rounded-[10px] border border-[#e4e3de] bg-white px-4 py-3.5 shadow-[0_1px_2px_rgba(17,17,17,0.04)]">
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <h3 className="m-0 text-[13.5px] font-semibold text-[#121212]">Issue Sync</h3>
              <SourceTag source="ok-job-check" label="okjc:" />
            </div>
            <div className="mt-1 truncate font-mono text-[11.5px] text-[#68665f]">{issueRepo}</div>
          </div>
          <div className="flex items-center gap-1">
            <IconButton
              icon={<FlaskConical className="h-3.5 w-3.5" />}
              label={dryRunSync ? 'Dry-run ON' : 'Dry-run OFF'}
              active={dryRunSync}
              size="sm"
              onClick={() => setDryRunSync((v) => !v)}
            />
            <IconButton
              icon={<RefreshCw className="h-3.5 w-3.5" />}
              label={dryRunSync ? 'Sync Issues (dry-run)' : 'Sync Issues'}
              disabled={readOnly}
              onClick={() => onSyncIssues(dryRunSync)}
            />
          </div>
        </div>
      </div>

      {/* Unified Leads Queue */}
      <section className="overflow-hidden rounded-[10px] border border-[#e4e3de] bg-white shadow-[0_1px_2px_rgba(17,17,17,0.04)]">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#e4e3de] px-4 py-2.5">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="m-0 text-[14px] font-semibold text-[#121212]">Leads</h3>
            <div className="inline-flex items-center gap-0.5 rounded-[6px] border border-[#e4e3de] bg-[#f9f9f7] p-0.5">
              {(
                [
                  ['all', 'All'],
                  ['new', 'New'],
                  ['resolved', 'Resolved'],
                  ['needs_jd', 'Needs JD'],
                  ['skipped', 'Skipped'],
                ] as const
              ).map(([key, label]) => (
                <Tooltip key={key} label={`${label} (${counts[key]})`} side="top">
                  <button
                    type="button"
                    onClick={() => setBucket(key)}
                    className={`h-[24px] cursor-pointer rounded-[5px] px-2 text-[11.5px] font-medium tabular-nums ${
                      bucket === key ? 'bg-white text-[#121212] shadow-xs' : 'text-[#52514c]'
                    }`}
                  >
                    {label} {counts[key]}
                  </button>
                </Tooltip>
              ))}
            </div>
          </div>
          <select
            aria-label="Channel"
            value={channelFilter}
            onChange={(e) => setChannelFilter(e.target.value as 'all' | 'LinkedIn' | 'ok-job-check')}
            className="h-[28px] rounded-[6px] border border-[#cfcdc6] bg-white px-2 text-[12px]"
          >
            <option value="all">All</option>
            <option value="LinkedIn">li:</option>
            <option value="ok-job-check">okjc:</option>
          </select>
        </div>

        {filtered.length === 0 ? (
          <div className="p-8">
            <EmptyState
              icon={<Inbox className="h-4 w-4" />}
              title="No pending leads"
              description="Run Discover or Sync Issues to capture fresh openings."
            />
          </div>
        ) : (
          <div className="overflow-x-auto thin-scroll">
            <table className="w-full border-collapse text-[13px]">
              <thead>
                <tr className="border-b border-[#e4e3de] bg-[#f9f9f7] text-left text-[10.5px] font-semibold uppercase tracking-[0.04em] text-[#68665f]">
                  <th className="px-4 py-2">Company</th>
                  <th className="px-3 py-2">Title</th>
                  <th className="px-3 py-2 whitespace-nowrap">ID</th>
                  <th className="px-3 py-2">Status</th>
                  <th className="px-3 py-2">Note</th>
                  <th className="px-3 py-2 text-right whitespace-nowrap">Age</th>
                  <th className="px-4 py-2 text-right" />
                </tr>
              </thead>
              <tbody>
                {filtered.map((lead) => (
                  <tr key={lead.id} className="border-b border-[#e4e3de] last:border-b-0 hover:bg-[#f9f9f7]">
                    <td className="px-4 py-2.5 font-semibold text-[#121212]">{lead.company}</td>
                    <td className="px-3 py-2.5 text-[#52514c]">{lead.title}</td>
                    <td className="px-3 py-2.5">
                      <SourceTag source={lead.channel} label={lead.externalId} />
                    </td>
                    <td className="px-3 py-2.5">
                      <LeadStatusPill status={lead.status} />
                    </td>
                    <td className="px-3 py-2.5 text-[#52514c]">{lead.note}</td>
                    <td className="px-3 py-2.5 text-right tabular-nums whitespace-nowrap text-[#52514c]">
                      {lead.capturedLabel}
                    </td>
                    <td className="px-4 py-2.5 text-right">
                      {lead.status === 'needs_jd' ? (
                        <IconButton
                          icon={<FilePlus2 className="h-3.5 w-3.5" />}
                          label="Add JD text"
                          variant="primary"
                          size="xs"
                          disabled={readOnly}
                          tooltipSide="top"
                          onClick={() =>
                            onOpenAddJob({ company: lead.company, title: lead.title, url: lead.url })
                          }
                        />
                      ) : lead.status === 'failed' ? (
                        <IconButton
                          icon={<RotateCw className="h-3.5 w-3.5" />}
                          label="Retry resolution"
                          size="xs"
                          disabled={readOnly}
                          tooltipSide="top"
                          onClick={() => onRetryLead(lead.id)}
                        />
                      ) : (
                        <IconButton
                          icon={<Eye className="h-3.5 w-3.5" />}
                          label="Inspect lead"
                          size="xs"
                          variant="ghost"
                          tooltipSide="top"
                          onClick={() =>
                            onToast('Lead details', `${lead.company} · ${lead.externalId}`, 'info')
                          }
                        />
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* Extension Relay Strip */}
      <section className="flex flex-wrap items-center justify-between gap-3 rounded-[10px] border border-[#e4e3de] bg-white px-4 py-3 shadow-[0_1px_2px_rgba(17,17,17,0.04)]">
        <div className="flex items-center gap-2">
          <h3 className="m-0 text-[13.5px] font-semibold text-[#121212]">Extension Relay</h3>
          <StatusPill status="submitted" labelOverride="Active" />
        </div>
        <div className="flex items-center gap-1.5">
          <input
            readOnly
            aria-label="Relay token"
            value={revealToken ? relayToken : 'ja_rly_••••••••' + relayToken.slice(-4)}
            className="h-[29px] w-[196px] rounded-[6px] border border-[#cfcdc6] bg-[#f9f9f7] px-2.5 font-mono text-[11.5px] text-[#121212]"
          />
          <IconButton
            icon={revealToken ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
            label={revealToken ? 'Hide token' : 'Reveal token'}
            size="sm"
            onClick={() => setRevealToken((v) => !v)}
          />
          <IconButton
            icon={<Copy className="h-3.5 w-3.5" />}
            label="Copy token"
            size="sm"
            onClick={handleCopyToken}
          />
          <IconButton
            icon={<RefreshCw className="h-3.5 w-3.5" />}
            label="Rotate token"
            size="sm"
            variant="danger-outline"
            disabled={readOnly}
            onClick={onRotateRelayToken}
          />
        </div>
      </section>
    </div>
  );
}
