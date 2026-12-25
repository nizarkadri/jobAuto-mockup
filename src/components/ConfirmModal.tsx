import { useEffect, useState } from 'react';
import { ConfirmModalConfig } from '../types';
import { Button } from './ui';

export function ConfirmModal({
  config,
  onClose,
}: {
  config: ConfirmModalConfig | null;
  onClose: () => void;
}) {
  const [typed, setTyped] = useState('');

  useEffect(() => {
    setTyped('');
  }, [config]);

  if (!config) return null;

  const canConfirm =
    config.tier !== 3 || typed.trim().toUpperCase() === config.confirmWord.toUpperCase();

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
      <div
        className="animate-fade-in fixed inset-0 bg-black/35 backdrop-blur-[1px]"
        onClick={onClose}
        aria-hidden="true"
      />
      <div
        role="alertdialog"
        aria-label={config.title}
        className="animate-scale-in relative z-10 w-full max-w-[440px] overflow-hidden rounded-[14px] border border-[#cfcdc6] bg-white shadow-[0_20px_50px_rgba(17,17,17,0.16)]"
      >
        <div className="flex items-center justify-between gap-3 border-b border-[#e4e3de] px-5 py-4">
          <h3 className="m-0 text-[16px] font-semibold tracking-[-0.01em] text-[#121212]">{config.title}</h3>
          <span
            className={`inline-flex h-[21px] shrink-0 items-center rounded-[5px] border px-2 text-[11px] font-medium ${
              config.tier === 3
                ? 'border-[#d14a2b]/25 bg-[#d14a2b]/10 text-[#a13219]'
                : 'border-[#e4e3de] bg-[#f9f9f7] text-[#52514c]'
            }`}
          >
            {config.tier === 1
              ? 'Tier 1 · Simple'
              : config.tier === 2
                ? 'Tier 2 · Preview'
                : 'Tier 3 · Danger'}
          </span>
        </div>

        <div className="flex flex-col gap-3 px-5 py-4">
          {config.tier === 3 ? (
            <div className="rounded-[8px] border border-[#efccc3] bg-[#fff5f2] px-3 py-2.5 text-[12.5px] text-[#7b2513]">
              {config.description}
            </div>
          ) : (
            <p className="m-0 text-[13px] leading-relaxed text-[#52514c]">{config.description}</p>
          )}

          {config.tier === 2 ? (
            <pre className="m-0 overflow-x-auto rounded-[6px] border border-[#e4e3de] bg-[#f9f9f7] px-3 py-2.5 font-mono text-[11.5px] leading-relaxed text-[#121212]">
              {config.previewLines.join('\n')}
            </pre>
          ) : null}

          {config.tier === 3 ? (
            <label className="flex flex-col gap-1.5 text-[12px] font-medium text-[#52514c]">
              <span>
                Type{' '}
                <strong className="font-mono font-bold text-[#d14a2b]">{config.confirmWord}</strong>{' '}
                to confirm
              </span>
              <input
                value={typed}
                onChange={(e) => setTyped(e.target.value)}
                placeholder={config.confirmWord}
                className="h-[33px] rounded-[6px] border border-[#cfcdc6] bg-white px-2.5 font-mono text-[13px] text-[#121212] focus:border-[#d14a2b] focus:outline-none focus:ring-3 focus:ring-[#d14a2b]/20"
              />
            </label>
          ) : null}
        </div>

        <div className="flex items-center justify-end gap-2 border-t border-[#e4e3de] bg-[#f9f9f7] px-5 py-3">
          <Button variant="secondary" size="sm" onClick={onClose}>
            Cancel
          </Button>
          <Button
            variant={config.tier === 3 ? 'danger' : 'primary'}
            size="sm"
            disabled={!canConfirm}
            onClick={() => {
              config.onConfirm();
              onClose();
            }}
          >
            {config.confirmLabel}
          </Button>
        </div>
      </div>
    </div>
  );
}
