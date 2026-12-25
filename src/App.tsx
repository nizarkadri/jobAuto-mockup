import { useCallback, useEffect, useState } from 'react';
import {
  INITIAL_LOG_LINES,
  SEED_APPLY_PROFILE,
  SEED_AUDIT,
  SEED_CONTACTS,
  SEED_GATES,
  SEED_GROUND_TRUTH,
  SEED_JOBS,
  SEED_LATEX_TEMPLATE,
  SEED_LEADS,
  SEED_MEMORIES,
  SEED_PROFILE_PREFS,
  SEED_PROMPTS,
  SEED_RUNS,
  SEED_SETTINGS,
} from './data/seed';
import {
  ApplyProfileData,
  AppSettings,
  AuditEntry,
  BuildGate,
  ConfirmModalConfig,
  FormQuestion,
  IntakeLead,
  JobDetailTab,
  JobRecord,
  JobSource,
  JobStatus,
  MemoryRecord,
  OutreachContact,
  PipelineRun,
  ProfilePreferences,
  RouteKey,
  ToastItem,
} from './types';
import { Shell } from './components/Shell';
import { RunsDrawer } from './components/RunsDrawer';
import { JobPeekDrawer } from './components/JobPeekDrawer';
import { AddJobModal } from './components/AddJobModal';
import { ConfirmModal } from './components/ConfirmModal';
import { ToastContainer } from './components/ui';
import { OverviewView } from './views/OverviewView';
import { JobsView } from './views/JobsView';
import { JobDetailView } from './views/JobDetailView';
import { IntakeView } from './views/IntakeView';
import { ProfileView } from './views/ProfileView';
import { MemoryView } from './views/MemoryView';
import { CostsView } from './views/CostsView';
import { SettingsView } from './views/SettingsView';
import { UiKitView } from './views/UiKitView';

const STORAGE_KEY = 'jobs_interactive_mockup_v2';

function nowTimeStr() {
  const d = new Date();
  return d.toTimeString().slice(0, 8);
}

function nowAuditStamp() {
  return `Dec 24 ${nowTimeStr()}`;
}

