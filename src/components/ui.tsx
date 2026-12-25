import React from 'react';
import { X } from 'lucide-react';
import { Channel, JobSource, JobStatus, LeadStatus, MemoryStatus, RunStatus, ToastItem } from '../types';

export function JobsAppIcon({ size = 24 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden="true" className="shrink-0">
      <rect width="64" height="64" rx="14" fill="#111111" stroke="rgba(255,255,255,0.12)" strokeWidth="2" />
      <text
        x="15"
        y="46"
        fill="#f2f2ef"
        fontFamily="'Plus Jakarta Sans', system-ui, sans-serif"
        fontWeight="700"
        fontSize="39"
        letterSpacing="-2"
      >
        j
      </text>
      <circle cx="43" cy="42" r="5" fill="#2f5bff" />
    </svg>
  );
}

const JOB_STATUS_META: Record<
  JobStatus,
  { label: string; bg: string; text: string; dot: string }
> = {
  submitted: { label: 'Submitted', bg: 'rgba(31,138,91,0.10)', text: '#14633f', dot: '#1f8a5b' },
  needs: { label: 'Needs you', bg: 'rgba(209,74,43,0.10)', text: '#a13219', dot: '#d14a2b' },
  manual: { label: 'Apply manually', bg: 'rgba(183,121,31,0.11)', text: '#835310', dot: '#b7791f' },
  auto: { label: 'Auto-ready', bg: 'rgba(47,91,255,0.10)', text: '#1e42c5', dot: '#2f5bff' },
  progress: { label: 'In progress', bg: 'rgba(107,114,128,0.12)', text: '#464f5c', dot: '#6b7280' },
  closed: { label: 'Closed', bg: 'rgba(142,140,132,0.16)', text: '#5b5952', dot: '#8e8c84' },
};

export function StatusPill({ status, labelOverride }: { status: JobStatus; labelOverride?: string }) {
  const m = JOB_STATUS_META[status];
  return (
    <span
      className="inline-flex h-[22px] items-center gap-1.5 whitespace-nowrap rounded-full px-2 text-[11.5px] font-semibold leading-none"
      style={{ backgroundColor: m.bg, color: m.text }}
    >
      <span className="h-1.5 w-1.5 shrink-0 rounded-full" style={{ backgroundColor: m.dot }} />
      {labelOverride ?? m.label}
    </span>
  );
}

export function LeadStatusPill({ status }: { status: LeadStatus }) {
  const map: Record<LeadStatus, { status: JobStatus; label: string }> = {
    new: { status: 'auto', label: 'New' },
    resolved: { status: 'submitted', label: 'Resolved' },
    needs_jd: { status: 'manual', label: 'Needs JD' },
    failed: { status: 'needs', label: 'Failed' },
    skipped: { status: 'closed', label: 'Skipped' },
  };
  return <StatusPill status={map[status].status} labelOverride={map[status].label} />;
}

export function MemoryStatusPill({ status }: { status: MemoryStatus }) {
  const map: Record<MemoryStatus, JobStatus> = {
    Active: 'submitted',
    Stale: 'manual',
    Superseded: 'progress',
    Forgotten: 'closed',
  };
  return <StatusPill status={map[status]} labelOverride={status} />;
}

export function RunStatusPill({ status }: { status: RunStatus }) {
  const map: Record<RunStatus, JobStatus> = {
    RUNNING: 'auto',
    SUCCEEDED: 'submitted',
    FAILED: 'needs',
    INTERRUPTED: 'manual',
    CANCELLED: 'closed',
  };
  return <StatusPill status={map[status]} labelOverride={status} />;
}

export function ChannelPill({ channel }: { channel: Channel }) {
  if (channel === 'Auto') {
    return (
      <span className="inline-flex h-[20px] items-center whitespace-nowrap rounded-full border border-[#2f5bff]/40 px-2 text-[11px] font-semibold text-[#1e42c5]">
        Auto
      </span>
    );
  }
  return (
    <span className="inline-flex h-[20px] items-center whitespace-nowrap rounded-full border border-[#b7791f]/45 px-2 text-[11px] font-semibold text-[#835310]">
      Manual
    </span>
  );
}

export function SourceTag({ source, label }: { source: JobSource; label?: string }) {
  const style =
    source === 'LinkedIn'
      ? 'bg-[#eef3ff] border-[#d3e0ff] text-[#2447b8]'
      : source === 'ok-job-check'
        ? 'bg-[#f2f4ec] border-[#d7ddc7] text-[#435724]'
        : 'bg-[#f6f5f1] border-[#e0ded7] text-[#52514c]';
  return (
    <span className={`inline-flex h-[21px] items-center whitespace-nowrap rounded-[5px] border px-2 text-[11.5px] font-medium ${style}`}>
      {label ?? source}
    </span>
  );
}

