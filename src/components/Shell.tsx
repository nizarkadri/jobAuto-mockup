import React, { useEffect, useRef, useState } from 'react';
import {
  Activity,
  AlertCircle,
  BarChart3,
  Briefcase,
  Check,
  Cpu,
  ExternalLink,
  FileText,
  Inbox,
  KeyRound,
  LayoutGrid,
  Lock,
  Palette,
  Plus,
  RotateCcw,
  Send,
  ShieldAlert,
  Sliders,
  Terminal,
  X,
} from 'lucide-react';
import { JobRecord, RouteKey } from '../types';
import { IconButton, Tooltip } from './ui';

interface ShellProps {
  route: RouteKey;
  onNavigate: (route: RouteKey) => void;
  onOpenNeedsYou: () => void;
  onOpenAddJob: () => void;
  onOpenRuns: () => void;
  onResetMockup: () => void;
  jobsCount: number;
  needsCount: number;
  intakeNewCount: number;
  activeRunsCount: number;
  readOnly: boolean;
  codeJob?: JobRecord;
  captchaJob?: JobRecord;
  onSubmitOtpCode: (jobId: string, code: string) => void;
  onResolveCaptcha: (jobId: string) => void;
  onOpenJob: (jobId: string) => void;
  children: React.ReactNode;
}

