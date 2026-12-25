import { useEffect, useState } from 'react';
import {
  Activity,
  Bot,
  Check,
  FileText,
  Gauge,
  Hand,
  KeyRound,
  Maximize2,
  RefreshCw,
  ScrollText,
  Send,
  X,
} from 'lucide-react';
import { FormQuestion, JobDetailTab, JobRecord } from '../types';
import { IconButton, ScoreRing, StatusPill, Tooltip } from './ui';

interface JobPeekDrawerProps {
  job: JobRecord | null;
  initialTab: JobDetailTab;
  readOnly: boolean;
  onClose: () => void;
  onExpandFull: (jobId: string, tab: JobDetailTab) => void;
  onMarkApplied: (jobId: string) => void;
  onRetailor: (jobId: string) => void;
  onSubmitOtpCode: (jobId: string, code: string) => void;
  onApproveQuestions: (jobId: string, questions: FormQuestion[]) => void;
}

export function JobPeekDrawer({
  job,
  initialTab,
  readOnly,
  onClose,
  onExpandFull,
  onMarkApplied,
  onRetailor,
  onSubmitOtpCode,
  onApproveQuestions,
}: JobPeekDrawerProps) {
  const [tab, setTab] = useState<JobDetailTab>(initialTab);
  const [otp, setOtp] = useState('849201');

  useEffect(() => {
    setTab(initialTab);
  }, [job?.id, initialTab]);

  const activeTab = tab;

  if (!job) return null;

  const tabs: { key: JobDetailTab; label: string; icon: React.ReactNode }[] = [
    { key: 'summary', label: 'Summary', icon: <Gauge className="h-3.5 w-3.5" /> },
    { key: 'fit', label: 'Fit', icon: <Activity className="h-3.5 w-3.5" /> },
    { key: 'pdf', label: 'PDF', icon: <FileText className="h-3.5 w-3.5" /> },
    { key: 'jd', label: 'JD', icon: <ScrollText className="h-3.5 w-3.5" /> },
  ];

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div
        className="animate-fade-in fixed inset-0 bg-black/22 backdrop-blur-[1px]"
        onClick={onClose}
        aria-hidden="true"
      />
      <aside
        role="dialog"
        aria-label={`${job.company} quick peek`}
        className="animate-slide-right relative z-10 flex h-full w-full max-w-[520px] flex-col border-l border-[#cfcdc6] bg-white shadow-[-10px_0_32px_rgba(17,17,17,0.12)]"
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-3 border-b border-[#e4e3de] px-5 py-3.5">
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <h2 className="m-0 truncate text-[16px] font-bold tracking-[-0.015em] text-[#121212]">
                {job.company}
              </h2>
              <StatusPill status={job.status} />
              {job.channel ? (
                <Tooltip label={job.channel === 'Auto' ? 'Auto-apply' : 'Manual'} side="bottom">
                  <span className="inline-flex text-[#52514c]">
                    {job.channel === 'Auto' ? (
                      <Bot className="h-3.5 w-3.5 text-[#1e42c5]" />
                    ) : (
                      <Hand className="h-3.5 w-3.5 text-[#835310]" />
                    )}
                  </span>
                </Tooltip>
              ) : null}
            </div>
            <div className="mt-0.5 truncate text-[12.5px] text-[#52514c]">
              {job.title} · {job.location}
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-1">
            {job.status !== 'submitted' ? (
              <IconButton
                icon={<Check className="h-3.5 w-3.5" />}
                label="Mark applied"
                variant="primary"
                size="sm"
                disabled={readOnly}
                onClick={() => onMarkApplied(job.id)}
              />
            ) : null}
            <IconButton
              icon={<RefreshCw className="h-3.5 w-3.5" />}
              label="Retailor"
              size="sm"
              disabled={readOnly}
              onClick={() => onRetailor(job.id)}
            />
            <IconButton
              icon={<Maximize2 className="h-3.5 w-3.5" />}
              label="Open full view"
              size="sm"
              variant="ghost"
              onClick={() => onExpandFull(job.id, activeTab)}
            />
            <IconButton
              icon={<X className="h-4 w-4" />}
              label="Close peek"
              shortcut="Esc"
              size="sm"
              variant="ghost"
              onClick={onClose}
            />
          </div>
        </div>

        {/* Inline OTP Quick Action */}
        {job.status === 'needs' && job.needsKind === 'code' ? (
          <div className="flex items-center justify-between gap-2 border-b border-[#f0cdc4] bg-[#fff5f2] px-5 py-2.5">
            <div className="flex items-center gap-2 text-[12.5px] font-medium text-[#7b2513]">
              <KeyRound className="h-3.5 w-3.5" />
              <span>OTP code required</span>
            </div>
            <div className="flex items-center gap-1.5">
              <input
                value={otp}
                onChange={(e) => setOtp(e.target.value)}
                aria-label="OTP code"
                className="h-[28px] w-[100px] rounded-[6px] border border-[#d9b0a5] bg-white px-2 font-mono text-[12.5px] tracking-[0.14em]"
              />
              <IconButton
                icon={<Send className="h-3.5 w-3.5" />}
                label="Send code & resume"
                variant="primary"
                size="sm"
                disabled={readOnly}
                onClick={() => onSubmitOtpCode(job.id, otp)}
              />
            </div>
          </div>
        ) : null}

        {/* Icon Tabs */}
        <div className="flex items-center gap-1 border-b border-[#e4e3de] bg-[#f9f9f7] px-4 py-1.5">
          {tabs.map((t) => (
            <button
              key={t.key}
              type="button"
              onClick={() => setTab(t.key)}
              className={`inline-flex h-[28px] cursor-pointer items-center gap-1.5 rounded-[6px] px-2.5 text-[12px] font-medium transition-colors ${
                activeTab === t.key
                  ? 'bg-white text-[#121212] shadow-xs'
                  : 'text-[#52514c] hover:text-[#121212]'
              }`}
            >
              {t.icon}
              {t.label}
            </button>
          ))}
        </div>

        {/* Body */}
        <div className="flex flex-1 flex-col gap-4 overflow-y-auto px-5 py-4 thin-scroll">
          {activeTab === 'summary' ? (
            <>
              <div className="flex items-center gap-4">
                <ScoreRing value={job.tailoringScore ?? job.matchPct} size={68} thickness={6} />
                <div className="flex flex-col gap-1">
                  <div className="text-[13.5px] font-semibold text-[#121212]">
                    Match {job.matchPct}% · Tailoring {job.tailoringScore ?? '—'}
                  </div>
                  <div className="text-[12px] text-[#52514c]">{job.tailoringAngle}</div>
                </div>
              </div>

              <p className="m-0 text-[13px] leading-relaxed text-[#52514c]">{job.summary}</p>

              {job.status === 'needs' && job.questions.some((q) => q.needsReview) ? (
                <div className="flex flex-col gap-2 rounded-[8px] border border-[#ebcbc2] bg-[#fffaf8] p-3">
                  <div className="flex items-center justify-between">
                    <span className="text-[12px] font-semibold text-[#7b2513]">
                      Open questions ({job.questions.filter((q) => q.needsReview).length})
                    </span>
                    <IconButton
                      icon={<Check className="h-3.5 w-3.5" />}
                      label="Approve & submit answers"
                      variant="primary"
                      size="xs"
                      disabled={readOnly}
                      tooltipSide="left"
                      onClick={() => onApproveQuestions(job.id, job.questions)}
                    />
                  </div>
                  {job.questions
                    .filter((q) => q.needsReview)
                    .map((q) => (
                      <div key={q.id} className="text-[12px] text-[#52514c]">
                        <div className="font-medium text-[#121212]">{q.label}</div>
                        <div className="mt-0.5 italic">{q.answer}</div>
                      </div>
                    ))}
                </div>
              ) : null}

              <div>
                <div className="mb-1.5 text-[11px] font-semibold uppercase tracking-[0.05em] text-[#68665f]">
                  Keywords
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {job.keywords.map((k) => (
                    <span
                      key={k}
                      className="rounded-[5px] border border-[#e4e3de] bg-[#f9f9f7] px-2 py-0.5 font-mono text-[11px] text-[#52514c]"
                    >
                      {k}
                    </span>
                  ))}
                </div>
              </div>
            </>
          ) : null}

          {activeTab === 'fit' ? (
            <div className="flex flex-col gap-3">
              {job.rubric.map((row) => (
                <div
                  key={row.label}
                  className="grid grid-cols-[150px_1fr_34px] items-center gap-3 text-[12px]"
                >
                  <span className="truncate text-[#121212]">{row.label}</span>
                  <div className="h-[6px] overflow-hidden rounded-full bg-[#ecebe6]">
                    <div
                      className="h-full rounded-full"
                      style={{
                        width: `${row.score}%`,
                        backgroundColor:
                          row.score >= 90 ? '#1f8a5b' : row.score >= 75 ? '#b7791f' : '#d14a2b',
                      }}
                    />
                  </div>
                  <span className="text-right tabular-nums text-[#52514c]">{row.score}</span>
                </div>
              ))}
              {job.gapList.length > 0 ? (
                <div className="mt-2 flex flex-col gap-1.5">
                  <div className="text-[11px] font-semibold uppercase tracking-[0.05em] text-[#68665f]">
                    Gaps
                  </div>
                  {job.gapList.map((g, i) => (
                    <div
                      key={i}
                      className="rounded-[6px] border border-[#e4e3de] bg-[#f9f9f7] px-2.5 py-2 text-[12px] text-[#52514c]"
                    >
                      {g.text}
                    </div>
                  ))}
                </div>
              ) : null}
            </div>
          ) : null}

          {activeTab === 'pdf' ? (
            <div className="rounded-[8px] border border-[#cfcdc6] bg-[#e9e8e2] p-4">
              <div className="border border-[#d8d6ce] bg-white px-5 py-4 text-[11px] leading-relaxed text-[#181817] shadow-sm">
                <div className="mb-2 border-b border-[#181817] pb-1.5">
                  <div className="text-[15px] font-bold">Silvia Wang</div>
                  <div className="text-[10px] text-[#52514c]">
                    Toronto, ON · silvia@example.com · {job.pdfFilename}
                  </div>
                </div>
                <div className="font-semibold">Northstar Cloud — Senior Platform Engineer</div>
                <ul className="mt-1 list-disc space-y-0.5 pl-4 text-[#363531]">
                  <li>Architected multi-region Go control planes serving 120k RPS.</li>
                  <li>Built Kubernetes autoscaling operators with OpenTelemetry SLO alerts.</li>
                  <li>Migrated checkpoints to PostgreSQL + gRPC with zero dropped builds.</li>
                </ul>
              </div>
            </div>
          ) : null}

          {activeTab === 'jd' ? (
            <div className="flex flex-col gap-2.5 text-[13px] leading-relaxed text-[#52514c]">
              <p className="m-0">{job.jdIntro}</p>
              <ul className="m-0 list-disc space-y-1 pl-5">
                {job.jdBullets.map((b, i) => (
                  <li key={i}>{b}</li>
                ))}
              </ul>
              <p className="m-0 text-[12px] text-[#68665f]">
                <strong className="text-[#121212]">Nice to have:</strong> {job.jdNiceToHave}
              </p>
            </div>
          ) : null}
        </div>
      </aside>
    </div>
  );
}