export default function App() {
  const [route, setRoute] = useState<RouteKey>('overview');
  const [jobsStatusFilter, setJobsStatusFilter] = useState<JobStatus | 'all'>('all');
  const [selectedJobId, setSelectedJobId] = useState<string>('li-4092817');
  const [detailTab, setDetailTab] = useState<JobDetailTab>('summary');
  const [peekJobId, setPeekJobId] = useState<string | null>(null);
  const [peekTab, setPeekTab] = useState<JobDetailTab>('summary');

  const [jobs, setJobs] = useState<JobRecord[]>(() => {
    try {
      const raw = localStorage.getItem(`${STORAGE_KEY}:jobs`);
      if (raw) return JSON.parse(raw);
    } catch {
      // ignore storage errors
    }
    return SEED_JOBS;
  });
  const [leads, setLeads] = useState<IntakeLead[]>(SEED_LEADS);
  const [contacts, setContacts] = useState<OutreachContact[]>(SEED_CONTACTS);
  const [memories, setMemories] = useState<MemoryRecord[]>(SEED_MEMORIES);
  const [runs, setRuns] = useState<PipelineRun[]>(SEED_RUNS);
  const [audit, setAudit] = useState<AuditEntry[]>(SEED_AUDIT);
  const [gates, setGates] = useState<BuildGate[]>(SEED_GATES);
  const [logLines, setLogLines] = useState<string[]>(INITIAL_LOG_LINES);
  const [settings, setSettings] = useState<AppSettings>(SEED_SETTINGS);
  const [applyProfile, setApplyProfile] = useState<ApplyProfileData>(SEED_APPLY_PROFILE);
  const [profilePrefs, setProfilePrefs] = useState<ProfilePreferences>(SEED_PROFILE_PREFS);
  const [groundTruth, setGroundTruth] = useState<string>(SEED_GROUND_TRUTH);
  const [latexTemplate, setLatexTemplate] = useState<string>(SEED_LATEX_TEMPLATE);
  const [prompts, setPrompts] = useState<Record<string, string>>(SEED_PROMPTS);
  const [relayToken, setRelayToken] = useState<string>('ja_rly_8f2a9c4d1e7b30569f2a');

  const [runsOpen, setRunsOpen] = useState(false);
  const [addJobOpen, setAddJobOpen] = useState(false);
  const [addJobPrefill, setAddJobPrefill] = useState<
    { company?: string; title?: string; url?: string } | undefined
  >(undefined);
  const [confirmConfig, setConfirmConfig] = useState<ConfirmModalConfig | null>(null);
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  useEffect(() => {
    try {
      localStorage.setItem(`${STORAGE_KEY}:jobs`, JSON.stringify(jobs));
    } catch {
      // ignore quota errors
    }
  }, [jobs]);

  const pushToast = useCallback(
    (title: string, subtitle?: string, tone: ToastItem['tone'] = 'info') => {
      const id = `t_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
      setToasts((prev) => [...prev.slice(-3), { id, title, subtitle, tone }]);
      window.setTimeout(() => {
        setToasts((prev) => prev.filter((x) => x.id !== id));
      }, 4200);
    },
    []
  );

  const appendAudit = useCallback(
    (job: string, transition: string, actor: string, reason: string) => {
      setAudit((prev) => [
        {
          id: `aud_${Date.now()}_${Math.random().toString(36).slice(2, 5)}`,
          timestamp: nowAuditStamp(),
          job,
          transition,
          actor,
          reason,
        },
        ...prev,
      ]);
      setLogLines((prev) => [
        ...prev.slice(-18),
        `${nowTimeStr()} [EVENT] ${actor}: ${job} (${transition}) — ${reason}`,
      ]);
    },
    []
  );

  const startSimulatedRun = useCallback(
    (label: string, steps: string[], onDone?: () => void) => {
      const id = `run_${Math.random().toString(36).slice(2, 6)}`;
      const newRun: PipelineRun = {
        id,
        label,
        status: 'RUNNING',
        elapsed: '00:01',
        when: 'live',
        summary: 'Running interactively…',
        logs: [`${nowTimeStr()} starting ${label}…`],
      };
      setRuns((prev) => [newRun, ...prev]);
      setRunsOpen(true);

      steps.forEach((step, idx) => {
        window.setTimeout(() => {
          setRuns((prev) =>
            prev.map((r) => {
              if (r.id !== id || r.status !== 'RUNNING') return r;
              const isLast = idx === steps.length - 1;
              return {
                ...r,
                elapsed: `00:0${idx + 2}`,
                logs: [...r.logs, `${nowTimeStr()} ${step}`],
                status: isLast ? 'SUCCEEDED' : 'RUNNING',
                when: isLast ? 'just now' : 'live',
                summary: isLast ? 'Completed successfully' : r.summary,
              };
            })
          );
          if (idx === steps.length - 1) {
            pushToast(`${label} complete`, 'All steps finished cleanly.', 'success');
            onDone?.();
          }
        }, (idx + 1) * 900);
      });
    },
    [pushToast]
  );

  // Global keyboard shortcut: N opens Add Job modal
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const isField =
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable);
      if (isField) return;
      if (e.key === 'n' || e.key === 'N') {
        if (!settings.readOnly && !addJobOpen && !confirmConfig) {
          e.preventDefault();
          setAddJobPrefill(undefined);
          setAddJobOpen(true);
        }
      }
      if (e.key === 'Escape') {
        setRunsOpen(false);
        setPeekJobId(null);
        setAddJobOpen(false);
        setConfirmConfig(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [settings.readOnly, addJobOpen, confirmConfig]);

  const peekJob = (jobId: string, tab: JobDetailTab = 'summary') => {
    setPeekJobId(jobId);
    setPeekTab(tab);
  };

  const openJob = (jobId: string, tab: JobDetailTab = 'summary') => {
    setPeekJobId(null);
    setSelectedJobId(jobId);
    setDetailTab(tab);
    setRoute('detail');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const openJobsFiltered = (status: JobStatus | 'all') => {
    setJobsStatusFilter(status);
    setRoute('jobs');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleMarkApplied = (jobId: string) => {
    const target = jobs.find((j) => j.id === jobId);
    if (!target) return;
    setJobs((prev) =>
      prev.map((j) =>
        j.id === jobId
          ? {
              ...j,
              status: 'submitted',
              reason: undefined,
              needsKind: undefined,
              appliedDateLabel: 'Dec 24, 2026',
              channel: j.channel ?? 'Manual',
              timeline: [
                {
                  id: `tl_${Date.now()}`,
                  title: 'Marked applied manually',
                  timestamp: `Dec 24, ${nowTimeStr().slice(0, 5)}`,
                  actor: 'user',
                  detail: 'Updated via dashboard',
                  tone: 'green',
                  badge: 'SUBMITTED',
                },
                ...j.timeline,
              ],
            }
          : j
      )
    );
    appendAudit(target.company, `${target.status.toUpperCase()} → SUBMITTED`, 'user', 'Marked applied');
    pushToast(`Marked ${target.company} as submitted`, target.title, 'success');
  };

  const handleSubmitOtpCode = (jobId: string, code: string) => {
    const target = jobs.find((j) => j.id === jobId);
    if (!target) return;
    setJobs((prev) =>
      prev.map((j) =>
        j.id === jobId
          ? {
              ...j,
              status: 'auto',
              needsKind: undefined,
              reason: undefined,
              timeline: [
                {
                  id: `tl_${Date.now()}`,
                  title: `Email security code sent (${code})`,
                  timestamp: `Dec 24, ${nowTimeStr().slice(0, 5)}`,
                  actor: 'user',
                  detail: 'Resumed Greenhouse auto-apply queue',
                  tone: 'green',
                },
                ...j.timeline,
              ],
            }
          : j
      )
    );
    appendAudit(target.company, 'NEEDS_YOU → AUTO_READY', 'user', `Submitted OTP code ${code}`);
    pushToast('Security code delivered', `${target.company} resumed automatically`, 'success');
  };

  const handleResolveCaptcha = (jobId: string) => {
    const target = jobs.find((j) => j.id === jobId);
    if (!target) return;
    setJobs((prev) =>
      prev.map((j) =>
        j.id === jobId
          ? {
              ...j,
              status: 'auto',
              needsKind: undefined,
              reason: undefined,
              timeline: [
                {
                  id: `tl_${Date.now()}`,
                  title: 'CAPTCHA marked solved',
                  timestamp: `Dec 24, ${nowTimeStr().slice(0, 5)}`,
                  actor: 'user',
                  detail: 'Auto-apply resumed in Brave',
                  tone: 'green',
                },
                ...j.timeline,
              ],
            }
          : j
      )
    );
    appendAudit(target.company, 'NEEDS_YOU → AUTO_READY', 'user', 'CAPTCHA resolved in Brave');
    pushToast('CAPTCHA cleared', `${target.company} moved to Auto-ready`, 'success');
  };

  const handleApproveQuestions = (jobId: string, questions: FormQuestion[]) => {
    const target = jobs.find((j) => j.id === jobId);
    if (!target) return;
    const remembered = questions.filter((q) => q.rememberAsFact && q.needsReview);
    if (remembered.length > 0) {
      setMemories((prev) => [
        ...remembered.map((q) => ({
          id: `mem_${Math.random().toString(36).slice(2, 6)}`,
          kind: 'Form answers' as const,
          summary: q.answer.slice(0, 90),
          status: 'Active' as const,
          recalls: 1,
          updated: 'Dec 24',
          source: `${target.company} form`,
          hash: Math.random().toString(16).slice(2, 6),
          provenanceNote: `Saved from "Remember as fact" on ${target.company}.`,
          payload: {
            kind: 'form_answer',
            question: q.label,
            verified_by: 'user',
          },
          baseScore: 0.88,
        })),
        ...prev,
      ]);
    }
    setJobs((prev) =>
      prev.map((j) =>
        j.id === jobId
          ? {
              ...j,
              status: 'submitted',
              needsKind: undefined,
              reason: undefined,
              appliedDateLabel: 'Dec 24, 2026',
              questions: questions.map((q) => ({ ...q, needsReview: false })),
              reviewerStatus: { ...j.reviewerStatus, answerChecker: 'PASS' },
              timeline: [
                {
                  id: `tl_${Date.now()}`,
                  title: 'Form answers approved & submitted',
                  timestamp: `Dec 24, ${nowTimeStr().slice(0, 5)}`,
                  actor: 'user',
                  detail: `Approved ${questions.length} answers${remembered.length ? ` · saved ${remembered.length} to memory` : ''}`,
                  tone: 'green',
                  badge: 'SUBMITTED',
                },
                ...j.timeline,
              ],
            }
          : j
      )
    );
    appendAudit(target.company, 'NEEDS_YOU → SUBMITTED', 'user', 'Approved form answers');
    pushToast(
      `Submitted ${target.company}`,
      remembered.length ? `Saved ${remembered.length} memory record(s)` : 'Application complete',
      'success'
    );
  };

  const handleRetailor = (jobId: string) => {
    const target = jobs.find((j) => j.id === jobId);
    if (!target) return;
    startSimulatedRun(
      `Retailor · ${target.company}`,
      [
        'evidence_mapper: re-checking ground_truth.json…',
        'resume_writer: addressing fixable keyword gaps…',
        'render_pdf_qa: compiled 1 page · margins 0.45in OK',
        'DONE — score updated to 93/100',
      ],
      () => {
        setJobs((prev) =>
          prev.map((j) =>
            j.id === jobId
              ? {
                  ...j,
                  status: j.status === 'needs' && j.needsKind === 'score' ? 'manual' : j.status,
                  needsKind: j.needsKind === 'score' ? undefined : j.needsKind,
                  reason: j.needsKind === 'score' ? undefined : j.reason,
                  tailoringScore: Math.max(j.tailoringScore ?? 90, 93),
                  reviewerStatus: { ...j.reviewerStatus, finalReviewer: 93 },
                  pdfQaAccepted: true,
                }
              : j
          )
        );
        appendAudit(target.company, 'TAILORING → READY', 'pipeline', 'Retailor passed score 93/100');
      }
    );
  };

  const handleSkipJob = (jobId: string) => {
    const target = jobs.find((j) => j.id === jobId);
    if (!target) return;
    setJobs((prev) =>
      prev.map((j) =>
        j.id === jobId
          ? {
              ...j,
              status: 'closed',
              needsKind: undefined,
              reason: 'Skipped by user',
            }
          : j
      )
    );
    appendAudit(target.company, `${target.status.toUpperCase()} → CLOSED`, 'user', 'Skipped');
    pushToast(`Skipped ${target.company}`, 'Moved to Closed', 'info');
  };

  const handleAddJob = (payload: {
    company: string;
    title: string;
    location: string;
    sourceUrl: string;
    source: JobSource;
    jdText: string;
    runPipeline: boolean;
  }) => {
    const newId = `man-${Math.floor(310 + Math.random() * 680)}`;
    const newJob: JobRecord = {
      id: newId,
      company: payload.company,
      title: payload.title,
      location: payload.location,
      source: payload.source,
      status: payload.runPipeline ? 'progress' : 'manual',
      channel: 'Manual',
      matchPct: 85,
      tailoringScore: payload.runPipeline ? null : 90,
      date: '2026-12-24',
      dateLabel: 'Dec 24',
      reason: payload.runPipeline ? 'Queued in pipeline · qualify starting' : undefined,
      curatorNote: 'Added manually via Quick-Add modal.',
      seniorityTags: ['Added manually', 'Draft'],
      summary:
        payload.jdText ||
        `${payload.company} is hiring a ${payload.title} based in ${payload.location}.`,
      mustHaves: ['Production backend & systems experience', 'Strong ownership and clarity'],
      values: ['High engineering craft', 'Measured impact'],
      tailoringAngle: 'Align core distributed systems experience with posting priorities.',
      strengths: ['Multi-region Go control planes', 'PostgreSQL reliability'],
      gaps: [],
      keywords: ['go', 'kubernetes', 'postgresql'],
      matchedKeywords: ['go', 'kubernetes', 'postgresql'],
      missingKeywords: [],
      entailment: 0.95,
      contentRecall: 0.92,
      rubric: [
        { label: 'Provable experience used', score: 92 },
        { label: 'Relevance', score: 89 },
        { label: "Job's language", score: 88 },
        { label: 'Impact', score: 91 },
        { label: 'Clarity', score: 94 },
        { label: 'Requirements covered', score: 86 },
        { label: 'ATS keywords', score: 90 },
      ],
      gapList: [],
      pdfFilename: `${payload.company.toLowerCase().replace(/\s+/g, '_')}_v1.pdf`,
      pdfSha: 'pending',
      jdIntro: payload.jdText || `${payload.company} — ${payload.title}.`,
      jdBullets: ['Own backend services and reliability SLOs.', 'Collaborate closely with product leads.'],
      jdNiceToHave: 'Experience with modern observability tooling.',
      questions: [],
      timeline: [
        {
          id: `tl_${Date.now()}`,
          title: 'Added via Quick-Add modal',
          timestamp: `Dec 24, ${nowTimeStr().slice(0, 5)}`,
          actor: 'user',
          detail: payload.runPipeline ? 'Auto-pipeline started' : 'Saved for manual tailoring',
          tone: 'default',
        },
      ],
      sourceUrl: payload.sourceUrl || 'https://example.com',
      checkpointId: 'new001',
      reviewerStatus: { factChecker: 'PENDING', finalReviewer: null, answerChecker: 'PENDING' },
      pdfQaAccepted: false,
    };
    setJobs((prev) => [newJob, ...prev]);
    appendAudit(newJob.company, 'NEW → QUEUED', 'user', 'Added via Quick-Add modal');
    pushToast(`Added ${newJob.company}`, newJob.title, 'success');
    if (payload.runPipeline) {
      startSimulatedRun(
        `Tailor · ${newJob.company}`,
        [
          'qualify: match 85% (PASS)',
          'evidence_mapper: locked verified facts',
          'resume_writer: rendered 1-page draft',
          'DONE — ready to apply manually',
        ],
        () => {
          setJobs((prev) =>
            prev.map((j) =>
              j.id === newId
                ? {
                    ...j,
                    status: 'manual',
                    tailoringScore: 91,
                    reason: undefined,
                    pdfSha: 'e49a…11b2',
                    pdfQaAccepted: true,
                    reviewerStatus: { factChecker: 'PASS', finalReviewer: 91, answerChecker: 'PASS' },
                  }
                : j
            )
          );
        }
      );
    }
  };

  const handleBulkAction = (ids: string[], action: 'retailor' | 'applied' | 'skip') => {
    if (action === 'applied') {
      setJobs((prev) =>
        prev.map((j) =>
          ids.includes(j.id)
            ? { ...j, status: 'submitted', appliedDateLabel: 'Dec 24, 2026', reason: undefined, needsKind: undefined }
            : j
        )
      );
      pushToast(`Marked ${ids.length} job(s) submitted`, undefined, 'success');
    } else if (action === 'skip') {
      setJobs((prev) =>
        prev.map((j) =>
          ids.includes(j.id)
            ? { ...j, status: 'closed', reason: 'Bulk skipped', needsKind: undefined }
            : j
        )
      );
      pushToast(`Skipped ${ids.length} job(s)`, 'Moved to Closed', 'info');
    } else {
      startSimulatedRun(`Bulk Retailor (${ids.length} jobs)`, [
        `queued ${ids.length} job(s) for tailoring…`,
        'verifying entailment against ground_truth.json…',
        'DONE — all résumés refreshed',
      ]);
    }
  };

  const handleExportCsv = (rows: JobRecord[]) => {
    const csv = [
      'id,company,title,source,location,status,channel,match_pct,tailoring_score,date',
      ...rows.map(
        (r) =>
          `"${r.id}","${r.company}","${r.title}","${r.source}","${r.location}","${r.status}","${r.channel ?? ''}",${r.matchPct},${r.tailoringScore ?? ''},"${r.date}"`
      ),
    ].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'jobs_export.csv';
    a.click();
    URL.revokeObjectURL(url);
    pushToast('Exported CSV', `${rows.length} rows downloaded`, 'success');
  };

  const handleOpenModalDemo = (tier: 1 | 2 | 3) => {
    if (tier === 1) {
      setConfirmConfig({
        tier: 1,
        title: 'Invalidate & Resume?',
        description:
          'This clears the stale render_pdf_qa checkpoint for Globex and re-runs tailoring from the verified evidence map.',
        confirmLabel: 'Confirm',
        onConfirm: () => pushToast('Checkpoint invalidated', 'Re-queued Globex', 'info'),
      });
    } else if (tier === 2) {
      setConfirmConfig({
        tier: 2,
        title: 'Git Sync & Push',
        description: 'Exact folders and index diff to push to origin/main:',
        previewLines: [
          '+ archive/2026-12-anthropic/',
          '+ archive/2026-12-vercel/',
          '+ archive/2026-12-ramp/',
          '~ index.jsonl (+3 rows)',
        ],
        confirmLabel: 'Push 3 Folders',
        onConfirm: () => pushToast('Pushed 3 archived folders', 'origin/main updated', 'success'),
      });
    } else {
      setConfirmConfig({
        tier: 3,
        title: 'Wipe All Memory',
        description:
          'Permanently deletes all memory records and vector embeddings. This cannot be undone unless you exported JSON first.',
        confirmWord: 'WIPE',
        confirmLabel: 'Wipe Memory',
        onConfirm: () => {
          setMemories([]);
          pushToast('Memory wiped', 'All local memory records deleted', 'warning');
        },
      });
    }
  };

  const handleResetMockup = () => {
    localStorage.removeItem(`${STORAGE_KEY}:jobs`);
    setJobs(SEED_JOBS);
    setLeads(SEED_LEADS);
    setContacts(SEED_CONTACTS);
    setMemories(SEED_MEMORIES);
    setRuns(SEED_RUNS);
    setAudit(SEED_AUDIT);
    setGates(SEED_GATES);
    setLogLines(INITIAL_LOG_LINES);
    setSettings(SEED_SETTINGS);
    setApplyProfile(SEED_APPLY_PROFILE);
    setProfilePrefs(SEED_PROFILE_PREFS);
    setGroundTruth(SEED_GROUND_TRUTH);
    setLatexTemplate(SEED_LATEX_TEMPLATE);
    setPrompts(SEED_PROMPTS);
    pushToast('Mockup reset', 'Restored initial sample data', 'info');
  };

  const selectedJob = jobs.find((j) => j.id === selectedJobId) ?? jobs[0];
  const activePeekJob = peekJobId ? jobs.find((j) => j.id === peekJobId) ?? null : null;
  const codeJob = jobs.find((j) => j.status === 'needs' && j.needsKind === 'code');
  const captchaJob = jobs.find((j) => j.status === 'needs' && j.needsKind === 'captcha');
  const needsCount = jobs.filter((j) => j.status === 'needs').length;
  const intakeNewCount = leads.filter((l) => l.status === 'new').length;
  const activeRunsCount = runs.filter((r) => r.status === 'RUNNING').length;

  return (
    <>
      <Shell
        route={route}
        onNavigate={(next) => {
          setRoute(next);
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        onOpenNeedsYou={() => openJobsFiltered('needs')}
        onOpenAddJob={() => {
          setAddJobPrefill(undefined);
          setAddJobOpen(true);
        }}
        onOpenRuns={() => setRunsOpen(true)}
        onResetMockup={handleResetMockup}
        jobsCount={jobs.length}
        needsCount={needsCount}
        intakeNewCount={intakeNewCount}
        activeRunsCount={activeRunsCount}
        readOnly={settings.readOnly}
        codeJob={codeJob}
        captchaJob={captchaJob}
        onSubmitOtpCode={handleSubmitOtpCode}
        onResolveCaptcha={handleResolveCaptcha}
        onOpenJob={(id) => openJob(id, 'summary')}
      >
        {route === 'overview' ? (
          <OverviewView
            jobs={jobs}
            contacts={contacts}
            activeRunsCount={activeRunsCount}
            readOnly={settings.readOnly}
            onRunPipeline={() =>
              startSimulatedRun('Run Pipeline (Queue)', [
                'checking 2 auto-ready jobs and qualified leads…',
                'verifying PDF QA & entailment thresholds…',
                'DONE — pipeline queue idle',
              ])
            }
            onSyncIssues={() =>
              startSimulatedRun('Sync ok-job-check Issues', [
                'polling silviafeiwang/ok-job-check…',
                'found 2 open issues (#142, #141)',
                'DONE — synced without duplicates',
              ])
            }
            onDiscover={() =>
              startSimulatedRun(
                'Discover · LinkedIn',
                ['querying saved Go/Platform filters…', 'parsed 2 new candidate leads', 'DONE — added to Intake'],
                () => {
                  setSettings((s) => ({
                    ...s,
                    discoveryUsed: Math.min(s.discoveryBudget, s.discoveryUsed + 1),
                  }));
                }
              )
            }
            onOpenJobsFiltered={openJobsFiltered}
            onPeekJob={peekJob}
            onMarkApplied={handleMarkApplied}
            onRetailor={handleRetailor}
            onCycleContactStatus={(contactId) => {
              setContacts((prev) =>
                prev.map((c) => {
                  if (c.id !== contactId) return c;
                  const next = c.status === 'todo' ? 'sent' : c.status === 'sent' ? 'replied' : 'todo';
                  pushToast(
                    next === 'sent'
                      ? `Marked ${c.name} contacted`
                      : next === 'replied'
                        ? `${c.name} marked replied`
                        : `Reset ${c.name}`,
                    c.company,
                    next === 'replied' ? 'success' : 'info'
                  );
                  return { ...c, status: next };
                })
              );
            }}
          />
        ) : null}

        {route === 'jobs' ? (
          <JobsView
            jobs={jobs}
            initialStatusFilter={jobsStatusFilter}
            onChangeStatusFilter={setJobsStatusFilter}
            readOnly={settings.readOnly}
            onOpenAddJob={() => {
              setAddJobPrefill(undefined);
              setAddJobOpen(true);
            }}
            onOpenJob={openJob}
            onPeekJob={peekJob}
            onBulkAction={handleBulkAction}
            onExportCsv={handleExportCsv}
          />
        ) : null}

        {route === 'detail' && selectedJob ? (
          <JobDetailView
            job={selectedJob}
            activeTab={detailTab}
            onChangeTab={setDetailTab}
            readOnly={settings.readOnly}
            onBack={() => setRoute('jobs')}
            onMarkApplied={handleMarkApplied}
            onRetailor={handleRetailor}
            onSkip={handleSkipJob}
            onRescore={(id) =>
              pushToast('Rescored without rewrite', `${selectedJob.company} remains ${selectedJob.tailoringScore ?? '—'}`, 'info')
            }
            onAcceptPdfQa={(id) => {
              setJobs((prev) =>
                prev.map((j) => (j.id === id ? { ...j, pdfQaAccepted: true } : j))
              );
              pushToast('PDF QA accepted', selectedJob.pdfFilename, 'success');
            }}
            onDryRun={(id) =>
              startSimulatedRun(`Dry-run Apply · ${selectedJob.company}`, [
                'launching sandboxed form preview…',
                'filled profile fields & uploaded PDF',
                'DONE — stopped before final submit button',
              ])
            }
            onInvalidateAndResume={(id) =>
              setConfirmConfig({
                tier: 1,
                title: 'Invalidate & Resume?',
                description: `Clear checkpoint ${selectedJob.checkpointId} for ${selectedJob.company} and re-run tailoring from verified facts?`,
                confirmLabel: 'Confirm',
                onConfirm: () => handleRetailor(id),
              })
            }
            onSubmitOtpCode={handleSubmitOtpCode}
            onApproveQuestions={handleApproveQuestions}
            onToast={pushToast}
          />
        ) : null}

        {route === 'intake' ? (
          <IntakeView
            leads={leads}
            discoveryUsed={settings.discoveryUsed}
            discoveryBudget={settings.discoveryBudget}
            issueRepo={settings.issueRepo}
            readOnly={settings.readOnly}
            onOpenAddJob={(prefill) => {
              setAddJobPrefill(prefill);
              setAddJobOpen(true);
            }}
            onRunDiscover={() =>
              startSimulatedRun(
                'Discover · LinkedIn',
                ['querying saved Go/Platform search…', 'captured new lead: Temporal', 'DONE — added to Intake'],
                () => {
                  setSettings((s) => ({
                    ...s,
                    discoveryUsed: Math.min(s.discoveryBudget, s.discoveryUsed + 1),
                  }));
                  setLeads((prev) => [
                    {
                      id: `lead_${Date.now()}`,
                      company: 'Temporal',
                      title: 'Staff Workflow Engine Engineer',
                      channel: 'LinkedIn',
                      externalId: `li:411${Math.floor(1000 + Math.random() * 8999)}`,
                      status: 'new',
                      note: 'Matched Go/distributed query',
                      capturedLabel: 'just now',
                      url: 'https://temporal.io/careers',
                    },
                    ...prev,
                  ]);
                }
              )
            }
            onSyncIssues={(dryRun) =>
              startSimulatedRun(
                dryRun ? 'Sync Issues (Dry-run)' : 'Sync ok-job-check Issues',
                [
                  `reading ${settings.issueRepo}…`,
                  'checked issues #142 and #141',
                  dryRun ? 'DONE — dry-run only, no writes made' : 'DONE — leads updated',
                ]
              )
            }
            onResolveLeads={() =>
              startSimulatedRun(
                'Resolve Leads Queue',
                ['fetching posting descriptions…', 'qualifying new entries…', 'DONE — new leads resolved'],
                () => {
                  setLeads((prev) =>
                    prev.map((l) => (l.status === 'new' ? { ...l, status: 'resolved', note: 'Promoted to pipeline queue' } : l))
                  );
                }
              )
            }
            onRetryLead={(id) => {
              setLeads((prev) =>
                prev.map((l) => (l.id === id ? { ...l, status: 'resolved', note: 'Resolved on retry' } : l))
              );
              pushToast('Lead resolved on retry', undefined, 'success');
            }}
            onRotateRelayToken={() =>
              setConfirmConfig({
                tier: 1,
                title: 'Rotate Relay Token?',
                description:
                  'Your existing Brave extension bearer token will be invalidated immediately. Paste the new token into jobs. Capture.',
                confirmLabel: 'Rotate Token',
                onConfirm: () => {
                  const nextTok = `ja_rly_${Math.random().toString(36).slice(2, 14)}${Math.random().toString(36).slice(2, 6)}`;
                  setRelayToken(nextTok);
                  pushToast('Relay token rotated', 'Copy and update extension settings', 'warning');
                },
              })
            }
            relayToken={relayToken}
            onToast={pushToast}
          />
        ) : null}

        {route === 'profile' ? (
          <ProfileView
            applyProfile={applyProfile}
            profilePrefs={profilePrefs}
            groundTruth={groundTruth}
            latexTemplate={latexTemplate}
            prompts={prompts}
            readOnly={settings.readOnly}
            onSaveAll={(data) => {
              setApplyProfile(data.applyProfile);
              setProfilePrefs(data.profilePrefs);
              setGroundTruth(data.groundTruth);
              setLatexTemplate(data.latexTemplate);
              setPrompts(data.prompts);
              pushToast('Saved profile files', 'Backup .bak created · chmod 0600 preserved.', 'success');
            }}
            onToast={pushToast}
          />
        ) : null}

        {route === 'memory' ? (
          <MemoryView
            memories={memories}
            readOnly={settings.readOnly}
            onUpdateMemory={(id, summary) => {
              setMemories((prev) =>
                prev.map((m) => (m.id === id ? { ...m, summary, updated: 'Dec 24' } : m))
              );
              pushToast('Updated memory', id, 'success');
            }}
            onForgetMemory={(id) => {
              setMemories((prev) =>
                prev.map((m) => (m.id === id ? { ...m, status: 'Forgotten' } : m))
              );
              pushToast('Marked forgotten', id, 'warning');
            }}
            onPrune={() => {
              const staleCount = memories.filter((m) => m.status === 'Stale').length;
              setMemories((prev) => prev.filter((m) => m.status !== 'Stale'));
              pushToast('Pruned stale memory', `Removed ${staleCount} stale record(s)`, 'info');
            }}
            onWipeAll={() => handleOpenModalDemo(3)}
            onToast={pushToast}
          />
        ) : null}

        {route === 'costs' ? <CostsView audit={audit} onToast={pushToast} /> : null}

        {route === 'settings' ? (
          <SettingsView
            settings={settings}
            gates={gates}
            jobs={jobs}
            logLines={logLines}
            onSaveSettings={(next) => {
              setSettings(next);
              pushToast('Saved config.yaml', 'Updated runtime preferences', 'success');
            }}
            onToggleReadOnly={(next) => {
              setSettings((s) => ({ ...s, readOnly: next }));
              pushToast(
                next ? 'Read-only mode enabled' : 'Read-only mode disabled',
                next ? 'Write controls locked across workspace' : 'All interactive controls unlocked',
                next ? 'warning' : 'success'
              );
            }}
            onPreviewGitPush={() => handleOpenModalDemo(2)}
            onRerunFailedGate={() =>
              startSimulatedRun(
                'Re-run Build Gate (Phase 8)',
                ['probing Brave CDP endpoint…', 'running synthetic dry-run…', 'DONE — Phase 8 PASS'],
                () => {
                  setGates((prev) =>
                    prev.map((g) => (g.status === 'fail' ? { ...g, status: 'pass' } : g))
                  );
                }
              )
            }
            onRawOverride={(jobId, nextStatus, reason) => {
              const target = jobs.find((j) => j.id === jobId);
              if (!target) return;
              const mapped: JobStatus =
                nextStatus === 'SUBMITTED'
                  ? 'submitted'
                  : nextStatus === 'SKIPPED'
                    ? 'closed'
                    : 'auto';
              setJobs((prev) =>
                prev.map((j) =>
                  j.id === jobId ? { ...j, status: mapped, reason: `Override: ${reason}` } : j
                )
              );
              appendAudit(target.company, `OVERRIDE → ${nextStatus}`, 'user', reason);
              pushToast('Raw override applied', `${target.company} → ${nextStatus}`, 'warning');
            }}
            onToast={pushToast}
          />
        ) : null}

        {route === 'uikit' ? (
          <UiKitView onOpenModalDemo={handleOpenModalDemo} onToast={pushToast} />
        ) : null}
      </Shell>

      <RunsDrawer
        open={runsOpen}
        onClose={() => setRunsOpen(false)}
        runs={runs}
        onCancelRun={(id) => {
          setRuns((prev) =>
            prev.map((r) => (r.id === id ? { ...r, status: 'CANCELLED', when: 'just now' } : r))
          );
          pushToast('Run cancelled', id, 'warning');
        }}
        onRetryRun={(run) =>
          startSimulatedRun(run.label, [
            `retrying ${run.id}…`,
            'reconnected cleanly',
            'DONE — succeeded on retry',
          ])
        }
      />

      <JobPeekDrawer
        job={activePeekJob}
        initialTab={peekTab}
        readOnly={settings.readOnly}
        onClose={() => setPeekJobId(null)}
        onExpandFull={openJob}
        onMarkApplied={handleMarkApplied}
        onRetailor={handleRetailor}
        onSubmitOtpCode={handleSubmitOtpCode}
        onApproveQuestions={handleApproveQuestions}
      />

      <AddJobModal
        open={addJobOpen}
        onClose={() => setAddJobOpen(false)}
        onAdd={handleAddJob}
        prefill={addJobPrefill}
      />

      <ConfirmModal config={confirmConfig} onClose={() => setConfirmConfig(null)} />

      <ToastContainer
        toasts={toasts}
        onDismiss={(id) => setToasts((prev) => prev.filter((x) => x.id !== id))}
      />
    </>
  );
}