export function Shell({
  route,
  onNavigate,
  onOpenNeedsYou,
  onOpenAddJob,
  onOpenRuns,
  onResetMockup,
  jobsCount,
  needsCount,
  intakeNewCount,
  activeRunsCount,
  readOnly,
  codeJob,
  captchaJob,
  onSubmitOtpCode,
  onResolveCaptcha,
  onOpenJob,
  children,
}: ShellProps) {
  const [otpInput, setOtpInput] = useState('849201');
  const [alertPopover, setAlertPopover] = useState<'code' | 'captcha' | null>(null);
  const alertRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!alertPopover) return;
    const onDocClick = (e: MouseEvent) => {
      if (alertRef.current && !alertRef.current.contains(e.target as Node)) {
        setAlertPopover(null);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setAlertPopover(null);
    };
    document.addEventListener('mousedown', onDocClick);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDocClick);
      document.removeEventListener('keydown', onKey);
    };
  }, [alertPopover]);

  const railBtnClass = (active: boolean) =>
    `relative flex h-[38px] w-[38px] cursor-pointer items-center justify-center rounded-[8px] transition-colors ${
      active
        ? 'bg-white/15 text-white'
        : 'text-[#a1a09a] hover:bg-white/8 hover:text-[#f2f2ef]'
    }`;

  const statusLabel = readOnly
    ? 'Read-only mode active'
    : activeRunsCount > 0
      ? `Pipeline active (${activeRunsCount} running)`
      : 'Pipeline idle';

  const navGroups: {
    id: string;
    items: {
      key: string;
      label: string;
      icon: React.ReactNode;
      active: boolean;
      badge?: number;
      badgeHot?: boolean;
      onClick: () => void;
    }[];
  }[] = [
    {
      id: 'work',
      items: [
        {
          key: 'overview',
          label: 'Overview',
          icon: <LayoutGrid className="h-[18px] w-[18px]" />,
          active: route === 'overview',
          onClick: () => onNavigate('overview'),
        },
        {
          key: 'jobs',
          label: 'Jobs',
          icon: <Briefcase className="h-[18px] w-[18px]" />,
          active: route === 'jobs' || route === 'detail',
          badge: jobsCount,
          onClick: () => onNavigate('jobs'),
        },
        {
          key: 'needs',
          label: 'Needs you',
          icon: <AlertCircle className="h-[18px] w-[18px]" />,
          active: false,
          badge: needsCount || undefined,
          badgeHot: true,
          onClick: onOpenNeedsYou,
        },
        {
          key: 'intake',
          label: 'Intake',
          icon: <Inbox className="h-[18px] w-[18px]" />,
          active: route === 'intake',
          badge: intakeNewCount || undefined,
          onClick: () => onNavigate('intake'),
        },
      ],
    },
    {
      id: 'knowledge',
      items: [
        {
          key: 'profile',
          label: 'Profile & Résumé',
          icon: <FileText className="h-[18px] w-[18px]" />,
          active: route === 'profile',
          onClick: () => onNavigate('profile'),
        },
        {
          key: 'memory',
          label: 'Memory',
          icon: <Cpu className="h-[18px] w-[18px]" />,
          active: route === 'memory',
          onClick: () => onNavigate('memory'),
        },
      ],
    },
    {
      id: 'system',
      items: [
        {
          key: 'costs',
          label: 'Costs & Activity',
          icon: <BarChart3 className="h-[18px] w-[18px]" />,
          active: route === 'costs',
          onClick: () => onNavigate('costs'),
        },
        {
          key: 'settings',
          label: 'Settings & Tools',
          icon: <Sliders className="h-[18px] w-[18px]" />,
          active: route === 'settings',
          onClick: () => onNavigate('settings'),
        },
        {
          key: 'uikit',
          label: 'UI Kit & Tokens',
          icon: <Palette className="h-[18px] w-[18px]" />,
          active: route === 'uikit',
          onClick: () => onNavigate('uikit'),
        },
      ],
    },
  ];

  return (
    <div className="flex min-h-screen flex-col bg-[#f4f4f1] lg:flex-row">
      {/* Compact Icon-Only Desktop Left Rail (64px) */}
      <aside className="hidden w-[64px] shrink-0 flex-col items-center border-r border-[#1e1e1c] bg-[#111111] py-3.5 text-[#f2f2ef] lg:sticky lg:top-0 lg:flex lg:h-screen">
        <Tooltip label="jobs. Home" side="right">
          <button
            type="button"
            onClick={() => onNavigate('overview')}
            className="mb-3 flex h-[36px] w-[36px] cursor-pointer items-center justify-center rounded-[9px] bg-white/8 text-[19px] font-bold leading-none tracking-[-0.04em] text-white transition-colors hover:bg-white/14"
            aria-label="jobs. Home"
          >
            j<span className="text-[#2f5bff]">.</span>
          </button>
        </Tooltip>

        <Tooltip label="Add Job" shortcut="N" side="right">
          <button
            type="button"
            disabled={readOnly}
            onClick={onOpenAddJob}
            aria-label="Add Job"
            className="mb-4 flex h-[38px] w-[38px] cursor-pointer items-center justify-center rounded-[9px] bg-[#2f5bff] text-white transition-colors hover:bg-[#234be0] disabled:cursor-not-allowed disabled:opacity-45"
          >
            <Plus className="h-[18px] w-[18px]" />
          </button>
        </Tooltip>

        <nav className="flex flex-1 flex-col items-center gap-3" aria-label="Primary navigation">
          {navGroups.map((group, gIdx) => (
            <div
              key={group.id}
              className={`flex flex-col items-center gap-1.5 ${
                gIdx > 0 ? 'border-t border-white/10 pt-3' : ''
              }`}
            >
              {group.items.map((item) => (
                <Tooltip key={item.key} label={item.label} side="right">
                  <button
                    type="button"
                    aria-label={item.label}
                    onClick={item.onClick}
                    className={railBtnClass(item.active)}
                  >
                    {item.icon}
                    {item.badge !== undefined ? (
                      <span
                        className={`absolute -right-0.5 -top-0.5 flex h-[15px] min-w-[15px] items-center justify-center rounded-full px-1 text-[9.5px] font-bold tabular-nums leading-none ${
                          item.badgeHot
                            ? 'bg-[#d14a2b] text-white'
                            : 'bg-[#2a2a27] text-[#e4e3de] ring-1 ring-[#111111]'
                        }`}
                      >
                        {item.badge}
                      </span>
                    ) : null}
                  </button>
                </Tooltip>
              ))}
            </div>
          ))}
        </nav>

        <div className="mt-auto flex flex-col items-center gap-2 border-t border-white/10 pt-3" ref={alertRef}>
          {/* Compact OTP / CAPTCHA Alert Icon with Popover (replaces full-width top banner) */}
          {!readOnly && codeJob ? (
            <div className="relative">
              <Tooltip label={`OTP required · ${codeJob.company}`} side="right">
                <button
                  type="button"
                  aria-label={`OTP required for ${codeJob.company}`}
                  aria-expanded={alertPopover === 'code'}
                  onClick={() => setAlertPopover((p) => (p === 'code' ? null : 'code'))}
                  className="relative flex h-[36px] w-[36px] cursor-pointer items-center justify-center rounded-[8px] border border-[#d14a2b]/50 bg-[#d14a2b]/18 text-[#ff937a] transition-colors hover:bg-[#d14a2b]/28"
                >
                  <KeyRound className="h-4 w-4" />
                  <span className="absolute -right-0.5 -top-0.5 h-2 w-2 rounded-full bg-[#ff6947] ring-2 ring-[#111111]" />
                </button>
              </Tooltip>
              {alertPopover === 'code' ? (
                <div className="animate-scale-in absolute bottom-0 left-[calc(100%+12px)] z-[70] w-[264px] rounded-[10px] border border-[#cfcdc6] bg-white p-3.5 text-[#121212] shadow-[0_14px_34px_rgba(17,17,17,0.22)]">
                  <div className="mb-2 flex items-center justify-between gap-2">
                    <div className="flex min-w-0 items-center gap-1.5">
                      <KeyRound className="h-3.5 w-3.5 shrink-0 text-[#d14a2b]" />
                      <strong className="truncate text-[12.5px]">{codeJob.company}</strong>
                    </div>
                    <button
                      type="button"
                      aria-label="Close OTP popover"
                      onClick={() => setAlertPopover(null)}
                      className="cursor-pointer rounded p-0.5 text-[#68665f] hover:bg-[#f4f4f1] hover:text-[#121212]"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  </div>
                  <div className="mb-2.5 text-[11.5px] text-[#68665f]">
                    Enter Greenhouse email security code
                  </div>
                  <div className="flex items-center gap-1.5">
                    <input
                      type="text"
                      value={otpInput}
                      onChange={(e) => setOtpInput(e.target.value)}
                      aria-label="Email security code"
                      className="h-[30px] flex-1 rounded-[6px] border border-[#d9b0a5] bg-white px-2.5 font-mono text-[13px] tracking-[0.14em] text-[#121212]"
                    />
                    <IconButton
                      icon={<Send className="h-3.5 w-3.5" />}
                      label="Send security code"
                      variant="primary"
                      size="sm"
                      tooltipSide="top"
                      onClick={() => {
                        onSubmitOtpCode(codeJob.id, otpInput);
                        setAlertPopover(null);
                      }}
                    />
                    <IconButton
                      icon={<ExternalLink className="h-3.5 w-3.5" />}
                      label={`Open ${codeJob.company}`}
                      variant="ghost"
                      size="sm"
                      tooltipSide="top"
                      onClick={() => {
                        setAlertPopover(null);
                        onOpenJob(codeJob.id);
                      }}
                    />
                  </div>
                </div>
              ) : null}
            </div>
          ) : null}

          {!readOnly && captchaJob ? (
            <div className="relative">
              <Tooltip label={`CAPTCHA · ${captchaJob.company}`} side="right">
                <button
                  type="button"
                  aria-label={`CAPTCHA required for ${captchaJob.company}`}
                  aria-expanded={alertPopover === 'captcha'}
                  onClick={() => setAlertPopover((p) => (p === 'captcha' ? null : 'captcha'))}
                  className="relative flex h-[36px] w-[36px] cursor-pointer items-center justify-center rounded-[8px] border border-[#b7791f]/50 bg-[#b7791f]/18 text-[#f2c166] transition-colors hover:bg-[#b7791f]/28"
                >
                  <ShieldAlert className="h-4 w-4" />
                  <span className="absolute -right-0.5 -top-0.5 h-2 w-2 rounded-full bg-[#e9b963] ring-2 ring-[#111111]" />
                </button>
              </Tooltip>
              {alertPopover === 'captcha' ? (
                <div className="animate-scale-in absolute bottom-0 left-[calc(100%+12px)] z-[70] w-[240px] rounded-[10px] border border-[#cfcdc6] bg-white p-3.5 text-[#121212] shadow-[0_14px_34px_rgba(17,17,17,0.22)]">
                  <div className="mb-2 flex items-center justify-between gap-2">
                    <div className="flex min-w-0 items-center gap-1.5">
                      <ShieldAlert className="h-3.5 w-3.5 shrink-0 text-[#b7791f]" />
                      <strong className="truncate text-[12.5px]">{captchaJob.company}</strong>
                    </div>
                    <button
                      type="button"
                      aria-label="Close CAPTCHA popover"
                      onClick={() => setAlertPopover(null)}
                      className="cursor-pointer rounded p-0.5 text-[#68665f] hover:bg-[#f4f4f1] hover:text-[#121212]"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  </div>
                  <div className="mb-2.5 text-[11.5px] text-[#68665f]">
                    Solve CAPTCHA in Brave window to resume.
                  </div>
                  <div className="flex items-center gap-1.5">
                    <IconButton
                      icon={<Check className="h-3.5 w-3.5" />}
                      label="Mark CAPTCHA solved"
                      variant="primary"
                      size="sm"
                      tooltipSide="top"
                      onClick={() => {
                        onResolveCaptcha(captchaJob.id);
                        setAlertPopover(null);
                      }}
                    />
                    <IconButton
                      icon={<ExternalLink className="h-3.5 w-3.5" />}
                      label={`Open ${captchaJob.company}`}
                      variant="ghost"
                      size="sm"
                      tooltipSide="top"
                      onClick={() => {
                        setAlertPopover(null);
                        onOpenJob(captchaJob.id);
                      }}
                    />
                  </div>
                </div>
              ) : null}
            </div>
          ) : null}

          <Tooltip label={statusLabel} side="right">
            <span
              className="flex h-[32px] w-[32px] items-center justify-center rounded-[8px]"
              aria-label={statusLabel}
            >
              {activeRunsCount > 0 ? (
                <span className="pulse-live flex h-2.5 w-2.5 rounded-full" />
              ) : readOnly ? (
                <Lock className="h-4 w-4 text-[#e9b963]" />
              ) : (
                <Activity className="h-4 w-4 text-[#5ed09b]" />
              )}
            </span>
          </Tooltip>

          <Tooltip label={`Runs (${activeRunsCount} active)`} side="right">
            <button
              type="button"
              onClick={onOpenRuns}
              aria-label="Open runs drawer"
              className="relative flex h-[36px] w-[36px] cursor-pointer items-center justify-center rounded-[8px] border border-white/10 bg-white/6 text-[#f2f2ef] transition-colors hover:bg-white/12"
            >
              <Terminal className="h-4 w-4" />
              {activeRunsCount > 0 ? (
                <span className="absolute -right-1 -top-1 flex h-[15px] min-w-[15px] items-center justify-center rounded-full bg-[#2f5bff] px-1 text-[9.5px] font-bold tabular-nums text-white">
                  {activeRunsCount}
                </span>
              ) : null}
            </button>
          </Tooltip>

          <Tooltip label="Reset mockup data" side="right">
            <button
              type="button"
              onClick={onResetMockup}
              aria-label="Reset mockup data"
              className="flex h-[32px] w-[32px] cursor-pointer items-center justify-center rounded-[8px] text-[#a1a09a] transition-colors hover:bg-white/8 hover:text-white"
            >
              <RotateCcw className="h-3.5 w-3.5" />
            </button>
          </Tooltip>
        </div>
      </aside>

      {/* Compact Mobile / Tablet Top Bar (< lg) */}
      <header className="sticky top-0 z-40 flex items-center justify-between gap-2 bg-[#111111] px-3 py-2 text-[#f2f2ef] lg:hidden">
        <button
          type="button"
          onClick={() => onNavigate('overview')}
          className="cursor-pointer px-1 text-[19px] font-bold leading-none tracking-[-0.04em] text-white"
        >
          j<span className="text-[#2f5bff]">.</span>
        </button>

        <nav className="flex items-center gap-1 overflow-x-auto thin-scroll" aria-label="Compact navigation">
          {navGroups.flatMap((g) => g.items).map((item) => (
            <button
              key={item.key}
              type="button"
              aria-label={item.label}
              title={item.label}
              onClick={item.onClick}
              className={`relative flex h-[34px] w-[34px] shrink-0 cursor-pointer items-center justify-center rounded-[7px] ${
                item.active ? 'bg-white/16 text-white' : 'text-[#a1a09a] hover:bg-white/8'
              }`}
            >
              {item.icon}
              {item.badgeHot && item.badge ? (
                <span className="absolute right-0.5 top-0.5 h-2 w-2 rounded-full bg-[#d14a2b]" />
              ) : null}
            </button>
          ))}
        </nav>

        <div className="flex shrink-0 items-center gap-1.5">
          {!readOnly && codeJob ? (
            <button
              type="button"
              aria-label={`OTP required for ${codeJob.company}`}
              title={`OTP required · ${codeJob.company}`}
              onClick={() => onOpenJob(codeJob.id)}
              className="relative flex h-[32px] w-[32px] cursor-pointer items-center justify-center rounded-[7px] bg-[#d14a2b]/25 text-[#ff937a]"
            >
              <KeyRound className="h-3.5 w-3.5" />
              <span className="absolute -right-0.5 -top-0.5 h-2 w-2 rounded-full bg-[#ff6947]" />
            </button>
          ) : null}
          {!readOnly && captchaJob ? (
            <button
              type="button"
              aria-label={`CAPTCHA required for ${captchaJob.company}`}
              title={`CAPTCHA · ${captchaJob.company}`}
              onClick={() => onOpenJob(captchaJob.id)}
              className="relative flex h-[32px] w-[32px] cursor-pointer items-center justify-center rounded-[7px] bg-[#b7791f]/25 text-[#f2c166]"
            >
              <ShieldAlert className="h-3.5 w-3.5" />
            </button>
          ) : null}
          <button
            type="button"
            onClick={onOpenRuns}
            aria-label="Open runs drawer"
            className="relative flex h-[32px] w-[32px] cursor-pointer items-center justify-center rounded-[7px] bg-white/10 text-white"
          >
            <Terminal className="h-3.5 w-3.5" />
            {activeRunsCount > 0 ? (
              <span className="absolute -right-0.5 -top-0.5 h-2 w-2 rounded-full bg-[#2f5bff]" />
            ) : null}
          </button>
          <button
            type="button"
            disabled={readOnly}
            onClick={onOpenAddJob}
            aria-label="Add Job"
            className="flex h-[32px] w-[32px] cursor-pointer items-center justify-center rounded-[7px] bg-[#2f5bff] text-white disabled:opacity-45"
          >
            <Plus className="h-4 w-4" />
          </button>
        </div>
      </header>

      {/* Main Canvas */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Read-Only Banner */}
        {readOnly ? (
          <div className="flex items-center justify-between gap-2 border-b border-[#e7d9b6] bg-[#fcf7eb] px-5 py-2 text-[12.5px] text-[#694c11] lg:px-7">
            <div className="flex items-center gap-2">
              <Lock className="h-3.5 w-3.5 shrink-0 text-[#9e6d16]" />
              <span>
                <strong>Read-only</strong> · write controls disabled in{' '}
                <span className="font-mono text-[11.5px]">config.yaml</span>
              </span>
            </div>
            <IconButton
              icon={<Sliders className="h-3.5 w-3.5" />}
              label="Open Settings"
              size="xs"
              variant="ghost"
              onClick={() => onNavigate('settings')}
            />
          </div>
        ) : null}

        <main className="mx-auto flex w-full max-w-[1440px] flex-1 flex-col gap-4 px-4 py-4 lg:px-6 lg:py-4">
          {children}
        </main>
      </div>
    </div>
  );
}
