import { type ReactNode, useMemo, useState } from 'react';
import {
  Activity,
  AlertTriangle,
  ArrowUpRight,
  Bot,
  CalendarCheck2,
  Check,
  Clock,
  FileText,
  Gauge,
  Hand,
  KeyRound,
  Linkedin,
  Mail,
  MessageSquare,
  Play,
  RefreshCw,
  Search,
  Send,
  ShieldAlert,
  Target,
  Users,
  XCircle,
} from 'lucide-react';
import { ApplicationOutcome, JobDetailTab, JobRecord, JobStatus, OutreachContact } from '../types';
import { EmptyState, IconButton, Tooltip } from '../components/ui';

interface OverviewViewProps {
  jobs: JobRecord[];
  contacts: OutreachContact[];
  activeRunsCount: number;
  readOnly: boolean;
  onRunPipeline: () => void;
  onSyncIssues: () => void;
  onDiscover: () => void;
  onOpenJobsFiltered: (status: JobStatus | 'all') => void;
  onPeekJob: (jobId: string, tab?: JobDetailTab) => void;
  onMarkApplied: (jobId: string) => void;
  onRetailor: (jobId: string) => void;
  onCycleContactStatus: (contactId: string) => void;
}

interface SliceItem {
  key: JobStatus;
  label: string;
  count: number;
  color: string;
  detail: string;
}

function buildDonutPath(
  cx: number,
  cy: number,
  outerR: number,
  innerR: number,
  startAngle: number,
  endAngle: number
): string {
  const sweep = endAngle - startAngle;
  if (sweep >= Math.PI * 2 - 0.0001) {
    const mid = startAngle + Math.PI;
    return [
      buildDonutPath(cx, cy, outerR, innerR, startAngle, mid),
      buildDonutPath(cx, cy, outerR, innerR, mid, endAngle - 0.0002),
    ].join(' ');
  }
  const x1o = cx + outerR * Math.cos(startAngle);
  const y1o = cy + outerR * Math.sin(startAngle);
  const x2o = cx + outerR * Math.cos(endAngle);
  const y2o = cy + outerR * Math.sin(endAngle);
  const x1i = cx + innerR * Math.cos(endAngle);
  const y1i = cy + innerR * Math.sin(endAngle);
  const x2i = cx + innerR * Math.cos(startAngle);
  const y2i = cy + innerR * Math.sin(startAngle);
  const large = sweep > Math.PI ? 1 : 0;

  return [
    `M ${x1o} ${y1o}`,
    `A ${outerR} ${outerR} 0 ${large} 1 ${x2o} ${y2o}`,
    `L ${x1i} ${y1i}`,
    `A ${innerR} ${innerR} 0 ${large} 0 ${x2i} ${y2i}`,
    'Z',
  ].join(' ');
}

