import { useState } from 'react';
import {
  Activity,
  Archive,
  ArrowDownToLine,
  Copy,
  Cpu,
  GitBranch,
  Lock,
  RefreshCw,
  RotateCcw,
  Save,
  ShieldAlert,
  Sliders,
  Unlock,
} from 'lucide-react';
import { AppSettings, BuildGate, JobRecord } from '../types';
import { Button, IconButton, StatusPill, ToggleSwitch, Tooltip } from '../components/ui';

type SettingsTab = 'general' | 'models' | 'archive' | 'health' | 'advanced';

interface SettingsViewProps {
  settings: AppSettings;
  gates: BuildGate[];
  jobs: JobRecord[];
  logLines: string[];
  onSaveSettings: (next: AppSettings) => void;
  onToggleReadOnly: (next: boolean) => void;
  onPreviewGitPush: () => void;
  onRerunFailedGate: () => void;
  onRawOverride: (jobId: string, nextStatus: string, reason: string) => void;
  onToast: (title: string, subtitle?: string, tone?: 'success' | 'warning' | 'error' | 'info') => void;
}

const HUMAN_POLICIES = [
  'email_security_code',
  'captcha',
  'open_essay_question',
  'eeo_disclosure',
];

export function SettingsView({
  settings,
  gates,
  jobs,
  logLines,
  onSaveSettings,
  onToggleReadOnly,
  onPreviewGitPush,
  onRerunFailedGate,
  onRawOverride,
  onToast,
}: SettingsViewProps) {
  const [tab, setTab] = useState<SettingsTab>('general');
  const [draft, setDraft] = useState<AppSettings>(settings);
  const [autoScroll, setAutoScroll] = useState(true);
  const [overrideJobId, setOverrideJobId] = useState(jobs[0]?.id ?? '');
  const [overrideStatus, setOverrideStatus] = useState('AUTO_READY');
  const [overrideReason, setOverrideReason] = useState('');
  const [overrideWord, setOverrideWord] = useState('');

  const readOnly = settings.readOnly;
  const dirty = JSON.stringify({ ...draft, readOnly: settings.readOnly }) !== JSON.stringify(settings);

  const togglePolicy = (key: string) => {
    const exists = draft.requireHumanFor.includes(key);
    setDraft({
      ...draft,
      requireHumanFor: exists
        ? draft.requireHumanFor.filter((x) => x !== key)
        : [...draft.requireHumanFor, key],
    });
  };

  const tabs: { key: SettingsTab; label: string; icon: React.ReactNode; warn?: boolean }[] = [
    { key: 'general', label: 'General', icon: <Sliders className="h-3.5 w-3.5" /> },
    { key: 'models', label: 'Models', icon: <Cpu className="h-3.5 w-3.5" /> },
    { key: 'archive', label: 'Archive', icon: <Archive className="h-3.5 w-3.5" /> },
    { key: 'health', label: 'Health', icon: <Activity className="h-3.5 w-3.5" /> },
    { key: 'advanced', label: 'Advanced', icon: <ShieldAlert className="h-3.5 w-3.5" />, warn: true },
  ];

  const handleCopyLogs = async () => {
    try {
      await navigator.clipboard.writeText(logLines.join('\n'));
    } catch {
      // ignore preview clipboard restriction
    }
    onToast('Copied dashboard.log', `${logLines.length} lines`, 'info');
  };

  return (
    <div className="flex flex-col gap-4">
      <header className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <h1 className="m-0 text-[24px] font-bold leading-none tracking-[-0.02em] text-[#121212]">
            Settings
          </h1>
          <Tooltip label="Configuration, model routing, archive sync & health" side="bottom">
            <span className="font-mono text-[11.5px] text-[#68665f]">config.yaml</span>
          </Tooltip>
        </div>
        <div className="flex items-center gap-1.5">
          <IconButton
            size="sm"
            active={readOnly}
            label={readOnly ? 'Unlock write controls' : 'Preview read-only mode'}
            tooltipSide="bottom"
            onClick={() => {
              const next = !readOnly;
              onToggleReadOnly(next);
              setDraft((d) => ({ ...d, readOnly: next }));
            }}
            icon={readOnly ? <Lock className="h-3.5 w-3.5" /> : <Unlock className="h-3.5 w-3.5" />}
          />
          <IconButton
            variant="primary"
            size="sm"
            label="Save config.yaml"
            tooltipSide="bottom"
            disabled={readOnly || !dirty}
            onClick={() => onSaveSettings(draft)}
            icon={<Save className="h-3.5 w-3.5" />}
          />
        </div>
      </header>

      <div className="flex items-center gap-5 overflow-x-auto border-b border-[#e4e3de] thin-scroll">
        {tabs.map((t) => {
          const active = tab === t.key;
          return (
            <button
              key={t.key}
              type="button"
              onClick={() => setTab(t.key)}
              className={`-mb-px inline-flex shrink-0 cursor-pointer items-center gap-1.5 whitespace-nowrap border-b-2 px-0 py-2 text-[13px] transition-colors ${
                active
                  ? 'border-[#2f5bff] font-semibold text-[#121212]'
                  : t.warn
                    ? 'border-transparent font-medium text-[#9b5b15] hover:text-[#7c4e0e]'
                    : 'border-transparent font-medium text-[#52514c] hover:text-[#121212]'
              }`}
            >
              {t.icon}
              {t.label}
            </button>
          );
        })}
      </div>

      {/* Tab 1: General & Pipeline */}
      {tab === 'general' ? (
        <div className="grid grid-cols-1 items-start gap-4 xl:grid-cols-2">
          <div className="flex flex-col gap-4 rounded-[10px] border border-[#e4e3de] bg-white p-5 shadow-[0_1px_2px_rgba(17,17,17,0.04)]">
            <div className="flex items-center justify-between">
              <h3 className="m-0 text-[14px] font-semibold text-[#121212]">
                Auto-apply &amp; Submission Policy
              </h3>
              <ToggleSwitch
                checked={draft.autoApplyEnabled}
                disabled={readOnly}
                onChange={(v) => setDraft({ ...draft, autoApplyEnabled: v })}
                label="Auto-apply enabled"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <span className="font-mono text-[12px] font-medium text-[#52514c]">
                require_human_for
              </span>
              <div className="flex flex-wrap gap-2">
                {HUMAN_POLICIES.map((pol) => {
                  const active = draft.requireHumanFor.includes(pol);
                  return (
                    <button
                      key={pol}
                      type="button"
                      disabled={readOnly}
                      onClick={() => togglePolicy(pol)}
                      className={`inline-flex h-[24px] cursor-pointer items-center rounded-[5px] border px-2 text-[11.5px] font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-60 ${
                        active
                          ? 'border-[#1f8a5b]/25 bg-[#1f8a5b]/10 text-[#14633f]'
                          : 'border-[#e4e3de] bg-[#f9f9f7] text-[#52514c]'
                      }`}
                    >
                      {pol} {active ? '✓' : ''}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <label className="flex flex-col gap-1 text-[12px] font-medium text-[#52514c]">
                Pipeline Mode
                <select
                  disabled={readOnly}
                  value={draft.pipelineMode}
                  onChange={(e) => setDraft({ ...draft, pipelineMode: e.target.value })}
                  className="h-[31px] rounded-[6px] border border-[#cfcdc6] bg-white px-2 text-[12.5px] font-normal text-[#121212] disabled:bg-[#f9f9f7]"
                >
                  <option>auto (qualify → render)</option>
                  <option>manual review every step</option>
                  <option>qualify only</option>
                </select>
              </label>
              <label className="flex flex-col gap-1 text-[12px] font-medium text-[#52514c]">
                Enabled Sources
                <input
                  disabled={readOnly}
                  value={draft.enabledSources}
                  onChange={(e) => setDraft({ ...draft, enabledSources: e.target.value })}
                  className="h-[31px] rounded-[6px] border border-[#cfcdc6] bg-white px-2.5 font-mono text-[12px] font-normal text-[#121212] disabled:bg-[#f9f9f7]"
                />
              </label>
              <label className="flex flex-col gap-1 text-[12px] font-medium text-[#52514c]">
                Discovery Daily Budget
                <input
                  type="number"
                  disabled={readOnly}
                  value={draft.discoveryBudget}
                  onChange={(e) =>
                    setDraft({ ...draft, discoveryBudget: Number(e.target.value) || 10 })
                  }
                  className="h-[31px] rounded-[6px] border border-[#cfcdc6] bg-white px-2.5 font-mono text-[12px] font-normal text-[#121212] disabled:bg-[#f9f9f7]"
                />
              </label>
              <label className="flex flex-col gap-1 text-[12px] font-medium text-[#52514c]">
                Discovery Active Hours
                <input
                  disabled={readOnly}
                  value={draft.activeHours}
                  onChange={(e) => setDraft({ ...draft, activeHours: e.target.value })}
                  className="h-[31px] rounded-[6px] border border-[#cfcdc6] bg-white px-2.5 font-mono text-[12px] font-normal text-[#121212] disabled:bg-[#f9f9f7]"
                />
              </label>
            </div>
          </div>

          <div className="flex flex-col gap-4 rounded-[10px] border border-[#e4e3de] bg-white p-5 shadow-[0_1px_2px_rgba(17,17,17,0.04)]">
            <h3 className="m-0 text-[14px] font-semibold text-[#121212]">
              Issue Sync &amp; Harness Thresholds
            </h3>
            <div className="grid grid-cols-3 gap-3">
              <div className="flex flex-col gap-1 text-[12px] font-medium text-[#52514c]">
                <span>enabled</span>
                <div className="flex h-[31px] items-center">
                  <ToggleSwitch
                    checked={draft.issueSyncEnabled}
                    disabled={readOnly}
                    onChange={(v) => setDraft({ ...draft, issueSyncEnabled: v })}
                    label="Issue sync enabled"
                  />
                </div>
              </div>
              <label className="col-span-2 flex flex-col gap-1 text-[12px] font-medium text-[#52514c]">
                repo
                <input
                  disabled={readOnly}
                  value={draft.issueRepo}
                  onChange={(e) => setDraft({ ...draft, issueRepo: e.target.value })}
                  className="h-[31px] rounded-[6px] border border-[#cfcdc6] bg-white px-2.5 font-mono text-[12px] font-normal text-[#121212] disabled:bg-[#f9f9f7]"
                />
              </label>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <label className="flex flex-col gap-1 text-[12px] font-medium text-[#52514c]">
                poll_minutes
                <input
                  type="number"
                  disabled={readOnly}
                  value={draft.pollMinutes}
                  onChange={(e) => setDraft({ ...draft, pollMinutes: Number(e.target.value) })}
                  className="h-[31px] rounded-[6px] border border-[#cfcdc6] bg-white px-2.5 font-mono text-[12px] font-normal text-[#121212] disabled:bg-[#f9f9f7]"
                />
              </label>
              <label className="flex flex-col gap-1 text-[12px] font-medium text-[#52514c]">
                page_limit
                <input
                  type="number"
                  disabled={readOnly}
                  value={draft.pageLimit}
                  onChange={(e) => setDraft({ ...draft, pageLimit: Number(e.target.value) })}
                  className="h-[31px] rounded-[6px] border border-[#cfcdc6] bg-white px-2.5 font-mono text-[12px] font-normal text-[#121212] disabled:bg-[#f9f9f7]"
                />
              </label>
              <label className="flex flex-col gap-1 text-[12px] font-medium text-[#52514c]">
                max_repair_retries
                <input
                  type="number"
                  disabled={readOnly}
                  value={draft.maxRepairRetries}
                  onChange={(e) =>
                    setDraft({ ...draft, maxRepairRetries: Number(e.target.value) })
                  }
                  className="h-[31px] rounded-[6px] border border-[#cfcdc6] bg-white px-2.5 font-mono text-[12px] font-normal text-[#121212] disabled:bg-[#f9f9f7]"
                />
              </label>
              <label className="flex flex-col gap-1 text-[12px] font-medium text-[#52514c]">
                entailment_threshold
                <input
                  type="number"
                  step="0.01"
                  disabled={readOnly}
                  value={draft.entailmentThreshold}
                  onChange={(e) =>
                    setDraft({ ...draft, entailmentThreshold: Number(e.target.value) })
                  }
                  className="h-[31px] rounded-[6px] border border-[#cfcdc6] bg-white px-2.5 font-mono text-[12px] font-normal text-[#121212] disabled:bg-[#f9f9f7]"
                />
              </label>
              <label className="flex flex-col gap-1 text-[12px] font-medium text-[#52514c]">
                min_content_recall
                <input
                  type="number"
                  step="0.01"
                  disabled={readOnly}
                  value={draft.minContentRecall}
                  onChange={(e) =>
                    setDraft({ ...draft, minContentRecall: Number(e.target.value) })
                  }
                  className="h-[31px] rounded-[6px] border border-[#cfcdc6] bg-white px-2.5 font-mono text-[12px] font-normal text-[#121212] disabled:bg-[#f9f9f7]"
                />
              </label>
              <label className="flex flex-col gap-1 text-[12px] font-medium text-[#52514c]">
                min_tailoring_score
                <input
                  type="number"
                  disabled={readOnly}
                  value={draft.minTailoringScore}
                  onChange={(e) =>
                    setDraft({ ...draft, minTailoringScore: Number(e.target.value) })
                  }
                  className="h-[31px] rounded-[6px] border border-[#cfcdc6] bg-white px-2.5 font-mono text-[12px] font-normal text-[#121212] disabled:bg-[#f9f9f7]"
                />
              </label>
            </div>
          </div>
        </div>
      ) : null}

      {/* Tab 2: Models */}
      {tab === 'models' ? (
        <div className="flex flex-col gap-4 rounded-[10px] border border-[#e4e3de] bg-white p-5 shadow-[0_1px_2px_rgba(17,17,17,0.04)]">
          <div className="flex items-center justify-between">
            <h3 className="m-0 text-[14px] font-semibold text-[#121212]">Model Routing by Stage</h3>
            <IconButton
              size="sm"
              label="Save models"
              tooltipSide="top"
              disabled={readOnly || !dirty}
              onClick={() => onSaveSettings(draft)}
              icon={<Save className="h-3.5 w-3.5" />}
            />
          </div>
          <div className="flex flex-col divide-y divide-[#e4e3de]">
            {(Object.keys(draft.models) as Array<keyof AppSettings['models']>).map((stage) => (
              <div key={stage} className="flex flex-wrap items-center justify-between gap-3 py-3">
                <span className="font-mono text-[13px] font-medium text-[#121212]">{stage}</span>
                <select
                  disabled={readOnly}
                  value={draft.models[stage]}
                  onChange={(e) =>
                    setDraft({
                      ...draft,
                      models: { ...draft.models, [stage]: e.target.value },
                    })
                  }
                  className="h-[31px] min-w-[210px] rounded-[6px] border border-[#cfcdc6] bg-white px-2.5 font-mono text-[12px] disabled:bg-[#f9f9f7]"
                >
                  <option value="gemini-2.5-flash">gemini-2.5-flash</option>
                  <option value="claude-sonnet-4-6">claude-sonnet-4-6</option>
                  <option value="gpt-4.1">gpt-4.1</option>
                </select>
              </div>
            ))}
          </div>
        </div>
      ) : null}

      {/* Tab 3: Archive & Git Sync */}
      {tab === 'archive' ? (
        <div className="flex flex-col gap-4 rounded-[10px] border border-[#e4e3de] bg-white p-5 shadow-[0_1px_2px_rgba(17,17,17,0.04)]">
          <div className="flex items-center justify-between">
            <h3 className="m-0 text-[14px] font-semibold text-[#121212]">Archive &amp; Git Sync</h3>
            <IconButton
              variant="primary"
              size="sm"
              label="Preview & push archive"
              tooltipSide="top"
              disabled={readOnly}
              onClick={onPreviewGitPush}
              icon={<GitBranch className="h-3.5 w-3.5" />}
            />
          </div>
          <div className="rounded-[6px] border border-[#e4e3de] bg-[#f9f9f7] px-3.5 py-2.5 text-[12.5px] text-[#52514c]">
            <strong className="text-[#121212]">3 submitted job folders staged:</strong>{' '}
            <span className="font-mono">2026-12-anthropic/</span>,{' '}
            <span className="font-mono">2026-12-vercel/</span>,{' '}
            <span className="font-mono">2026-12-ramp/</span> (+142 lines index.jsonl)
          </div>
          <div className="text-[12px] font-semibold text-[#52514c]">Pruned PDFs Archive</div>
          <div className="flex flex-col gap-2">
            {[
              { file: 'stripe_v1.pdf', sha: 'sha256:4d19…b2' },
              { file: 'linear_v2.pdf', sha: 'sha256:a8f2…19' },
            ].map((item) => (
              <div
                key={item.file}
                className="flex flex-wrap items-center justify-between gap-2 rounded-[6px] border border-[#e4e3de] px-3 py-2 text-[12px]"
              >
                <span className="font-mono text-[#121212]">
                  {item.file} · <span className="text-[#68665f]">{item.sha}</span>
                </span>
                <IconButton
                  size="xs"
                  label={`Restore ${item.file}`}
                  tooltipSide="top"
                  disabled={readOnly}
                  onClick={() => onToast('Restored PDF', `${item.file} moved back to cache`, 'success')}
                  icon={<RotateCcw className="h-3.5 w-3.5" />}
                />
              </div>
            ))}
          </div>
        </div>
      ) : null}

      {/* Tab 4: Health & Logs */}
      {tab === 'health' ? (
        <div className="flex flex-col gap-4 rounded-[10px] border border-[#e4e3de] bg-white p-5 shadow-[0_1px_2px_rgba(17,17,17,0.04)]">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h3 className="m-0 text-[14px] font-semibold text-[#121212]">Health &amp; Logs</h3>
            <div className="flex items-center gap-2 text-[12.5px] text-[#52514c]">
              <ToggleSwitch
                checked={draft.browserNotifications}
                disabled={readOnly}
                onChange={(v) => setDraft({ ...draft, browserNotifications: v })}
                label="Browser notifications"
              />
              <span>Browser notifications (Security codes, CAPTCHAs &amp; failures)</span>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            <StatusPill status="submitted" labelOverride="uv 0.9.4" />
            <StatusPill status="submitted" labelOverride="tectonic 0.15" />
            <StatusPill status="submitted" labelOverride="API Keys: 2 set" />
            <StatusPill status="manual" labelOverride="WSLg Display: :0" />
            <StatusPill status="submitted" labelOverride="Vector Memory: ok" />
            <StatusPill status="submitted" labelOverride="OAuth Keepalive: active" />
            <StatusPill status="submitted" labelOverride="Extension Relay: connected" />
          </div>

          <div className="overflow-hidden rounded-[10px] border border-[#262624] bg-[#141413] font-mono text-[11.5px] leading-relaxed text-[#e9e8e3]">
            <div className="flex items-center justify-between border-b border-[#2c2c29] bg-[#1d1d1b] px-3 py-2 text-[11px] text-[#a7a6a0]">
              <span>dashboard.log — live tail</span>
              <div className="flex items-center gap-2">
                <Tooltip label={`Auto-scroll ${autoScroll ? 'ON' : 'OFF'}`} side="top">
                  <button
                    type="button"
                    aria-label="Toggle auto-scroll"
                    onClick={() => setAutoScroll((v) => !v)}
                    className={`inline-flex h-[24px] w-[24px] cursor-pointer items-center justify-center rounded-[5px] border-0 transition-colors ${
                      autoScroll ? 'bg-white/14 text-white' : 'bg-transparent text-[#a7a6a0] hover:bg-white/8 hover:text-white'
                    }`}
                  >
                    <ArrowDownToLine className="h-3.5 w-3.5" />
                  </button>
                </Tooltip>
                <Tooltip label="Copy dashboard.log" side="top">
                  <button
                    type="button"
                    aria-label="Copy logs"
                    onClick={handleCopyLogs}
                    className="inline-flex h-[24px] w-[24px] cursor-pointer items-center justify-center rounded-[5px] border-0 bg-transparent text-[#a7a6a0] transition-colors hover:bg-white/8 hover:text-white"
                  >
                    <Copy className="h-3.5 w-3.5" />
                  </button>
                </Tooltip>
              </div>
            </div>
            <div className="px-4 py-3">
              {logLines.map((line, i) => (
                <div
                  key={i}
                  className={
                    line.includes('[WARN]')
                      ? 'text-[#e9b963]'
                      : line.includes('[EVENT]')
                        ? 'text-[#7fa2ff]'
                        : 'text-[#e9e8e3]'
                  }
                >
                  {line}
                </div>
              ))}
            </div>
          </div>
        </div>
      ) : null}

      {/* Tab 5: Advanced */}
      {tab === 'advanced' ? (
        <div className="flex flex-col gap-4 rounded-[10px] border border-[#e6d1a8] bg-[#fffdf8] p-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <h3 className="m-0 text-[14px] font-semibold text-[#7c4e0e]">Advanced Operations</h3>
              <span className="rounded-[5px] border border-[#b7791f]/30 bg-[#b7791f]/12 px-2 py-0.5 text-[11px] font-medium text-[#835310]">
                Caution zone
              </span>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {['DB Status (v14)', 'Replay Captures', 'Capture Check', 'Rebuild index.jsonl'].map(
                (label) => (
                  <Button
                    key={label}
                    variant="secondary"
                    size="sm"
                    disabled={readOnly}
                    onClick={() => onToast(`${label} complete`, 'No anomalies detected', 'info')}
                  >
                    {label}
                  </Button>
                )
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-4">
            {gates.map((g) => (
              <div
                key={g.phase}
                className="flex items-center justify-between gap-2 rounded-[7px] border border-[#e4e3de] bg-white px-3 py-2.5"
              >
                <div>
                  <div className="text-[12px] font-semibold text-[#121212]">
                    {g.phase} · {g.title}
                  </div>
                  <div className="text-[11px] text-[#68665f]">{g.subtitle}</div>
                </div>
                <StatusPill
                  status={g.status === 'pass' ? 'submitted' : g.status === 'fail' ? 'needs' : 'closed'}
                  labelOverride={g.status}
                />
              </div>
            ))}
            <div className="flex items-center justify-center rounded-[7px] border border-[#e4e3de] bg-[#f9f9f7] px-3 py-2.5">
              <IconButton
                size="sm"
                label="Re-run failed build gate"
                tooltipSide="top"
                disabled={readOnly}
                onClick={onRerunFailedGate}
                icon={<RefreshCw className="h-3.5 w-3.5" />}
              />
            </div>
          </div>

          <div className="rounded-[10px] border border-[#ecc9c0] bg-[#fffbfa] p-4">
            <div className="mb-2 flex flex-wrap items-center gap-2">
              <strong className="text-[12.5px] text-[#d14a2b]">Raw State Override</strong>
              <span className="text-[12px] text-[#68665f]">
                Bypass pipeline guards (logged immutably to audit feed).
              </span>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <select
                disabled={readOnly}
                value={overrideJobId}
                onChange={(e) => setOverrideJobId(e.target.value)}
                className="h-[30px] rounded-[6px] border border-[#cfcdc6] bg-white px-2 text-[12px]"
              >
                {jobs.map((j) => (
                  <option key={j.id} value={j.id}>
                    {j.id} · {j.company}
                  </option>
                ))}
              </select>
              <select
                disabled={readOnly}
                value={overrideStatus}
                onChange={(e) => setOverrideStatus(e.target.value)}
                className="h-[30px] rounded-[6px] border border-[#cfcdc6] bg-white px-2 text-[12px]"
              >
                <option value="AUTO_READY">AUTO_READY</option>
                <option value="SUBMITTED">SUBMITTED</option>
                <option value="SKIPPED">SKIPPED</option>
              </select>
              <input
                disabled={readOnly}
                value={overrideReason}
                onChange={(e) => setOverrideReason(e.target.value)}
                placeholder="Reason…"
                className="h-[30px] w-[180px] rounded-[6px] border border-[#cfcdc6] bg-white px-2.5 text-[12px]"
              />
              <input
                disabled={readOnly}
                value={overrideWord}
                onChange={(e) => setOverrideWord(e.target.value)}
                placeholder="Type OVERRIDE"
                className="h-[30px] w-[132px] rounded-[6px] border border-[#cfcdc6] bg-white px-2.5 font-mono text-[12px]"
              />
              <Button
                variant="danger"
                size="sm"
                disabled={readOnly || overrideWord.trim().toUpperCase() !== 'OVERRIDE'}
                onClick={() => {
                  onRawOverride(overrideJobId, overrideStatus, overrideReason || 'Manual override');
                  setOverrideReason('');
                  setOverrideWord('');
                }}
              >
                Apply override
              </Button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