export function ScoreRing({
  value,
  size = 76,
  thickness = 7,
}: {
  value: number;
  size?: number;
  thickness?: number;
}) {
  const clamped = Math.max(0, Math.min(100, value));
  const color = clamped >= 90 ? '#1f8a5b' : clamped >= 75 ? '#b7791f' : '#d14a2b';
  const fontSize = size >= 70 ? 20 : size >= 52 ? 15 : 12;

  return (
    <div
      className="score-ring"
      style={
        {
          width: size,
          height: size,
          background: `conic-gradient(${color} ${clamped}%, #ebeae4 0)`,
          ['--ring-thick' as string]: `${thickness}px`,
        } as React.CSSProperties
      }
      aria-label={`Score ${clamped} out of 100`}
    >
      <span className="score-ring-value" style={{ fontSize }}>
        {clamped}
      </span>
    </div>
  );
}

export function ToggleSwitch({
  checked,
  onChange,
  disabled,
  label,
}: {
  checked: boolean;
  onChange: (next: boolean) => void;
  disabled?: boolean;
  label?: string;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      disabled={disabled}
      onClick={() => !disabled && onChange(!checked)}
      className={`relative inline-flex h-[20px] w-[36px] shrink-0 items-center rounded-full transition-colors ${
        checked ? 'bg-[#2f5bff]' : 'bg-[#d2d0c9]'
      } ${disabled ? 'cursor-not-allowed opacity-55' : 'cursor-pointer'}`}
    >
      <span
        className={`h-[16px] w-[16px] rounded-full bg-white shadow-sm transition-transform ${
          checked ? 'translate-x-[18px]' : 'translate-x-[2px]'
        }`}
      />
    </button>
  );
}

export function EmptyState({
  icon,
  title,
  description,
  action,
}: {
  icon: React.ReactNode;
  title: string;
  description: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="flex flex-col items-center justify-center gap-2 rounded-[10px] border border-dashed border-[#cfcdc6] bg-[#f9f9f7] px-6 py-10 text-center">
      <div className="flex h-10 w-10 items-center justify-center rounded-full border border-[#e4e3de] bg-white text-[#52514c]">
        {icon}
      </div>
      <h4 className="m-0 text-sm font-semibold text-[#121212]">{title}</h4>
      <p className="m-0 max-w-xs text-xs text-[#68665f]">{description}</p>
      {action ? <div className="mt-2">{action}</div> : null}
    </div>
  );
}

export function Button({
  children,
  variant = 'secondary',
  size = 'md',
  className = '',
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger' | 'danger-outline';
  size?: 'xs' | 'sm' | 'md' | 'lg';
}) {
  const variants = {
    primary: 'bg-[#2f5bff] text-white border-transparent hover:bg-[#234be0]',
    secondary: 'bg-white text-[#121212] border-[#cfcdc6] hover:bg-[#f9f9f7]',
    ghost: 'bg-transparent text-[#52514c] border-transparent hover:bg-black/5 hover:text-[#121212]',
    danger: 'bg-[#d14a2b] text-white border-transparent hover:bg-[#b83f23]',
    'danger-outline': 'bg-white text-[#d14a2b] border-[#e4b5a9] hover:bg-[#fff5f2]',
  };
  const sizes = {
    xs: 'h-[24px] px-2 text-[11px] gap-1',
    sm: 'h-[28px] px-2.5 text-[12px] gap-1.5',
    md: 'h-[32px] px-3 text-[13px] gap-1.5',
    lg: 'h-[36px] px-4 text-[13.5px] gap-2',
  };
  return (
    <button
      {...props}
      className={`inline-flex shrink-0 cursor-pointer items-center justify-center whitespace-nowrap rounded-[6px] border font-medium leading-none transition-colors disabled:cursor-not-allowed disabled:border-[#deddd7] disabled:bg-[#ecebe6] disabled:text-[#8f8d85] ${variants[variant]} ${sizes[size]} ${className}`}
    >
      {children}
    </button>
  );
}