export function OverviewView({
  jobs,
  contacts,
  activeRunsCount,
  readOnly,
  onRunPipeline,
  onSyncIssues,
  onDiscover,
  onOpenJobsFiltered,
  onPeekJob,
  onMarkApplied,
  onRetailor,
  onCycleContactStatus,
}: OverviewViewProps) {
  const [hoveredKey, setHoveredKey] = useState<JobStatus | null>(null);

  const submitted = jobs.filter((j) => j.status === 'submitted');
  const needs = jobs.filter((j) => j.status === 'needs');
  const manual = jobs.filter((j) => j.status === 'manual');
  const auto = jobs.filter((j) => j.status === 'auto');
  const progress = jobs.filter((j) => j.status === 'progress');
  const ready = [...auto, ...manual];

  const slices: SliceItem[] = [
    {
      key: 'submitted',
      label: 'Submitted',
      count: submitted.length,
      color: '#1f8a5b',
      detail: `${submitted.filter((j) => j.channel === 'Manual').length}M · ${submitted.filter((j) => j.channel === 'Auto').length}A`,
    },
    {
      key: 'needs',
      label: 'Needs you',
      count: needs.length,
      color: '#d14a2b',
      detail: 'OTP, CAPTCHA or score',
    },
    {
      key: 'manual',
      label: 'Manual',
      count: manual.length,
      color: '#b7791f',
      detail: 'PDF ready',
    },
    {
      key: 'auto',
      label: 'Auto-ready',
      count: auto.length,
      color: '#2f5bff',
      detail: 'Queued for Brave',
    },
    {
      key: 'progress',
      label: 'In progress',
      count: progress.length,
      color: '#6b7280',
      detail: 'Tailoring & QA',
    },
  ];

  const totalActive = slices.reduce((sum, s) => sum + s.count, 0);
  const activeSlices = slices.filter((s) => s.count > 0);
  const gap = activeSlices.length > 1 ? 0.036 : 0;
  let angleCursor = -Math.PI / 2;

  const chartSegments = activeSlices.map((slice) => {
    const rawSpan = (slice.count / Math.max(1, totalActive)) * Math.PI * 2;
    const startAngle = angleCursor + gap / 2;
    const endAngle = angleCursor + rawSpan - gap / 2;
    angleCursor += rawSpan;
    return {
      ...slice,
      startAngle,
      endAngle: Math.max(startAngle + 0.02, endAngle),
      pct: totalActive ? Math.round((slice.count / totalActive) * 100) : 0,
    };
  });

  const hoveredSlice = hoveredKey ? slices.find((s) => s.key === hoveredKey) ?? null : null;
  const centerValue = hoveredSlice ? hoveredSlice.count : totalActive;
  const centerLabel = hoveredSlice ? hoveredSlice.label : 'Active';
  const centerSub = hoveredSlice
    ? `${Math.round((hoveredSlice.count / Math.max(1, totalActive)) * 100)}% · ${hoveredSlice.detail}`
    : `${jobs.length - totalActive} closed`;

  const rankedGaps = useMemo(() => {
    const map = new Map<
      string,
      { keyword: string; impact: number; jobs: JobRecord[]; blockedCount: number }
    >();
    jobs
      .filter((j) => j.status !== 'submitted' && j.status !== 'closed')
      .forEach((job) => {
        job.missingKeywords.forEach((raw) => {
          const keyword = raw.toLowerCase();
          const weight =
            (job.status === 'needs' ? 3 : job.status === 'auto' || job.status === 'manual' ? 2 : 1) +
            Math.max(0, 95 - (job.tailoringScore ?? job.matchPct)) / 10;
          const prev = map.get(keyword) ?? { keyword, impact: 0, jobs: [], blockedCount: 0 };
          prev.impact += weight;
          prev.jobs.push(job);
          if (job.status === 'needs') prev.blockedCount += 1;
          map.set(keyword, prev);
        });
      });
    return Array.from(map.values())
      .sort((a, b) => b.impact - a.impact)
      .slice(0, 5);
  }, [jobs]);

  const maxGapImpact = Math.max(1, ...rankedGaps.map((g) => g.impact));

  const outcomeCounts = useMemo(() => {
    const interview = jobs.filter((j) => j.outcome === 'interview').length;
    const screen = jobs.filter((j) => j.outcome === 'screen').length;
    const waiting = submitted.filter(
      (j) => !j.outcome || j.outcome === 'waiting'
    ).length;
    const rejected = jobs.filter((j) => j.outcome === 'rejected' || j.status === 'closed').length;
    const total = Math.max(1, interview + screen + waiting + rejected);
    return {
      total,
      rows: [
        { key: 'interview', label: 'Interview', count: interview, color: '#1f8a5b', icon: <CalendarCheck2 className="h-3.5 w-3.5 text-[#1f8a5b]" />, filter: 'submitted' as JobStatus },
        { key: 'screen', label: 'Screen', count: screen, color: '#2f5bff', icon: <MessageSquare className="h-3.5 w-3.5 text-[#2f5bff]" />, filter: 'submitted' as JobStatus },
        { key: 'waiting', label: 'Submitted', count: waiting, color: '#b7791f', icon: <Clock className="h-3.5 w-3.5 text-[#b7791f]" />, filter: 'submitted' as JobStatus },
        { key: 'rejected', label: 'Rejected', count: rejected, color: '#d14a2b', icon: <XCircle className="h-3.5 w-3.5 text-[#d14a2b]" />, filter: 'closed' as JobStatus },
      ],
    };
  }, [jobs, submitted]);

  const todoContactsCount = contacts.filter((c) => c.status === 'todo').length;

  const outcomeMeta: Record<ApplicationOutcome, { label: string; icon: ReactNode }> = {
    interview: { label: 'Interview', icon: <CalendarCheck2 className="h-3.5 w-3.5 text-[#1f8a5b]" /> },
    screen: { label: 'Recruiter screen', icon: <MessageSquare className="h-3.5 w-3.5 text-[#2f5bff]" /> },
    waiting: { label: 'Submitted · awaiting reply', icon: <Clock className="h-3.5 w-3.5 text-[#b7791f]" /> },
    rejected: { label: 'Rejected', icon: <XCircle className="h-3.5 w-3.5 text-[#d14a2b]" /> },
  };

  return (
    <div className="flex flex-col gap-3.5">
      {/* Slim Titleless Icon Toolbar */}
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5">
          <Tooltip
            label={
              activeRunsCount > 0
                ? `Pipeline active · ${activeRunsCount} running`
                : 'Pipeline idle'
            }
            side="bottom"
          >
            <span
              className={`inline-flex h-[28px] w-[28px] items-center justify-center rounded-[7px] border ${
                activeRunsCount > 0
                  ? 'border-[#2f5bff]/25 bg-[#2f5bff]/10 text-[#2f5bff]'
                  : 'border-[#1f8a5b]/20 bg-[#1f8a5b]/8 text-[#1f8a5b]'
              }`}
              aria-label={activeRunsCount > 0 ? 'Pipeline active' : 'Pipeline idle'}
            >
              <Activity className={`h-3.5 w-3.5 ${activeRunsCount > 0 ? 'animate-pulse' : ''}`} />
            </span>
          </Tooltip>
          {needs.some((j) => j.needsKind === 'code') ? (
            <Tooltip label="OTP required · click to enter code" side="bottom">
              <button
                type="button"
                aria-label="OTP required"
                onClick={() => {
                  const codeJob = needs.find((j) => j.needsKind === 'code');
                  if (codeJob) onPeekJob(codeJob.id, 'summary');
                }}
                className="relative inline-flex h-[28px] w-[28px] cursor-pointer items-center justify-center rounded-[7px] border border-[#e4b5a9] bg-[#fff5f2] text-[#d14a2b] transition-colors hover:bg-[#ffe9e3]"
              >
                <KeyRound className="h-3.5 w-3.5" />
                <span className="absolute -right-0.5 -top-0.5 h-2 w-2 rounded-full bg-[#d14a2b] ring-2 ring-[#f4f4f1]" />
              </button>
            </Tooltip>
          ) : null}
          {needs.some((j) => j.needsKind === 'captcha') ? (
            <Tooltip label="CAPTCHA waiting in Brave · click to review" side="bottom">
              <button
                type="button"
                aria-label="CAPTCHA required"
                onClick={() => {
                  const capJob = needs.find((j) => j.needsKind === 'captcha');
                  if (capJob) onPeekJob(capJob.id, 'summary');
                }}
                className="relative inline-flex h-[28px] w-[28px] cursor-pointer items-center justify-center rounded-[7px] border border-[#e6cfa3] bg-[#fdf6ea] text-[#b7791f] transition-colors hover:bg-[#faeccf]"
              >
                <ShieldAlert className="h-3.5 w-3.5" />
              </button>
            </Tooltip>
          ) : null}
        </div>

        <div className="flex items-center gap-1.5">
          <IconButton
            icon={<Play className="h-3.5 w-3.5" />}
            label="Run Pipeline"
            variant="primary"
            size="sm"
            disabled={readOnly}
            onClick={onRunPipeline}
          />
          <IconButton
            icon={<RefreshCw className="h-3.5 w-3.5" />}
            label="Sync ok-job-check Issues"
            size="sm"
            disabled={readOnly}
            onClick={onSyncIssues}
          />
          <IconButton
            icon={<Search className="h-3.5 w-3.5" />}
            label="Discover LinkedIn Leads"
            size="sm"
            disabled={readOnly}
            onClick={onDiscover}
          />
          <IconButton
            icon={<ArrowUpRight className="h-3.5 w-3.5" />}
            label="View all jobs"
            size="sm"
            variant="ghost"
            onClick={() => onOpenJobsFiltered('all')}
          />
        </div>
      </div>

      {/* Top 3-Column Bento: Donut | Needs You | Ready Queue */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-[248px_1fr_1fr]">
        {/* Col 1: Standalone Interactive Donut (zero redundant legend) */}
        <section className="flex flex-col items-center justify-between gap-3 rounded-[10px] border border-[#e4e3de] bg-white p-5 shadow-[0_1px_2px_rgba(17,17,17,0.04)]">
          <div className="relative flex h-[178px] w-[178px] items-center justify-center">
            <svg
              viewBox="0 0 200 200"
              className="h-full w-full"
              role="img"
              aria-label="Pipeline status chart"
            >
              {chartSegments.length === 0 ? (
                <circle cx="100" cy="100" r="76" fill="none" stroke="#ecebe6" strokeWidth="26" />
              ) : (
                chartSegments.map((seg) => {
                  const isHovered = hoveredKey === seg.key;
                  const dimmed = hoveredKey !== null && !isHovered;
                  return (
                    <path
                      key={seg.key}
                      d={buildDonutPath(
                        100,
                        100,
                        isHovered ? 92 : 86,
                        58,
                        seg.startAngle,
                        seg.endAngle
                      )}
                      fill={seg.color}
                      opacity={dimmed ? 0.25 : 1}
                      className="cursor-pointer transition-all duration-150"
                      onMouseEnter={() => setHoveredKey(seg.key)}
                      onMouseLeave={() => setHoveredKey(null)}
                      onClick={() => onOpenJobsFiltered(seg.key)}
                    >
                      <title>
                        {seg.label}: {seg.count} ({seg.pct}%)
                      </title>
                    </path>
                  );
                })
              )}
            </svg>
            <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center px-4 text-center">
              <span className="text-[32px] font-bold leading-none tracking-[-0.03em] tabular-nums text-[#121212]">
                {centerValue}
              </span>
              <span className="mt-1 text-[12px] font-semibold text-[#121212]">{centerLabel}</span>
              <span className="mt-0.5 max-w-[100px] truncate text-[10.5px] text-[#68665f]">
                {centerSub}
              </span>
            </div>
          </div>

          {/* Minimal single-line dot + count indicator (no redundant text list) */}
          <div className="flex w-full items-center justify-between gap-1 border-t border-[#e4e3de] pt-3">
            {slices.map((s) => (
              <Tooltip
                key={s.key}
                label={`${s.label}: ${s.count} (${totalActive ? Math.round((s.count / totalActive) * 100) : 0}%)`}
                side="top"
              >
                <button
                  type="button"
                  onMouseEnter={() => setHoveredKey(s.key)}
                  onMouseLeave={() => setHoveredKey(null)}
                  onClick={() => onOpenJobsFiltered(s.key)}
                  className={`inline-flex cursor-pointer items-center gap-1 rounded-[5px] px-1.5 py-1 text-[12px] font-semibold tabular-nums transition-colors ${
                    hoveredKey === s.key ? 'bg-[#f4f4f1] text-[#121212]' : 'text-[#52514c] hover:bg-[#f9f9f7]'
                  }`}
                >
                  <span className="h-2 w-2 rounded-full" style={{ backgroundColor: s.color }} />
                  {s.count}
                </button>
              </Tooltip>
            ))}
          </div>
        </section>

        {/* Col 2: Needs You Queue (right next to the donut!) */}
        <section className="flex flex-col overflow-hidden rounded-[10px] border border-[#e4e3de] bg-white shadow-[0_1px_2px_rgba(17,17,17,0.04)]">
          <div className="flex items-center justify-between border-b border-[#e4e3de] px-4 py-2.5">
            <h2 className="m-0 flex items-center gap-2 text-[14px] font-semibold text-[#121212]">
              <span className="h-2 w-2 rounded-full bg-[#d14a2b]" />
              Needs you
              <span className="font-mono text-[11.5px] font-normal text-[#68665f]">
                {needs.length}
              </span>
            </h2>
            <IconButton
              icon={<ArrowUpRight className="h-3.5 w-3.5" />}
              label="Filter Needs you in Jobs"
              size="xs"
              variant="ghost"
              onClick={() => onOpenJobsFiltered('needs')}
            />
          </div>

          {needs.length === 0 ? (
            <div className="flex flex-1 items-center p-4">
              <EmptyState
                icon={<Check className="h-4 w-4 text-[#1f8a5b]" />}
                title="All clear"
                description="Nothing needs your input right now."
              />
            </div>
          ) : (
            <div className="flex flex-1 flex-col divide-y divide-[#e4e3de]">
              {needs.map((job) => {
                const kindIcon =
                  job.needsKind === 'code' ? (
                    <KeyRound className="h-3.5 w-3.5 text-[#d14a2b]" />
                  ) : job.needsKind === 'captcha' ? (
                    <ShieldAlert className="h-3.5 w-3.5 text-[#b7791f]" />
                  ) : (
                    <Gauge className="h-3.5 w-3.5 text-[#d14a2b]" />
                  );
                const kindTip =
                  job.needsKind === 'code'
                    ? 'Email OTP code required'
                    : job.needsKind === 'captcha'
                      ? 'CAPTCHA & 2 form questions'
                      : `Tailoring score ${job.tailoringScore} below 90`;
                return (
                  <div
                    key={job.id}
                    className="flex items-center justify-between gap-2.5 px-4 py-3 hover:bg-[#f9f9f7]"
                  >
                    <button
                      type="button"
                      onClick={() =>
                        onPeekJob(job.id, job.needsKind === 'score' ? 'fit' : 'summary')
                      }
                      className="flex min-w-0 flex-1 cursor-pointer items-center gap-2.5 border-0 bg-transparent p-0 text-left"
                    >
                      <Tooltip label={kindTip} side="top">
                        <span className="flex h-[28px] w-[28px] shrink-0 items-center justify-center rounded-[7px] bg-[#fff5f2]">
                          {kindIcon}
                        </span>
                      </Tooltip>
                      <div className="min-w-0">
                        <div className="truncate text-[13px] font-semibold text-[#121212]">
                          {job.company}
                        </div>
                        <div className="truncate text-[11.5px] text-[#68665f]">{job.title}</div>
                      </div>
                    </button>

                    <div className="flex shrink-0 items-center gap-1">
                      {job.needsKind === 'score' ? (
                        <IconButton
                          icon={<RefreshCw className="h-3.5 w-3.5" />}
                          label="Retailor to pass rubric"
                          size="xs"
                          variant="secondary"
                          disabled={readOnly}
                          tooltipSide="top"
                          onClick={() => onRetailor(job.id)}
                        />
                      ) : (
                        <IconButton
                          icon={
                            job.needsKind === 'code' ? (
                              <KeyRound className="h-3.5 w-3.5" />
                            ) : (
                              <Check className="h-3.5 w-3.5" />
                            )
                          }
                          label={job.needsKind === 'code' ? 'Enter security code' : 'Review questions'}
                          size="xs"
                          variant="primary"
                          tooltipSide="top"
                          onClick={() => onPeekJob(job.id, 'summary')}
                        />
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        {/* Col 3: Ready to Apply Queue (right alongside!) */}
        <section className="flex flex-col overflow-hidden rounded-[10px] border border-[#e4e3de] bg-white shadow-[0_1px_2px_rgba(17,17,17,0.04)]">
          <div className="flex items-center justify-between border-b border-[#e4e3de] px-4 py-2.5">
            <h2 className="m-0 flex items-center gap-2 text-[14px] font-semibold text-[#121212]">
              <span className="h-2 w-2 rounded-full bg-[#2f5bff]" />
              Ready
              <span className="font-mono text-[11.5px] font-normal text-[#68665f]">
                {ready.length}
              </span>
            </h2>
            <IconButton
              icon={<ArrowUpRight className="h-3.5 w-3.5" />}
              label="Filter Ready in Jobs"
              size="xs"
              variant="ghost"
              onClick={() => onOpenJobsFiltered('auto')}
            />
          </div>

          {ready.length === 0 ? (
            <div className="flex flex-1 items-center p-4">
              <EmptyState
                icon={<Check className="h-4 w-4 text-[#1f8a5b]" />}
                title="Queue clear"
                description="Run the pipeline to prepare more jobs."
              />
            </div>
          ) : (
            <div className="flex flex-1 flex-col divide-y divide-[#e4e3de]">
              {ready.slice(0, 4).map((job) => (
                <div
                  key={job.id}
                  className="flex items-center justify-between gap-2.5 px-4 py-2.5 hover:bg-[#f9f9f7]"
                >
                  <button
                    type="button"
                    onClick={() => onPeekJob(job.id, 'summary')}
                    className="flex min-w-0 flex-1 cursor-pointer items-center gap-2.5 border-0 bg-transparent p-0 text-left"
                  >
                    <Tooltip label={job.channel === 'Auto' ? 'Auto-apply queue' : 'Manual apply'} side="top">
                      <span
                        className={`flex h-[28px] w-[28px] shrink-0 items-center justify-center rounded-[7px] ${
                          job.channel === 'Auto'
                            ? 'bg-[#2f5bff]/10 text-[#1e42c5]'
                            : 'bg-[#b7791f]/12 text-[#835310]'
                        }`}
                      >
                        {job.channel === 'Auto' ? (
                          <Bot className="h-3.5 w-3.5" />
                        ) : (
                          <Hand className="h-3.5 w-3.5" />
                        )}
                      </span>
                    </Tooltip>
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5">
                        <span className="truncate text-[13px] font-semibold text-[#121212]">
                          {job.company}
                        </span>
                        <span className="font-mono text-[11px] font-semibold tabular-nums text-[#1f8a5b]">
                          {job.tailoringScore ?? '—'}
                        </span>
                      </div>
                      <div className="truncate text-[11.5px] text-[#68665f]">{job.title}</div>
                    </div>
                  </button>

                  <div className="flex shrink-0 items-center gap-1">
                    <IconButton
                      icon={<FileText className="h-3.5 w-3.5" />}
                      label="Quick-peek Résumé PDF"
                      size="xs"
                      variant="ghost"
                      tooltipSide="top"
                      onClick={() => onPeekJob(job.id, 'pdf')}
                    />
                    <IconButton
                      icon={<Check className="h-3.5 w-3.5" />}
                      label="Mark applied"
                      size="xs"
                      variant="secondary"
                      disabled={readOnly}
                      tooltipSide="top"
                      onClick={() => onMarkApplied(job.id)}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>

      {/* Row 2: Submitted Table + Outcomes Breakdown */}
      <div className="grid grid-cols-1 gap-3.5 lg:grid-cols-[1.45fr_1fr]">
        <section className="overflow-hidden rounded-[10px] border border-[#e4e3de] bg-white shadow-[0_1px_2px_rgba(17,17,17,0.04)]">
          <div className="flex items-center justify-between border-b border-[#e4e3de] px-4 py-2.5">
            <h2 className="m-0 flex items-center gap-2 text-[14px] font-semibold text-[#121212]">
              <span className="h-2 w-2 rounded-full bg-[#1f8a5b]" />
              Submitted
              <span className="font-mono text-[11.5px] font-normal text-[#68665f]">
                {submitted.length}
              </span>
            </h2>
            <IconButton
              icon={<ArrowUpRight className="h-3.5 w-3.5" />}
              label="View all submitted jobs"
              size="xs"
              variant="ghost"
              onClick={() => onOpenJobsFiltered('submitted')}
            />
          </div>

          <div className="overflow-x-auto thin-scroll">
            <table className="w-full border-collapse text-[13px]">
              <thead>
                <tr className="border-b border-[#e4e3de] bg-[#f9f9f7] text-left text-[10.5px] font-semibold uppercase tracking-[0.04em] text-[#68665f]">
                  <th className="px-4 py-2">Job</th>
                  <th className="px-2.5 py-2 text-center">Via</th>
                  <th className="px-2.5 py-2 text-center">State</th>
                  <th className="px-2.5 py-2 text-right">Match</th>
                  <th className="px-2.5 py-2 text-right">Score</th>
                  <th className="px-4 py-2 text-right whitespace-nowrap">Date</th>
                </tr>
              </thead>
              <tbody>
                {submitted.slice(0, 5).map((job) => {
                  const outcome = outcomeMeta[job.outcome ?? 'waiting'];
                  return (
                    <tr
                      key={job.id}
                      onClick={() => onPeekJob(job.id, 'summary')}
                      className="cursor-pointer border-b border-[#e4e3de] last:border-b-0 hover:bg-[#f9f9f7]"
                    >
                      <td className="px-4 py-2.5">
                        <span className="font-semibold text-[#121212]">{job.company}</span>
                        <span className="ml-2 text-[12px] text-[#68665f]">{job.title}</span>
                      </td>
                      <td className="px-2.5 py-2.5 text-center">
                        <Tooltip label={job.channel === 'Auto' ? 'Auto-applied' : 'Applied manually'} side="top">
                          <span className="inline-flex text-[#52514c]">
                            {job.channel === 'Auto' ? (
                              <Bot className="h-3.5 w-3.5 text-[#1e42c5]" />
                            ) : (
                              <Hand className="h-3.5 w-3.5 text-[#835310]" />
                            )}
                          </span>
                        </Tooltip>
                      </td>
                      <td className="px-2.5 py-2.5 text-center">
                        <Tooltip label={outcome.label} side="top">
                          <span className="inline-flex">{outcome.icon}</span>
                        </Tooltip>
                      </td>
                      <td className="px-2.5 py-2.5 text-right tabular-nums text-[#52514c]">
                        {job.matchPct}%
                      </td>
                      <td className="px-2.5 py-2.5 text-right font-semibold tabular-nums text-[#1f8a5b]">
                        {job.tailoringScore ?? '—'}
                      </td>
                      <td className="px-4 py-2.5 text-right tabular-nums whitespace-nowrap text-[#52514c]">
                        {job.dateLabel}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>

        {/* Always-Visible Outcomes Card */}
        <section className="flex flex-col rounded-[10px] border border-[#e4e3de] bg-white shadow-[0_1px_2px_rgba(17,17,17,0.04)]">
          <div className="flex items-center justify-between gap-2 rounded-t-[10px] border-b border-[#e4e3de] px-4 py-2.5">
            <h2 className="m-0 flex items-center gap-2 text-[14px] font-semibold text-[#121212]">
              <Target className="h-3.5 w-3.5 text-[#1f8a5b]" />
              Outcomes
              <span className="font-mono text-[11.5px] font-normal text-[#68665f]">
                {outcomeCounts.total}
              </span>
            </h2>
            <IconButton
              icon={<ArrowUpRight className="h-3.5 w-3.5" />}
              label="View submitted jobs"
              size="xs"
              variant="ghost"
              onClick={() => onOpenJobsFiltered('submitted')}
            />
          </div>

          <div className="flex flex-1 flex-col justify-center gap-3.5 p-4">
            <div className="flex h-[10px] w-full gap-[2px] rounded-full bg-[#ecebe6]">
              {outcomeCounts.rows.map((row, idx, arr) =>
                row.count > 0 ? (
                  <div
                    key={row.key}
                    className="group/tip relative h-full"
                    style={{
                      width: `${(row.count / outcomeCounts.total) * 100}%`,
                      minWidth: '8px',
                    }}
                  >
                    <span
                      className={`block h-full w-full ${idx === 0 ? 'rounded-l-full' : ''} ${idx === arr.length - 1 ? 'rounded-r-full' : ''}`}
                      style={{ backgroundColor: row.color }}
                    />
                    <span
                      role="tooltip"
                      className="pointer-events-none absolute bottom-[calc(100%+7px)] left-1/2 z-[80] hidden -translate-x-1/2 items-center whitespace-nowrap rounded-[6px] bg-[#111111] px-2 py-1 text-[11.5px] font-medium text-[#f4f4f1] shadow-[0_6px_18px_rgba(17,17,17,0.22)] group-hover/tip:inline-flex"
                    >
                      {row.label}: {row.count} ({Math.round((row.count / outcomeCounts.total) * 100)}%)
                    </span>
                  </div>
                ) : null
              )}
            </div>

            <div className="flex flex-col gap-2">
              {outcomeCounts.rows.map((row) => {
                const pct = Math.round((row.count / outcomeCounts.total) * 100);
                return (
                  <button
                    key={row.key}
                    type="button"
                    onClick={() => onOpenJobsFiltered(row.filter)}
                    className="grid cursor-pointer grid-cols-[18px_84px_1fr_54px] items-center gap-2 rounded-[6px] border-0 bg-transparent px-1 py-1 text-left transition-colors hover:bg-[#f9f9f7]"
                  >
                    {row.icon}
                    <span className="text-[12.5px] font-medium text-[#121212]">{row.label}</span>
                    <div className="h-[6px] overflow-hidden rounded-full bg-[#ecebe6]">
                      <div
                        className="h-full rounded-full"
                        style={{ width: `${pct}%`, backgroundColor: row.color }}
                      />
                    </div>
                    <span className="text-right font-mono text-[11.5px] font-semibold tabular-nums text-[#121212]">
                      {row.count}
                      <span className="ml-1 font-normal text-[#68665f]">{pct}%</span>
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </section>
      </div>

      {/* Row 3: Always-Visible Top Gaps by Impact + People to Reach Out To */}
      <div className="grid grid-cols-1 gap-3.5 lg:grid-cols-2">
        <section className="flex flex-col rounded-[10px] border border-[#e4e3de] bg-white shadow-[0_1px_2px_rgba(17,17,17,0.04)]">
          <div className="flex items-center justify-between gap-2 rounded-t-[10px] border-b border-[#e4e3de] px-4 py-2.5">
            <h2 className="m-0 flex items-center gap-2 text-[14px] font-semibold text-[#121212]">
              <AlertTriangle className="h-3.5 w-3.5 text-[#d14a2b]" />
              Top gaps
              <span className="font-mono text-[11.5px] font-normal text-[#68665f]">
                by impact
              </span>
            </h2>
            <span className="font-mono text-[11px] text-[#68665f]">{rankedGaps.length} tracked</span>
          </div>

          {rankedGaps.length === 0 ? (
            <div className="p-4">
              <EmptyState
                icon={<Check className="h-4 w-4 text-[#1f8a5b]" />}
                title="No open gaps"
                description="All active jobs match your keywords."
              />
            </div>
          ) : (
            <div className="flex flex-1 flex-col divide-y divide-[#e4e3de]">
              {rankedGaps.map((g) => {
                const pct = Math.max(20, Math.round((g.impact / maxGapImpact) * 100));
                const companies = g.jobs.map((j) => j.company).join(', ');
                const topJob = g.jobs[0];
                return (
                  <button
                    key={g.keyword}
                    type="button"
                    onClick={() => onPeekJob(topJob.id, 'fit')}
                    className="grid cursor-pointer grid-cols-[120px_1fr_auto] items-center gap-3 border-0 bg-transparent px-4 py-2.5 text-left transition-colors hover:bg-[#f9f9f7]"
                  >
                    <span className="truncate font-mono text-[12px] font-semibold text-[#121212]">
                      {g.keyword}
                    </span>
                    <div className="flex items-center gap-2.5">
                      <div className="h-[6px] flex-1 overflow-hidden rounded-full bg-[#ecebe6]">
                        <div
                          className="h-full rounded-full"
                          style={{
                            width: `${pct}%`,
                            backgroundColor: g.blockedCount > 0 ? '#d14a2b' : '#b7791f',
                          }}
                        />
                      </div>
                      <span className="hidden max-w-[140px] truncate text-[11px] text-[#68665f] sm:inline">
                        {companies}
                      </span>
                    </div>
                    <Tooltip
                      label={`${g.jobs.length} job${g.jobs.length === 1 ? '' : 's'}: ${companies}${g.blockedCount ? ` · ${g.blockedCount} blocked` : ''}`}
                      side="left"
                    >
                      <span
                        className={`inline-flex h-[19px] shrink-0 items-center rounded-full px-1.5 font-mono text-[10.5px] font-semibold tabular-nums ${
                          g.blockedCount > 0
                            ? 'bg-[#d14a2b]/12 text-[#a13219]'
                            : 'bg-[#f4f4f1] text-[#52514c]'
                        }`}
                      >
                        {g.jobs.length}×
                      </span>
                    </Tooltip>
                  </button>
                );
              })}
            </div>
          )}
        </section>

        <section className="flex flex-col rounded-[10px] border border-[#e4e3de] bg-white shadow-[0_1px_2px_rgba(17,17,17,0.04)]">
          <div className="flex items-center justify-between gap-2 rounded-t-[10px] border-b border-[#e4e3de] px-4 py-2.5">
            <h2 className="m-0 flex items-center gap-2 text-[14px] font-semibold text-[#121212]">
              <Users className="h-3.5 w-3.5 text-[#2f5bff]" />
              Reach out
              <span className="font-mono text-[11.5px] font-normal text-[#68665f]">
                {todoContactsCount} pending
              </span>
            </h2>
            <span className="font-mono text-[11px] text-[#68665f]">{contacts.length} contacts</span>
          </div>

          <div className="flex flex-1 flex-col divide-y divide-[#e4e3de]">
            {contacts.map((c) => {
              const statusColor =
                c.status === 'replied'
                  ? 'bg-[#1f8a5b]'
                  : c.status === 'sent'
                    ? 'bg-[#2f5bff]'
                    : 'bg-[#b7791f]';
              const statusTip =
                c.status === 'replied'
                  ? 'Replied · click to reset'
                  : c.status === 'sent'
                    ? 'Sent · click to mark replied'
                    : 'Pending · click to mark sent';
              return (
                <div
                  key={c.id}
                  className="flex items-center justify-between gap-2.5 px-4 py-2.5 hover:bg-[#f9f9f7]"
                >
                  <button
                    type="button"
                    onClick={() => onPeekJob(c.jobId, 'summary')}
                    className="flex min-w-0 flex-1 cursor-pointer items-center gap-2.5 border-0 bg-transparent p-0 text-left"
                  >
                    <Tooltip label={`${c.channel === 'linkedin' ? 'LinkedIn' : 'Email'} · ${c.note}`} side="top">
                      <span className="relative flex h-[28px] w-[28px] shrink-0 items-center justify-center rounded-[7px] bg-[#f4f4f1] text-[#52514c]">
                        {c.channel === 'linkedin' ? (
                          <Linkedin className="h-3.5 w-3.5 text-[#1e42c5]" />
                        ) : (
                          <Mail className="h-3.5 w-3.5 text-[#52514c]" />
                        )}
                        <span
                          className={`absolute -right-0.5 -top-0.5 h-2 w-2 rounded-full ring-2 ring-white ${statusColor}`}
                        />
                      </span>
                    </Tooltip>
                    <div className="min-w-0">
                      <div className="truncate text-[13px] font-semibold text-[#121212]">
                        {c.name} <span className="font-normal text-[#68665f]">· {c.company}</span>
                      </div>
                      <div className="truncate text-[11.5px] text-[#68665f]">{c.role}</div>
                    </div>
                  </button>

                  <IconButton
                    size="xs"
                    variant={c.status === 'replied' ? 'secondary' : c.status === 'sent' ? 'ghost' : 'primary'}
                    label={statusTip}
                    tooltipSide="left"
                    disabled={readOnly}
                    onClick={() => onCycleContactStatus(c.id)}
                    icon={
                      c.status === 'replied' ? (
                        <Check className="h-3.5 w-3.5 text-[#1f8a5b]" />
                      ) : (
                        <Send className="h-3 w-3" />
                      )
                    }
                  />
                </div>
              );
            })}
          </div>
        </section>
      </div>
    </div>
  );
}
