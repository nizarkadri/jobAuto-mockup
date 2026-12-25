import { useState } from 'react';
import { X } from 'lucide-react';
import { JobSource } from '../types';
import { Button, ToggleSwitch } from './ui';

export function AddJobModal({
  open,
  onClose,
  onAdd,
  prefill,
}: {
  open: boolean;
  onClose: () => void;
  onAdd: (payload: {
    company: string;
    title: string;
    location: string;
    sourceUrl: string;
    source: JobSource;
    jdText: string;
    runPipeline: boolean;
  }) => void;
  prefill?: { company?: string; title?: string; url?: string };
}) {
  const [mode, setMode] = useState<'url' | 'jd'>('url');
  const [url, setUrl] = useState(prefill?.url || 'https://jobs.ashbyhq.com/linear/sync-engineer');
  const [company, setCompany] = useState(prefill?.company || 'Figma');
  const [title, setTitle] = useState(prefill?.title || 'Senior Infrastructure Engineer');
  const [location, setLocation] = useState('Remote, Americas');
  const [sourceLabel, setSourceLabel] = useState('Manual');
  const [jdText, setJdText] = useState('');
  const [runPipeline, setRunPipeline] = useState(true);
  const [fetched, setFetched] = useState(false);

  if (!open) return null;

  const handleFetch = () => {
    setFetched(true);
    try {
      const host = new URL(url).hostname.replace('www.', '').split('.')[0];
      if (host && host !== 'jobs') {
        setCompany(host.charAt(0).toUpperCase() + host.slice(1));
      }
    } catch {
      // keep user-entered company
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!company.trim() || !title.trim()) return;
    onAdd({
      company: company.trim(),
      title: title.trim(),
      location: location.trim() || 'Remote',
      sourceUrl: url.trim(),
      source: sourceLabel === 'LinkedIn' ? 'LinkedIn' : sourceLabel === 'ok-job-check' ? 'ok-job-check' : 'Manual',
      jdText: jdText.trim(),
      runPipeline,
    });
    setFetched(false);
    setJdText('');
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div
        className="animate-fade-in fixed inset-0 bg-black/35 backdrop-blur-[1px]"
        onClick={onClose}
        aria-hidden="true"
      />
      <form
        onSubmit={handleSubmit}
        role="dialog"
        aria-label="Add Job"
        className="animate-scale-in relative z-10 w-full max-w-[560px] overflow-hidden rounded-[14px] border border-[#cfcdc6] bg-white shadow-[0_20px_50px_rgba(17,17,17,0.16)]"
      >
        <div className="flex items-center justify-between border-b border-[#e4e3de] px-5 py-4">
          <h3 className="m-0 text-[16px] font-semibold tracking-[-0.01em] text-[#121212]">Add Job</h3>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={onClose}
            aria-label="Close modal"
            className="w-[28px] px-0"
          >
            <X className="h-4 w-4" />
          </Button>
        </div>

        <div className="flex flex-col gap-3.5 px-5 py-4">
          <div className="inline-flex w-fit items-center gap-1 rounded-[6px] border border-[#e4e3de] bg-[#f9f9f7] p-0.5">
            <button
              type="button"
              onClick={() => setMode('url')}
              className={`h-[27px] cursor-pointer rounded-[5px] px-3 text-[12px] font-medium transition-colors ${
                mode === 'url' ? 'bg-white text-[#121212] shadow-xs' : 'text-[#52514c] hover:text-[#121212]'
              }`}
            >
              From URL
            </button>
            <button
              type="button"
              onClick={() => setMode('jd')}
              className={`h-[27px] cursor-pointer rounded-[5px] px-3 text-[12px] font-medium transition-colors ${
                mode === 'jd' ? 'bg-white text-[#121212] shadow-xs' : 'text-[#52514c] hover:text-[#121212]'
              }`}
            >
              Paste JD Text
            </button>
          </div>

          {mode === 'url' ? (
            <label className="flex flex-col gap-1.5 text-[12px] font-medium text-[#52514c]">
              Posting URL
              <div className="flex gap-2">
                <input
                  value={url}
                  onChange={(e) => {
                    setUrl(e.target.value);
                    setFetched(false);
                  }}
                  className="h-[33px] flex-1 rounded-[6px] border border-[#cfcdc6] bg-white px-2.5 text-[13px] font-normal text-[#121212] focus:border-[#2f5bff] focus:outline-none focus:ring-3 focus:ring-[#2f5bff]/20"
                />
                <Button type="button" variant="secondary" onClick={handleFetch}>
                  {fetched ? 'Fetched ✓' : 'Fetch JD'}
                </Button>
              </div>
            </label>
          ) : (
            <label className="flex flex-col gap-1.5 text-[12px] font-medium text-[#52514c]">
              Raw Job Description
              <textarea
                rows={4}
                value={jdText}
                onChange={(e) => setJdText(e.target.value)}
                placeholder="Paste the full job description text here…"
                className="rounded-[6px] border border-[#cfcdc6] bg-white px-3 py-2 text-[13px] font-normal text-[#121212] focus:border-[#2f5bff] focus:outline-none focus:ring-3 focus:ring-[#2f5bff]/20"
              />
            </label>
          )}

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <label className="flex flex-col gap-1.5 text-[12px] font-medium text-[#52514c]">
              Company
              <input
                required
                value={company}
                onChange={(e) => setCompany(e.target.value)}
                className="h-[33px] rounded-[6px] border border-[#cfcdc6] bg-white px-2.5 text-[13px] font-normal text-[#121212] focus:border-[#2f5bff] focus:outline-none focus:ring-3 focus:ring-[#2f5bff]/20"
              />
            </label>
            <label className="flex flex-col gap-1.5 text-[12px] font-medium text-[#52514c]">
              Title
              <input
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="h-[33px] rounded-[6px] border border-[#cfcdc6] bg-white px-2.5 text-[13px] font-normal text-[#121212] focus:border-[#2f5bff] focus:outline-none focus:ring-3 focus:ring-[#2f5bff]/20"
              />
            </label>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <label className="flex flex-col gap-1.5 text-[12px] font-medium text-[#52514c]">
              Location
              <input
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                className="h-[33px] rounded-[6px] border border-[#cfcdc6] bg-white px-2.5 text-[13px] font-normal text-[#121212] focus:border-[#2f5bff] focus:outline-none focus:ring-3 focus:ring-[#2f5bff]/20"
              />
            </label>
            <label className="flex flex-col gap-1.5 text-[12px] font-medium text-[#52514c]">
              Source Label
              <select
                value={sourceLabel}
                onChange={(e) => setSourceLabel(e.target.value)}
                className="h-[33px] rounded-[6px] border border-[#cfcdc6] bg-white px-2.5 text-[13px] font-normal text-[#121212]"
              >
                <option value="Manual">Manual</option>
                <option value="LinkedIn">LinkedIn</option>
                <option value="ok-job-check">ok-job-check</option>
              </select>
            </label>
          </div>

          <div className="flex items-center justify-between gap-3 rounded-[8px] border border-[#e4e3de] bg-[#f9f9f7] px-3 py-2.5">
            <span className="text-[12.5px] font-medium text-[#121212]">
              Run pipeline automatically after adding{' '}
              <span className="font-normal text-[#68665f]">(qualify → tailor → render)</span>
            </span>
            <ToggleSwitch checked={runPipeline} onChange={setRunPipeline} label="Run pipeline automatically" />
          </div>
        </div>

        <div className="flex items-center justify-end gap-2 border-t border-[#e4e3de] bg-[#f9f9f7] px-5 py-3">
          <Button type="button" variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" variant="primary">
            Add Job
          </Button>
        </div>
      </form>
    </div>
  );
}
