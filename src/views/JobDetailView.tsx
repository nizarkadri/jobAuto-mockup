import { useEffect, useRef, useState } from 'react';
import {
  Activity,
  Ban,
  Bot,
  Check,
  ChevronLeft,
  ClipboardList,
  Code,
  Download,
  ExternalLink,
  FileText,
  FlaskConical,
  Gauge,
  Hand,
  Lock,
  MoreHorizontal,
  RefreshCw,
  ScrollText,
  Send,
  X,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { FormQuestion, JobDetailTab, JobRecord } from '../types';
import { Button, IconButton, ScoreRing, SourceTag, StatusPill, Tooltip } from '../components/ui';

interface JobDetailViewProps {
  job: JobRecord;
  activeTab: JobDetailTab;
  onChangeTab: (tab: JobDetailTab) => void;
  readOnly: boolean;
  onBack: () => void;
  onMarkApplied: (jobId: string) => void;
  onRetailor: (jobId: string) => void;
  onSkip: (jobId: string) => void;
  onRescore: (jobId: string) => void;
  onAcceptPdfQa: (jobId: string) => void;
  onDryRun: (jobId: string) => void;
  onInvalidateAndResume: (jobId: string) => void;
  onSubmitOtpCode: (jobId: string, code: string) => void;
  onApproveQuestions: (jobId: string, questions: FormQuestion[]) => void;
  onToast: (title: string, subtitle?: string, tone?: 'success' | 'warning' | 'error' | 'info') => void;
}

function highlightKeywords(text: string, keywords: string[], enabled: boolean) {
  if (!enabled || keywords.length === 0) return text;
  const escaped = keywords.map((k) => k.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
  const re = new RegExp(`\\b(${escaped.join('|')})\\b`, 'gi');
  const parts = text.split(re);
  return parts.map((part, idx) =>
    keywords.some((k) => k.toLowerCase() === part.toLowerCase()) ? (
      <span key={idx} className="kw-highlight">
        {part}
      </span>
    ) : (
      <span key={idx}>{part}</span>
    )
  );
}

export function JobDetailView({
  job,
  activeTab,
  onChangeTab,
  readOnly,
  onBack,
  onMarkApplied,
  onRetailor,
  onSkip,
  onRescore,
  onAcceptPdfQa,
  onDryRun,
  onInvalidateAndResume,
  onSubmitOtpCode,
  onApproveQuestions,
  onToast,
}: JobDetailViewProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [highlightJd, setHighlightJd] = useState(true);
  const [showTex, setShowTex] = useState(false);
  const [pdfZoom, setPdfZoom] = useState(100);
  const [draftQuestions, setDraftQuestions] = useState<FormQuestion[]>(job.questions);
  const [otpCode, setOtpCode] = useState('849201');
  const [shotZoomed, setShotZoomed] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setDraftQuestions(job.questions);
  }, [job.id, job.questions]);

  useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setMenuOpen(false);
        setShotZoomed(false);
      }
    };
    document.addEventListener('mousedown', onDocClick);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDocClick);
      document.removeEventListener('keydown', onKey);
    };
  }, []);

  const updateQuestion = (id: string, patch: Partial<FormQuestion>) => {
    setDraftQuestions((prev) => prev.map((q) => (q.id === id ? { ...q, ...patch } : q)));
  };

  const reviewCount = draftQuestions.filter((q) => q.needsReview).length;

  const tabs: { key: JobDetailTab; label: string; icon: React.ReactNode; count?: number }[] = [
    { key: 'summary', label: 'Summary', icon: <Gauge className="h-3.5 w-3.5" /> },
    { key: 'fit', label: 'Fit', icon: <Activity className="h-3.5 w-3.5" /> },
    { key: 'pdf', label: 'PDF', icon: <FileText className="h-3.5 w-3.5" /> },
    { key: 'jd', label: 'JD', icon: <ScrollText className="h-3.5 w-3.5" /> },
    { key: 'form', label: 'Form', icon: <ClipboardList className="h-3.5 w-3.5" />, count: reviewCount || undefined },
    { key: 'activity', label: 'Log', icon: <RefreshCw className="h-3.5 w-3.5" /> },
  ];

  const handleDownloadPdfMock = () => {
    const content = `jobs. Resume Preview\n\nSilvia Wang\nTarget: ${job.company} — ${job.title}\nFile: ${job.pdfFilename}\nSHA-256: ${job.pdfSha}\nScore: ${job.tailoringScore ?? 'N/A'}\n`;
    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = job.pdfFilename.replace(/\.pdf$/, '_preview.txt');
    a.click();
    URL.revokeObjectURL(url);
    onToast('Downloaded preview artifact', job.pdfFilename, 'info');
  };

  return (
    <div className="flex flex-col gap-4">
      {/* Breadcrumb + Header */}
      <div className="flex flex-col gap-2">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex w-fit cursor-pointer items-center gap-1 border-0 bg-transparent p-0 text-[12.5px] font-medium text-[#68665f] hover:text-[#121212]"
        >
          <ChevronLeft className="h-3.5 w-3.5" /> Jobs
        </button>

        <header className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h1 className="m-0 text-[25px] font-bold leading-[1.2] tracking-[-0.02em] text-[#121212]">
              {job.company} · {job.title}
            </h1>
            <div className="mt-1.5 flex flex-wrap items-center gap-2">
              <span className="text-[13px] text-[#52514c]">{job.location}</span>
              <span className="text-[#a1a09a]">·</span>
              <SourceTag source={job.source} />
              <span className="inline-flex h-[21px] items-center rounded-[5px] border border-[#e4e3de] bg-[#f9f9f7] px-2 font-mono text-[11px] text-[#52514c]">
                {job.id}
              </span>
              <StatusPill status={job.status} />
              {job.channel ? (
                <Tooltip label={`${job.channel} apply`} side="bottom">
                  <span
                    className={`inline-flex h-[22px] w-[22px] items-center justify-center rounded-full border ${
                      job.channel === 'Auto'
                        ? 'border-[#2f5bff]/35 bg-[#eef3ff] text-[#1e42c5]'
                        : 'border-[#b7791f]/35 bg-[#fef8eb] text-[#835310]'
                    }`}
                  >
                    {job.channel === 'Auto' ? (
                      <Bot className="h-3 w-3" />
                    ) : (
                      <Hand className="h-3 w-3" />
                    )}
                  </span>
                </Tooltip>
              ) : null}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            {job.status !== 'submitted' ? (
              <IconButton
                variant="primary"
                label={job.status === 'needs' ? 'Mark applied / apply anyway' : 'Mark applied'}
                tooltipSide="bottom"
                disabled={readOnly}
                onClick={() => onMarkApplied(job.id)}
                icon={<Check className="h-4 w-4" />}
              />
            ) : null}
            <IconButton
              label="Retailor résumé"
              tooltipSide="bottom"
              disabled={readOnly}
              onClick={() => onRetailor(job.id)}
              icon={<RefreshCw className="h-3.5 w-3.5" />}
            />
            {job.status !== 'closed' && job.status !== 'submitted' ? (
              <IconButton
                variant="ghost"
                label="Skip job"
                tooltipSide="bottom"
                disabled={readOnly}
                onClick={() => onSkip(job.id)}
                icon={<Ban className="h-3.5 w-3.5" />}
              />
            ) : null}

            {/* Fixed Overflow Dropdown: closed by default, clean layering */}
            <div className="relative" ref={menuRef}>
              <IconButton
                label="More actions"
                tooltipSide="bottom"
                aria-expanded={menuOpen}
                active={menuOpen}
                onClick={() => setMenuOpen((v) => !v)}
                icon={<MoreHorizontal className="h-4 w-4" />}
              />
              {menuOpen ? (
                <div className="animate-scale-in absolute right-0 top-[calc(100%+6px)] z-30 w-[224px] rounded-[10px] border border-[#cfcdc6] bg-white p-1.5 shadow-[0_10px_28px_rgba(17,17,17,0.12)]">
                  <button
                    type="button"
                    disabled={readOnly}
                    onClick={() => {
                      setMenuOpen(false);
                      onRescore(job.id);
                    }}
                    className="flex w-full cursor-pointer items-center rounded-[5px] px-2.5 py-1.5 text-left text-[12.5px] text-[#121212] hover:bg-[#f9f9f7] disabled:opacity-45"
                  >
                    Rescore (no rewrite)
                  </button>
                  <button
                    type="button"
                    disabled={readOnly}
                    onClick={() => {
                      setMenuOpen(false);
                      onAcceptPdfQa(job.id);
                    }}
                    className="flex w-full cursor-pointer items-center rounded-[5px] px-2.5 py-1.5 text-left text-[12.5px] text-[#121212] hover:bg-[#f9f9f7] disabled:opacity-45"
                  >
                    Accept PDF QA
                  </button>
                  <button
                    type="button"
                    disabled={readOnly}
                    onClick={() => {
                      setMenuOpen(false);
                      onToast('Re-run Match queued', `${job.company} scored ${job.matchPct}%`, 'info');
                    }}
                    className="flex w-full cursor-pointer items-center rounded-[5px] px-2.5 py-1.5 text-left text-[12.5px] text-[#121212] hover:bg-[#f9f9f7] disabled:opacity-45"
                  >
                    Re-run Match
                  </button>
                  <div className="my-1 h-px bg-[#e4e3de]" />
                  <button
                    type="button"
                    disabled={readOnly}
                    onClick={() => {
                      setMenuOpen(false);
                      onInvalidateAndResume(job.id);
                    }}
                    className="flex w-full cursor-pointer items-center rounded-[5px] px-2.5 py-1.5 text-left text-[12.5px] text-[#121212] hover:bg-[#f9f9f7] disabled:opacity-45"
                  >
                    Invalidate &amp; Resume
                  </button>
                  <button
                    type="button"
                    disabled={readOnly}
                    onClick={() => {
                      setMenuOpen(false);
                      onDryRun(job.id);
                    }}
                    className="flex w-full cursor-pointer items-center rounded-[5px] px-2.5 py-1.5 text-left text-[12.5px] text-[#121212] hover:bg-[#f9f9f7] disabled:opacity-45"
                  >
                    Dry-run Apply
                  </button>
                  <div className="my-1 h-px bg-[#e4e3de]" />
                  <button
                    type="button"
                    disabled={readOnly}
                    onClick={() => {
                      setMenuOpen(false);
                      onSkip(job.id);
                    }}
                    className="flex w-full cursor-pointer items-center rounded-[5px] px-2.5 py-1.5 text-left text-[12.5px] text-[#d14a2b] hover:bg-[#fff5f2] disabled:opacity-45"
                  >
                    Abort / Cleanup
                  </button>
                </div>
              ) : null}
            </div>
          </div>
        </header>
      </div>

      {/* Inline OTP Verification Card (when needsKind === 'code') */}
      {job.status === 'needs' && job.needsKind === 'code' ? (
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-[10px] border border-[#ebcbc2] bg-[#fffaf8] px-5 py-4">
          <div className="flex flex-col gap-1">
            <div className="flex items-center gap-2">
              <StatusPill status="needs" labelOverride="OTP required" />
              <strong className="text-[14px] text-[#121212]">Enter Greenhouse email security code</strong>
            </div>
            <span className="text-[12.5px] text-[#52514c]">
              Sent to silvia@example.com · {job.attemptLabel}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <input
              value={otpCode}
              onChange={(e) => setOtpCode(e.target.value)}
              className="h-[33px] w-[124px] rounded-[6px] border border-[#d9b0a5] bg-white px-3 font-mono text-[14px] tracking-[0.16em] text-[#121212]"
            />
            <IconButton
              variant="primary"
              label="Send code & resume"
              tooltipSide="top"
              disabled={readOnly}
              onClick={() => onSubmitOtpCode(job.id, otpCode)}
              icon={<Send className="h-3.5 w-3.5" />}
            />
          </div>
        </div>
      ) : null}

      {/* Focused Review Card (when needsKind === 'captcha' and has open questions) */}
      {job.status === 'needs' && job.needsKind === 'captcha' && draftQuestions.length > 0 ? (
        <div className="rounded-[10px] border border-[#ebcbc2] bg-[#fffaf8] p-5">
          <div className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
            <div className="flex min-w-0 flex-1 flex-col gap-3">
              <div className="flex flex-wrap items-center gap-2">
                <StatusPill status="needs" labelOverride="Action required" />
                <strong className="text-[14px] text-[#121212]">
                  {reviewCount} open application question{reviewCount === 1 ? '' : 's'} need your review
                </strong>
                <span className="font-mono text-[11.5px] text-[#68665f]">{job.attemptLabel}</span>
              </div>

              <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                {draftQuestions
                  .filter((q) => q.needsReview)
                  .map((q) => (
                    <div key={q.id} className="flex flex-col gap-1.5">
                      <label className="text-[12px] font-medium text-[#52514c]">{q.label}</label>
                      {q.type === 'textarea' ? (
                        <textarea
                          rows={2}
                          value={q.answer}
                          onChange={(e) => updateQuestion(q.id, { answer: e.target.value })}
                          className="rounded-[6px] border border-[#cfcdc6] bg-white px-2.5 py-2 text-[13px] text-[#121212] focus:border-[#2f5bff] focus:outline-none focus:ring-3 focus:ring-[#2f5bff]/20"
                        />
                      ) : (
                        <input
                          value={q.answer}
                          onChange={(e) => updateQuestion(q.id, { answer: e.target.value })}
                          className="h-[33px] rounded-[6px] border border-[#cfcdc6] bg-white px-2.5 text-[13px] text-[#121212] focus:border-[#2f5bff] focus:outline-none focus:ring-3 focus:ring-[#2f5bff]/20"
                        />
                      )}
                      <div className="flex items-center gap-4 text-[12px] text-[#52514c]">
                        <label className="inline-flex cursor-pointer items-center gap-1.5">
                          <input
                            type="checkbox"
                            checked={q.saveAnswer}
                            onChange={(e) => updateQuestion(q.id, { saveAnswer: e.target.checked })}
                            className="accent-[#2f5bff]"
                          />
                          Save answer
                        </label>
                        <label className="inline-flex cursor-pointer items-center gap-1.5">
                          <input
                            type="checkbox"
                            checked={q.rememberAsFact}
                            onChange={(e) =>
                              updateQuestion(q.id, { rememberAsFact: e.target.checked })
                            }
                            className="accent-[#2f5bff]"
                          />
                          Remember as fact
                        </label>
                      </div>
                    </div>
                  ))}
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <IconButton
                  variant="primary"
                  size="sm"
                  label="Approve & submit"
                  tooltipSide="top"
                  disabled={readOnly}
                  onClick={() => onApproveQuestions(job.id, draftQuestions)}
                  icon={<Check className="h-3.5 w-3.5" />}
                />
                <IconButton
                  size="sm"
                  label="Dry-run apply"
                  tooltipSide="top"
                  disabled={readOnly}
                  onClick={() => onDryRun(job.id)}
                  icon={<FlaskConical className="h-3.5 w-3.5" />}
                />
                <span className="text-[12px] text-[#68665f]">
                  Fact-checker verified · zero ungrounded claims
                </span>
              </div>
            </div>

            {/* Live step4.png capture thumb (clickable to enlarge) */}
            <button
              type="button"
              onClick={() => setShotZoomed(true)}
              className="w-full shrink-0 cursor-pointer rounded-[8px] border border-[#cfcdc6] bg-[#fbfbfa] p-2 text-left transition-colors hover:border-[#2f5bff] lg:w-[214px]"
            >
              <div className="mb-1.5 flex items-center gap-1">
                <i className="block h-1.5 w-1.5 rounded-full bg-[#d4d2cb]" />
                <i className="block h-1.5 w-1.5 rounded-full bg-[#d4d2cb]" />
                <i className="block h-1.5 w-1.5 rounded-full bg-[#d4d2cb]" />
                <span className="ml-1 font-mono text-[9.5px] text-[#68665f]">step4.png</span>
              </div>
              <div className="flex flex-col gap-1.5 rounded-[4px] border border-[#e6e5e0] bg-white p-2">
                <div className="h-[6px] w-1/2 rounded-[2px] bg-[#2c2c2a]" />
                <div className="h-[5px] w-4/5 rounded-[2px] bg-[#e8e7e2]" />
                <div className="h-[14px] rounded-[3px] border border-[#d7d5ce] bg-[#fafaf8]" />
                <div className="h-[14px] rounded-[3px] border border-[#d14a2b] bg-[#fff7f5]" />
                <div className="mt-0.5 h-[5px] w-2/5 rounded-[2px] bg-[#cbd7ff]" />
              </div>
              <div className="mt-1.5 text-center text-[10.5px] text-[#68665f]">
                Live capture · click to inspect
              </div>
            </button>
          </div>
        </div>
      ) : null}

      {/* Read-only Curator Note */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-[10px] border border-[#e4e3de] bg-[#f9f9f7] px-3.5 py-2.5 text-[12.5px] text-[#52514c]">
        <div className="flex min-w-0 items-center gap-2">
          <Lock className="h-3.5 w-3.5 shrink-0 text-[#68665f]" />
          <span>
            <strong className="text-[#121212]">Curator Note:</strong> “{job.curatorNote}”
          </span>
        </div>
        <span className="inline-flex h-[21px] shrink-0 items-center rounded-[5px] border border-[#e4e3de] bg-white px-2 text-[11px] font-medium text-[#52514c]">
          Read-only advisory · not used in tailoring
        </span>
      </div>

      {/* Interactive Tabs Bar */}
      <div className="flex items-center gap-5 overflow-x-auto border-b border-[#e4e3de] thin-scroll">
        {tabs.map((t) => {
          const active = activeTab === t.key;
          return (
            <button
              key={t.key}
              type="button"
              onClick={() => onChangeTab(t.key)}
              className={`-mb-px inline-flex shrink-0 cursor-pointer items-center gap-1.5 whitespace-nowrap border-b-2 px-0 py-2.5 text-[13px] transition-colors ${
                active
                  ? 'border-[#2f5bff] font-semibold text-[#121212]'
                  : 'border-transparent font-medium text-[#52514c] hover:text-[#121212]'
              }`}
            >
              {t.icon}
              {t.label}
              {t.count ? (
                <span className="rounded-full bg-[#d14a2b]/12 px-1.5 text-[11px] font-semibold tabular-nums text-[#a13219]">
                  {t.count}
                </span>
              ) : null}
            </button>
          );
        })}
      </div>

      {/* TAB 1: SUMMARY */}
      {activeTab === 'summary' ? (
        <div className="grid grid-cols-1 items-start gap-4 xl:grid-cols-2">
          <div className="flex flex-col gap-3.5 rounded-[10px] border border-[#e4e3de] bg-white p-5 shadow-[0_1px_2px_rgba(17,17,17,0.04)]">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="m-0 text-[14px] font-semibold text-[#121212]">What this job is about</h3>
              <div className="flex flex-wrap gap-1.5">
                {job.seniorityTags.map((tag) => (
                  <span
                    key={tag}
                    className="inline-flex h-[21px] items-center rounded-[5px] border border-[#e4e3de] bg-[#f9f9f7] px-2 text-[11px] font-medium text-[#52514c]"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </div>
            <p className="m-0 text-[13.5px] leading-[1.55] text-[#52514c]">{job.summary}</p>
            <div>
              <div className="mb-1.5 text-[11px] font-semibold uppercase tracking-[0.05em] text-[#68665f]">
                Core must-haves
              </div>
              <ul className="m-0 flex flex-col gap-1 pl-4 text-[13px] text-[#121212]">
                {job.mustHaves.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </div>
            <div>
              <div className="mb-1.5 text-[11px] font-semibold uppercase tracking-[0.05em] text-[#68665f]">
                What they value
              </div>
              <div className="flex flex-wrap gap-1.5">
                {job.values.map((v) => (
                  <span
                    key={v}
                    className="inline-flex h-[22px] items-center rounded-[5px] border border-[#e4e3de] bg-[#f9f9f7] px-2 text-[11.5px] text-[#52514c]"
                  >
                    {v}
                  </span>
                ))}
              </div>
            </div>
          </div>

          <div className="flex flex-col gap-3.5 rounded-[10px] border border-[#e4e3de] bg-white p-5 shadow-[0_1px_2px_rgba(17,17,17,0.04)]">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3.5">
                <ScoreRing value={job.tailoringScore ?? job.matchPct} size={76} thickness={7} />
                <div className="flex flex-col gap-1.5">
                  <h3 className="m-0 text-[14px] font-semibold text-[#121212]">How your résumé fits</h3>
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="inline-flex h-[20px] items-center rounded-full bg-[#2f5bff]/10 px-2 text-[11px] font-semibold text-[#1e42c5]">
                      Match {job.matchPct}%
                    </span>
                    <span className="inline-flex h-[20px] items-center rounded-full bg-[#1f8a5b]/10 px-2 text-[11px] font-semibold text-[#14633f]">
                      Tailoring {job.tailoringScore ?? '—'}
                    </span>
                    <span className="inline-flex h-[20px] items-center rounded-full border border-[#cfcdc6] bg-white px-2 text-[11px] font-medium text-[#52514c]">
                      {job.status === 'closed' ? 'Qualify: NO' : 'Qualify: YES'}
                    </span>
                  </div>
                </div>
              </div>
              <IconButton
                size="sm"
                label="Open résumé PDF"
                tooltipSide="top"
                onClick={() => onChangeTab('pdf')}
                icon={<FileText className="h-3.5 w-3.5" />}
              />
            </div>

            <div className="rounded-[6px] border border-[#e4e3de] bg-[#f9f9f7] px-3 py-2 text-[12.5px] text-[#52514c]">
              <strong className="text-[#121212]">Tailoring angle:</strong> {job.tailoringAngle}
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <div className="mb-1 text-[11px] font-semibold uppercase tracking-[0.05em] text-[#1f8a5b]">
                  Key strengths
                </div>
                <ul className="m-0 flex flex-col gap-1 pl-4 text-[12.5px] text-[#52514c]">
                  {job.strengths.map((s) => (
                    <li key={s}>{s}</li>
                  ))}
                </ul>
              </div>
              <div>
                <div className="mb-1 text-[11px] font-semibold uppercase tracking-[0.05em] text-[#b7791f]">
                  Honest gaps
                </div>
                {job.gaps.length === 0 ? (
                  <p className="m-0 text-[12.5px] text-[#68665f]">No notable gaps flagged.</p>
                ) : (
                  <ul className="m-0 flex flex-col gap-1 pl-4 text-[12.5px] text-[#52514c]">
                    {job.gaps.map((g) => (
                      <li key={g}>{g}</li>
                    ))}
                  </ul>
                )}
              </div>
            </div>

            <div className="flex flex-wrap gap-1.5">
              {job.keywords.map((kw) => (
                <span
                  key={kw}
                  className="inline-flex h-[21px] items-center rounded-[5px] border border-[#e4e3de] bg-[#f9f9f7] px-2 font-mono text-[11px] text-[#52514c]"
                >
                  {kw}
                </span>
              ))}
            </div>
          </div>
        </div>
      ) : null}

      {/* TAB 2: FIT & REVIEW */}
      {activeTab === 'fit' ? (
        <div className="grid grid-cols-1 items-start gap-4 xl:grid-cols-[1.3fr_1fr]">
          <div className="flex flex-col gap-4 rounded-[10px] border border-[#e4e3de] bg-white p-5 shadow-[0_1px_2px_rgba(17,17,17,0.04)]">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3.5">
                <ScoreRing value={job.tailoringScore ?? job.matchPct} size={76} thickness={7} />
                <div>
                  <h3 className="m-0 text-[16px] font-semibold text-[#121212]">
                    Tailoring Rubric Breakdown
                  </h3>
                  <p className="mt-0.5 mb-0 text-[12.5px] text-[#52514c] tabular-nums">
                    Pass threshold: 90 · Entailment: {job.entailment.toFixed(2)} · Content recall:{' '}
                    {job.contentRecall.toFixed(2)}
                  </p>
                </div>
              </div>
              <IconButton
                size="sm"
                label="Rescore without rewrite"
                tooltipSide="top"
                disabled={readOnly}
                onClick={() => onRescore(job.id)}
                icon={<RefreshCw className="h-3.5 w-3.5" />}
              />
            </div>

            <div className="flex flex-col gap-2.5">
              {job.rubric.map((row) => {
                const color =
                  row.score >= 90 ? '#1f8a5b' : row.score >= 75 ? '#b7791f' : '#d14a2b';
                return (
                  <div
                    key={row.label}
                    className="grid grid-cols-[170px_1fr_40px] items-center gap-3 text-[12.5px]"
                  >
                    <span className="truncate text-[#121212]">{row.label}</span>
                    <div className="h-[7px] overflow-hidden rounded-full bg-[#ecebe6]">
                      <div
                        className="h-full rounded-full transition-all"
                        style={{ width: `${row.score}%`, backgroundColor: color }}
                      />
                    </div>
                    <span className="text-right tabular-nums text-[#52514c]">{row.score}</span>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="flex flex-col gap-4 rounded-[10px] border border-[#e4e3de] bg-white p-5 shadow-[0_1px_2px_rgba(17,17,17,0.04)]">
            <h3 className="m-0 text-[14px] font-semibold text-[#121212]">Per-Reviewer Final Scores</h3>
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
              <div className="rounded-[8px] border border-[#e4e3de] bg-[#f9f9f7] p-3">
                <div className="font-mono text-[11px] text-[#68665f]">fact_checker</div>
                <div
                  className={`mt-1 text-[18px] font-bold tabular-nums ${
                    job.reviewerStatus.factChecker === 'PASS' ? 'text-[#1f8a5b]' : 'text-[#b7791f]'
                  }`}
                >
                  {job.reviewerStatus.factChecker}
                </div>
                <div className="text-[11px] text-[#68665f]">0 ungrounded bullets</div>
              </div>
              <div className="rounded-[8px] border border-[#e4e3de] bg-[#f9f9f7] p-3">
                <div className="font-mono text-[11px] text-[#68665f]">final_reviewer</div>
                <div
                  className={`mt-1 text-[18px] font-bold tabular-nums ${
                    (job.reviewerStatus.finalReviewer ?? 0) >= 90
                      ? 'text-[#1f8a5b]'
                      : 'text-[#b7791f]'
                  }`}
                >
                  {job.reviewerStatus.finalReviewer !== null
                    ? `${job.reviewerStatus.finalReviewer}/100`
                    : '—'}
                </div>
                <div className="text-[11px] text-[#68665f]">
                  {job.pdfQaAccepted ? '1-page PDF QA OK' : 'Pending QA'}
                </div>
              </div>
              <div className="rounded-[8px] border border-[#e4e3de] bg-[#f9f9f7] p-3">
                <div className="font-mono text-[11px] text-[#68665f]">answer_checker</div>
                <div
                  className={`mt-1 text-[18px] font-bold tabular-nums ${
                    job.reviewerStatus.answerChecker === 'PASS'
                      ? 'text-[#1f8a5b]'
                      : job.reviewerStatus.answerChecker === 'REVIEW'
                        ? 'text-[#b7791f]'
                        : 'text-[#68665f]'
                  }`}
                >
                  {job.reviewerStatus.answerChecker}
                </div>
                <div className="text-[11px] text-[#68665f]">
                  {reviewCount ? `${reviewCount} awaiting confirm` : 'All verified'}
                </div>
              </div>
            </div>

            <div>
              <div className="mb-2 text-[12px] font-semibold text-[#121212]">Gap List</div>
              {job.gapList.length === 0 ? (
                <p className="m-0 text-[12.5px] text-[#68665f]">No open tailoring gaps.</p>
              ) : (
                <div className="flex flex-col gap-2">
                  {job.gapList.map((g, i) => (
                    <div
                      key={i}
                      className="flex flex-wrap items-center justify-between gap-2 rounded-[7px] border border-[#e4e3de] px-3 py-2 text-[12.5px]"
                    >
                      <span className="text-[#121212]">{g.text}</span>
                      <span
                        className={`inline-flex h-[20px] items-center rounded-[5px] border px-2 text-[11px] font-medium ${
                          g.kind === 'fixable'
                            ? 'border-[#1f8a5b]/25 bg-[#1f8a5b]/10 text-[#14633f]'
                            : 'border-[#b7791f]/25 bg-[#b7791f]/10 text-[#835310]'
                        }`}
                      >
                        {g.kind}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      ) : null}

      {/* TAB 3: RÉSUMÉ PDF */}
      {activeTab === 'pdf' ? (
        <div className="flex flex-col gap-4 rounded-[10px] border border-[#e4e3de] bg-white p-5 shadow-[0_1px_2px_rgba(17,17,17,0.04)]">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <h3 className="m-0 text-[14px] font-semibold text-[#121212]">Compiled PDF</h3>
              <StatusPill
                status={job.pdfQaAccepted ? 'submitted' : 'manual'}
                labelOverride={job.pdfQaAccepted ? '1 page · QA Pass' : 'QA pending'}
              />
            </div>
            <div className="flex flex-wrap items-center gap-1.5">
              <IconButton
                size="sm"
                label="Zoom out"
                tooltipSide="top"
                onClick={() => setPdfZoom((z) => Math.max(75, z - 10))}
                icon={<ZoomOut className="h-3.5 w-3.5" />}
              />
              <span className="w-[40px] text-center font-mono text-[11.5px] text-[#52514c] tabular-nums">
                {pdfZoom}%
              </span>
              <IconButton
                size="sm"
                label="Zoom in"
                tooltipSide="top"
                onClick={() => setPdfZoom((z) => Math.min(130, z + 10))}
                icon={<ZoomIn className="h-3.5 w-3.5" />}
              />
              <IconButton
                size="sm"
                active={showTex}
                label={showTex ? 'Show PDF preview' : 'View .tex source'}
                tooltipSide="top"
                onClick={() => setShowTex((v) => !v)}
                icon={showTex ? <FileText className="h-3.5 w-3.5" /> : <Code className="h-3.5 w-3.5" />}
              />
              <IconButton
                variant="primary"
                size="sm"
                label="Download preview"
                tooltipSide="top"
                onClick={handleDownloadPdfMock}
                icon={<Download className="h-3.5 w-3.5" />}
              />
            </div>
          </div>

          {showTex ? (
            <div className="overflow-hidden rounded-[10px] border border-[#262624] bg-[#141413] font-mono text-[12px] leading-relaxed text-[#e9e8e3]">
              <div className="flex items-center justify-between border-b border-[#2c2c29] bg-[#1d1d1b] px-3 py-2 text-[11px] text-[#a7a6a0]">
                <span>{job.pdfFilename.replace('.pdf', '.tex')}</span>
                <span>Tectonic 0.15 · UTF-8</span>
              </div>
              <pre className="m-0 overflow-x-auto px-4 py-3 text-[12px]">
                {`\\documentclass[10pt,letterpaper]{article}
\\usepackage[margin=0.45in]{geometry}
% Tailored strictly for ${job.company} — ${job.title}
\\begin{document}
\\header{Silvia Wang}{Toronto, ON}{silvia@example.com}
\\section{Experience}
\\resumeHeading{Northstar Cloud}{2023 -- Present}
\\begin{itemize}
  \\item Architected multi-region Go control-plane services handling 120k RPS.
  \\item Built Kubernetes autoscaling operators with OpenTelemetry SLO alerts.
\\end{itemize}
\\end{document}`}
              </pre>
            </div>
          ) : (
            <div className="flex flex-col items-center gap-3 overflow-x-auto rounded-[10px] border border-[#cfcdc6] bg-[#e9e8e2] p-6">
              <div className="flex w-full max-w-[540px] items-center justify-between font-mono text-[11px] text-[#52514c]">
                <span>{job.pdfFilename}</span>
                <span>Page 1 / 1 · Tectonic 0.15</span>
              </div>
              <div
                className="w-full max-w-[540px] origin-top border border-[#d8d6ce] bg-white px-7 py-6 text-[11.5px] leading-[1.45] text-[#181817] shadow-[0_8px_20px_rgba(17,17,17,0.08)] transition-transform"
                style={{ transform: `scale(${pdfZoom / 100})` }}
              >
                <div className="mb-3 flex items-baseline justify-between gap-3 border-b-[1.5px] border-[#181817] pb-2">
                  <div>
                    <div className="text-[17px] font-bold tracking-[-0.02em]">Silvia Wang</div>
                    <div className="text-[10.5px] text-[#52514c]">
                      Toronto, ON · silvia@example.com · github.com/silviafeiwang
                    </div>
                  </div>
                  <span className="font-mono text-[9.5px] text-[#68665f]">sha {job.pdfSha}</span>
                </div>
                <div className="mb-1.5 border-b border-[#e4e3de] pb-0.5 text-[10px] font-bold uppercase tracking-[0.08em] text-[#3f3e3a]">
                  Experience
                </div>
                <div className="flex justify-between font-semibold">
                  <span>Northstar Cloud — Senior Platform Engineer</span>
                  <span className="font-normal text-[#68665f]">2023 – Present</span>
                </div>
                <ul className="mb-3 mt-1 list-disc space-y-0.5 pl-4 text-[#363531]">
                  <li>
                    {highlightKeywords(
                      'Architected multi-region Go control-plane services handling 120k RPS, cutting deploy p99 latency by 44%.',
                      job.matchedKeywords,
                      true
                    )}
                  </li>
                  <li>
                    {highlightKeywords(
                      'Built Kubernetes HPA & node-pool operators across 4 clusters with OpenTelemetry SLO alerts.',
                      job.matchedKeywords,
                      true
                    )}
                  </li>
                  <li>
                    {highlightKeywords(
                      'Migrated state checkpoints to PostgreSQL + gRPC streams with zero dropped builds.',
                      job.matchedKeywords,
                      true
                    )}
                  </li>
                </ul>
                <div className="flex justify-between font-semibold">
                  <span>Verve Systems — Backend Engineer</span>
                  <span className="font-normal text-[#68665f]">2020 – 2023</span>
                </div>
                <ul className="mb-3 mt-1 list-disc space-y-0.5 pl-4 text-[#363531]">
                  <li>Reduced container image pull cold-starts by 58% via regional registry caching.</li>
                  <li>Authored RFCs for tenant isolation and automated incident rollback playbooks.</li>
                </ul>
                <div className="mb-1 border-b border-[#e4e3de] pb-0.5 text-[10px] font-bold uppercase tracking-[0.08em] text-[#3f3e3a]">
                  Skills
                </div>
                <div className="text-[#363531]">
                  Go, Rust, Kubernetes, PostgreSQL, gRPC, OpenTelemetry, Linux, CI/CD
                </div>
              </div>
            </div>
          )}

          <div className="flex flex-wrap gap-2">
            <span className="rounded-[5px] border border-[#1f8a5b]/25 bg-[#1f8a5b]/10 px-2 py-0.5 text-[11.5px] font-medium text-[#14633f]">
              Page count: 1/1 ✓
            </span>
            <span className="rounded-[5px] border border-[#1f8a5b]/25 bg-[#1f8a5b]/10 px-2 py-0.5 text-[11.5px] font-medium text-[#14633f]">
              Margins ≥ 0.45in ✓
            </span>
            <span className="rounded-[5px] border border-[#1f8a5b]/25 bg-[#1f8a5b]/10 px-2 py-0.5 text-[11.5px] font-medium text-[#14633f]">
              0 orphan headings ✓
            </span>
            <span className="rounded-[5px] border border-[#1f8a5b]/25 bg-[#1f8a5b]/10 px-2 py-0.5 text-[11.5px] font-medium text-[#14633f]">
              Entailment {job.entailment.toFixed(2)} ✓
            </span>
          </div>
        </div>
      ) : null}

      {/* TAB 4: JOB DESCRIPTION */}
      {activeTab === 'jd' ? (
        <div className="flex flex-col gap-4 rounded-[10px] border border-[#e4e3de] bg-white p-5 shadow-[0_1px_2px_rgba(17,17,17,0.04)]">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <h3 className="m-0 text-[14px] font-semibold text-[#121212]">Captured Job Description</h3>
              <SourceTag source={job.source} />
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <label className="inline-flex cursor-pointer items-center gap-1.5 text-[12px] text-[#52514c]">
                <input
                  type="checkbox"
                  checked={highlightJd}
                  onChange={(e) => setHighlightJd(e.target.checked)}
                  className="accent-[#2f5bff]"
                />
                Highlight matched keywords
              </label>
              <Tooltip label="Open source URL" side="top">
                <a
                  href={job.sourceUrl}
                  target="_blank"
                  rel="noreferrer"
                  aria-label="Open source URL"
                  className="inline-flex h-[29px] w-[29px] items-center justify-center rounded-[7px] border border-[#cfcdc6] bg-white text-[#121212] transition-colors hover:bg-[#f9f9f7]"
                >
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
              </Tooltip>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-1.5 rounded-[8px] border border-[#e4e3de] bg-[#f9f9f7] px-3 py-2.5">
            <span className="mr-1 text-[11.5px] text-[#68665f]">
              Coverage ({job.matchedKeywords.length}/
              {job.matchedKeywords.length + job.missingKeywords.length}):
            </span>
            {job.matchedKeywords.map((k) => (
              <span
                key={k}
                className="rounded-[5px] border border-[#1f8a5b]/25 bg-[#1f8a5b]/10 px-2 py-0.5 font-mono text-[11px] text-[#14633f]"
              >
                {k} ✓
              </span>
            ))}
            {job.missingKeywords.map((k) => (
              <span
                key={k}
                className="rounded-[5px] border border-[#b7791f]/25 bg-[#b7791f]/10 px-2 py-0.5 font-mono text-[11px] text-[#835310]"
              >
                {k} (gap)
              </span>
            ))}
          </div>

          <div className="flex max-w-[78ch] flex-col gap-3 text-[13.5px] leading-[1.6] text-[#52514c]">
            <p className="m-0">
              <strong className="text-[#121212]">About the Role:</strong>{' '}
              {highlightKeywords(job.jdIntro, job.matchedKeywords, highlightJd)}
            </p>
            <div>
              <strong className="text-[#121212]">What You&apos;ll Do:</strong>
              <ul className="mt-1.5 flex flex-col gap-1 pl-5">
                {job.jdBullets.map((b, i) => (
                  <li key={i}>{highlightKeywords(b, job.matchedKeywords, highlightJd)}</li>
                ))}
              </ul>
            </div>
            <p className="m-0">
              <strong className="text-[#121212]">Nice to Have:</strong> {job.jdNiceToHave}
            </p>
          </div>
        </div>
      ) : null}

      {/* TAB 5: APPLICATION FORM */}
      {activeTab === 'form' ? (
        <div className="flex flex-col gap-4 rounded-[10px] border border-[#e4e3de] bg-white p-5 shadow-[0_1px_2px_rgba(17,17,17,0.04)]">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="m-0 text-[14px] font-semibold text-[#121212]">Application Form Draft</h3>
              <p className="mt-0.5 mb-0 text-[12px] text-[#68665f]">
                Edit answers directly and check “Remember as fact” to store reusable entries in Memory.
              </p>
            </div>
            <IconButton
              variant="primary"
              size="sm"
              label="Approve & submit form"
              tooltipSide="top"
              disabled={readOnly || draftQuestions.length === 0}
              onClick={() => onApproveQuestions(job.id, draftQuestions)}
              icon={<Check className="h-3.5 w-3.5" />}
            />
          </div>

          {draftQuestions.length === 0 ? (
            <div className="rounded-[8px] border border-dashed border-[#cfcdc6] bg-[#f9f9f7] px-5 py-8 text-center text-[13px] text-[#68665f]">
              No pending form questions captured for {job.company}. Standard profile fields are populated automatically during apply.
            </div>
          ) : (
            <div className="flex flex-col gap-4">
              {draftQuestions.map((q) => (
                <div
                  key={q.id}
                  className={`flex flex-col gap-2 rounded-[8px] border p-3.5 ${
                    q.needsReview
                      ? 'border-[#ebcbc2] bg-[#fffaf8]'
                      : 'border-[#e4e3de] bg-[#f9f9f7]'
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <label className="text-[12.5px] font-medium text-[#121212]">{q.label}</label>
                    <StatusPill
                      status={q.needsReview ? 'needs' : 'submitted'}
                      labelOverride={q.needsReview ? 'Needs review' : 'Auto-filled'}
                    />
                  </div>
                  {q.type === 'textarea' ? (
                    <textarea
                      rows={2}
                      value={q.answer}
                      onChange={(e) => updateQuestion(q.id, { answer: e.target.value })}
                      className="rounded-[6px] border border-[#cfcdc6] bg-white px-2.5 py-2 text-[13px] text-[#121212]"
                    />
                  ) : (
                    <input
                      value={q.answer}
                      onChange={(e) => updateQuestion(q.id, { answer: e.target.value })}
                      className="h-[33px] rounded-[6px] border border-[#cfcdc6] bg-white px-2.5 text-[13px] text-[#121212]"
                    />
                  )}
                  <div className="flex items-center gap-4 text-[12px] text-[#52514c]">
                    <label className="inline-flex cursor-pointer items-center gap-1.5">
                      <input
                        type="checkbox"
                        checked={q.saveAnswer}
                        onChange={(e) => updateQuestion(q.id, { saveAnswer: e.target.checked })}
                        className="accent-[#2f5bff]"
                      />
                      Save answer
                    </label>
                    <label className="inline-flex cursor-pointer items-center gap-1.5">
                      <input
                        type="checkbox"
                        checked={q.rememberAsFact}
                        onChange={(e) =>
                          updateQuestion(q.id, { rememberAsFact: e.target.checked })
                        }
                        className="accent-[#2f5bff]"
                      />
                      Remember as fact
                    </label>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      ) : null}

      {/* TAB 6: ACTIVITY & CHECKPOINTS */}
      {activeTab === 'activity' ? (
        <div className="flex flex-col gap-4 rounded-[10px] border border-[#e4e3de] bg-white p-5 shadow-[0_1px_2px_rgba(17,17,17,0.04)]">
          <div className="flex items-center justify-between">
            <h3 className="m-0 text-[14px] font-semibold text-[#121212]">Activity &amp; Checkpoints</h3>
            <span className="rounded-[5px] border border-[#e4e3de] bg-[#f9f9f7] px-2 py-0.5 font-mono text-[11px] text-[#52514c]">
              ckpt: {job.checkpointId}
            </span>
          </div>

          <div className="relative flex flex-col pl-5 before:absolute before:bottom-2 before:left-[6px] before:top-2 before:w-px before:bg-[#cfcdc6]">
            {job.timeline.map((ev) => (
              <div key={ev.id} className="relative pb-4 last:pb-0">
                <span
                  className={`absolute -left-[18px] top-[5px] h-[9px] w-[9px] rounded-full border-2 bg-white ${
                    ev.tone === 'green'
                      ? 'border-[#1f8a5b] bg-[#1f8a5b]'
                      : ev.tone === 'red'
                        ? 'border-[#d14a2b]'
                        : ev.tone === 'gray'
                          ? 'border-[#6b7280]'
                          : 'border-[#2f5bff]'
                  }`}
                />
                <div className="flex flex-wrap items-center gap-2 text-[13px] font-medium text-[#121212]">
                  <span>{ev.title}</span>
                  {ev.badge ? (
                    <span className="rounded-full bg-[#d14a2b]/10 px-2 py-0.5 text-[10.5px] font-semibold text-[#a13219]">
                      {ev.badge}
                    </span>
                  ) : null}
                </div>
                <div className="mt-0.5 text-[11.5px] text-[#68665f]">
                  {ev.timestamp} · actor: <span className="font-mono">{ev.actor}</span> · {ev.detail}
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : null}

      {/* Enlarged step4.png screenshot modal */}
      {shotZoomed ? (
        <div className="fixed inset-0 z-[70] flex items-center justify-center p-4">
          <div
            className="animate-fade-in fixed inset-0 bg-black/45"
            onClick={() => setShotZoomed(false)}
          />
          <div className="animate-scale-in relative z-10 w-full max-w-[540px] rounded-[12px] border border-[#cfcdc6] bg-white p-4 shadow-xl">
            <div className="mb-3 flex items-center justify-between">
              <span className="font-mono text-[12px] font-semibold text-[#121212]">
                step4.png — Live Browser Capture ({job.company})
              </span>
              <IconButton
                variant="ghost"
                size="sm"
                label="Close preview"
                tooltipSide="left"
                onClick={() => setShotZoomed(false)}
                icon={<X className="h-4 w-4" />}
              />
            </div>
            <div className="flex flex-col gap-3 rounded-[8px] border border-[#e4e3de] bg-[#fbfbfa] p-5">
              <div className="h-[10px] w-1/3 rounded bg-[#1e1e1c]" />
              <div className="h-[7px] w-2/3 rounded bg-[#deddd7]" />
              <div className="mt-2 flex flex-col gap-2">
                <div className="h-[28px] rounded-[5px] border border-[#cfcdc6] bg-white px-2.5 text-[11px] leading-[28px] text-[#68665f]">
                  Full Name: Silvia Wang
                </div>
                <div className="h-[28px] rounded-[5px] border border-[#d14a2b] bg-[#fff5f2] px-2.5 text-[11px] leading-[28px] text-[#a13219]">
                  CAPTCHA challenge waiting in Brave window…
                </div>
              </div>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