export function Tooltip({
  label,
  shortcut,
  side = 'top',
  children,
  className = '',
}: {
  label: string;
  shortcut?: string;
  side?: 'top' | 'bottom' | 'left' | 'right';
  children: React.ReactNode;
  className?: string;
}) {
  const pos: Record<'top' | 'bottom' | 'left' | 'right', string> = {
    top: 'bottom-[calc(100%+7px)] left-1/2 -translate-x-1/2',
    bottom: 'top-[calc(100%+7px)] left-1/2 -translate-x-1/2',
    right: 'left-[calc(100%+9px)] top-1/2 -translate-y-1/2',
    left: 'right-[calc(100%+9px)] top-1/2 -translate-y-1/2',
  };

  return (
    <span className={`group/tip relative inline-flex ${className}`}>
      {children}
      <span
        role="tooltip"
        className={`pointer-events-none absolute z-[80] hidden whitespace-nowrap rounded-[6px] bg-[#111111] px-2 py-1 text-[11.5px] font-medium text-[#f4f4f1] shadow-[0_6px_18px_rgba(17,17,17,0.22)] group-hover/tip:inline-flex group-focus-within/tip:inline-flex items-center gap-1.5 ${pos[side]}`}
      >
        <span>{label}</span>
        {shortcut ? (
          <kbd className="rounded-[3px] bg-white/15 px-1 font-mono text-[10px] font-normal text-[#d7d6d0]">
            {shortcut}
          </kbd>
        ) : null}
      </span>
    </span>
  );
}

export function IconButton({
  icon,
  label,
  shortcut,
  tooltipSide = 'bottom',
  variant = 'secondary',
  size = 'md',
  active = false,
  className = '',
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement> & {
  icon: React.ReactNode;
  label: string;
  shortcut?: string;
  tooltipSide?: 'top' | 'bottom' | 'left' | 'right';
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger' | 'danger-outline';
  size?: 'xs' | 'sm' | 'md' | 'lg';
  active?: boolean;
}) {
  const variants = {
    primary: 'bg-[#2f5bff] text-white border-transparent hover:bg-[#234be0]',
    secondary: active
      ? 'bg-[#eef3ff] text-[#1e42c5] border-[#b7cbff]'
      : 'bg-white text-[#121212] border-[#cfcdc6] hover:bg-[#f9f9f7]',
    ghost: active
      ? 'bg-black/8 text-[#121212] border-transparent'
      : 'bg-transparent text-[#52514c] border-transparent hover:bg-black/6 hover:text-[#121212]',
    danger: 'bg-[#d14a2b] text-white border-transparent hover:bg-[#b83f23]',
    'danger-outline': 'bg-white text-[#d14a2b] border-[#e4b5a9] hover:bg-[#fff5f2]',
  };
  const sizes = {
    xs: 'h-[26px] w-[26px]',
    sm: 'h-[29px] w-[29px]',
    md: 'h-[32px] w-[32px]',
    lg: 'h-[36px] w-[36px]',
  };

  return (
    <Tooltip label={label} shortcut={shortcut} side={tooltipSide}>
      <button
        type="button"
        aria-label={label}
        {...props}
        className={`inline-flex shrink-0 cursor-pointer items-center justify-center rounded-[7px] border transition-colors disabled:cursor-not-allowed disabled:border-[#deddd7] disabled:bg-[#ecebe6] disabled:text-[#8f8d85] ${variants[variant]} ${sizes[size]} ${className}`}
      >
        {icon}
      </button>
    </Tooltip>
  );
}

export function ToastContainer({
  toasts,
  onDismiss,
}: {
  toasts: ToastItem[];
  onDismiss: (id: string) => void;
}) {
  if (toasts.length === 0) return null;
  return (
    <div className="pointer-events-none fixed bottom-5 right-5 z-[90] flex flex-col gap-2">
      {toasts.map((t) => {
        const dotColor =
          t.tone === 'success'
            ? '#5ed09b'
            : t.tone === 'warning'
              ? '#e9b963'
              : t.tone === 'error'
                ? '#f08069'
                : '#7fa2ff';
        return (
          <div
            key={t.id}
            className="animate-scale-in pointer-events-auto flex max-w-[360px] items-start gap-2.5 rounded-[10px] border border-white/10 bg-[#141413] px-3.5 py-2.5 text-[12.5px] text-[#f4f4f1] shadow-lg"
          >
            <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full" style={{ backgroundColor: dotColor }} />
            <div className="min-w-0 flex-1">
              <div className="font-semibold">{t.title}</div>
              {t.subtitle ? <div className="mt-0.5 text-[12px] text-[#b5b4ae]">{t.subtitle}</div> : null}
            </div>
            <button
              type="button"
              aria-label="Dismiss notification"
              onClick={() => onDismiss(t.id)}
              className="mt-0.5 cursor-pointer rounded p-0.5 text-[#a1a09a] hover:bg-white/10 hover:text-white"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        );
      })}
    </div>
  );
}
