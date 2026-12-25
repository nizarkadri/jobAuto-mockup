import { useMemo, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Ban,
  Bot,
  Check,
  Download,
  ExternalLink,
  FileText,
  FilterX,
  Hand,
  KeyRound,
  Plus,
  RefreshCw,
  Search,
  X,
} from 'lucide-react';
import { Channel, JobDetailTab, JobRecord, JobStatus } from '../types';
import { Button, EmptyState, IconButton, SourceTag, StatusPill, Tooltip } from '../components/ui';

type SortKey = 'company' | 'matchPct' | 'tailoringScore' | 'date';

interface JobsViewProps {
  jobs: JobRecord[];
  initialStatusFilter: JobStatus | 'all';
  onChangeStatusFilter: (status: JobStatus | 'all') => void;
  readOnly: boolean;
  onOpenAddJob: () => void;
  onOpenJob: (jobId: string, tab?: JobDetailTab) => void;
  onPeekJob: (jobId: string, tab?: JobDetailTab) => void;
  onBulkAction: (ids: string[], action: 'retailor' | 'applied' | 'skip') => void;
  onExportCsv: (rows: JobRecord[]) => void;
}

export function JobsView({
  jobs,
  initialStatusFilter,
  onChangeStatusFilter,
  readOnly,
  onOpenAddJob,
  onOpenJob,
  onPeekJob,
  onBulkAction,
  onExportCsv,
}: JobsViewProps) {
  const [query, setQuery] = useState('');
  const [channelFilter, setChannelFilter] = useState<'Any' | Channel>('Any');
  const [sourceFilter, setSourceFilter] = useState<string>('All');
  const [locationFilter, setLocationFilter] = useState<string>('All');
  const [sortKey, setSortKey] = useState<SortKey>('date');
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('desc');
  const [selectedIds, setSelectedIds] = useState<string[]>([]);

  const locations = useMemo(
    () => ['All', ...Array.from(new Set(jobs.map((j) => j.location)))],
    [jobs]
  );

  const counts = useMemo(() => {
    const c: Record<JobStatus | 'all', number> = {
      all: jobs.length,
      submitted: 0,
      needs: 0,
      manual: 0,
      auto: 0,
      progress: 0,
      closed: 0,
    };
    jobs.forEach((j) => {
      c[j.status] += 1;
    });
    return c;
  }, [jobs]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = jobs.filter((j) => {
      if (initialStatusFilter !== 'all' && j.status !== initialStatusFilter) return false;
      if (channelFilter !== 'Any' && j.channel !== channelFilter) return false;
      if (sourceFilter !== 'All' && j.source !== sourceFilter) return false;
      if (locationFilter !== 'All' && j.location !== locationFilter) return false;
      if (q) {
        const hay = `${j.company} ${j.title} ${j.location} ${j.reason ?? ''}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
    return [...list].sort((a, b) => {
      const mul = sortDir === 'asc' ? 1 : -1;
      if (sortKey === 'company') return a.company.localeCompare(b.company) * mul;
      if (sortKey === 'matchPct') return (a.matchPct - b.matchPct) * mul;
      if (sortKey === 'tailoringScore')
        return ((a.tailoringScore ?? -1) - (b.tailoringScore ?? -1)) * mul;
      return a.date.localeCompare(b.date) * mul;
    });
  }, [jobs, initialStatusFilter, channelFilter, sourceFilter, locationFilter, query, sortKey, sortDir]);

  const toggleSort = (key: SortKey) => {
    if (sortKey === key) setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'));
    else {
      setSortKey(key);
      setSortDir(key === 'company' ? 'asc' : 'desc');
    }
  };

  const allVisibleSelected =
    filtered.length > 0 && filtered.every((j) => selectedIds.includes(j.id));

  const clearFilters = () => {
    setQuery('');
    setChannelFilter('Any');
    setSourceFilter('All');
    setLocationFilter('All');
    onChangeStatusFilter('all');
  };

  const statusChips: { key: JobStatus | 'all'; label: string; dot?: string }[] = [
    { key: 'all', label: 'All jobs' },
    { key: 'submitted', label: 'Submitted', dot: '#1f8a5b' },
    { key: 'needs', label: 'Needs you', dot: '#d14a2b' },
    { key: 'manual', label: 'Apply manually', dot: '#b7791f' },
    { key: 'auto', label: 'Auto-ready', dot: '#2f5bff' },
    { key: 'progress', label: 'In progress', dot: '#6b7280' },
    { key: 'closed', label: 'Closed', dot: '#8e8c84' },
  ];

  const sortArrow = (key: SortKey) => {
    if (sortKey !== key) return null;
    return sortDir === 'asc' ? (
      <ArrowUp className="ml-0.5 inline h-3 w-3" />
    ) : (
      <ArrowDown className="ml-0.5 inline h-3 w-3" />
    );
  };

  return (
    <div className="flex flex-col gap-4">
      <header className="flex items-center justify-between gap-3">
        <div className="flex items-baseline gap-2.5">
          <h1 className="m-0 text-[24px] font-bold leading-none tracking-[-0.025em] text-[#121212]">
            Jobs
          </h1>
          <span className="font-mono text-[12px] text-[#68665f] tabular-nums">
            {filtered.length}/{jobs.length}
          </span>
        </div>
        <div className="flex items-center gap-1.5">
          <IconButton
            icon={<Download className="h-3.5 w-3.5" />}
            label="Export CSV"
            onClick={() => onExportCsv(filtered)}
          />
          <IconButton
            icon={<Plus className="h-3.5 w-3.5" />}
            label="Add Job"
            shortcut="N"
            variant="primary"
            disabled={readOnly}
            onClick={onOpenAddJob}
          />
        </div>
      </header>

      {/* Single-row compact icon/dot filter toolbar */}
      <div className="flex flex-wrap items-center gap-2 rounded-[10px] border border-[#e4e3de] bg-white px-3.5 py-2.5 shadow-[0_1px_2px_rgba(17,17,17,0.04)]">
        <div className="relative min-w-[200px] flex-1">
          <Search className="pointer-events-none absolute left-2.5 top-[8px] h-3.5 w-3.5 text-[#68665f]" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Filter company, title, location…"
            className="h-[30px] w-full rounded-[6px] border border-[#cfcdc6] bg-white pl-8 pr-2.5 text-[12.5px] text-[#121212] placeholder:text-[#68665f] focus:border-[#2f5bff] focus:outline-none focus:ring-3 focus:ring-[#2f5bff]/20"
          />
        </div>

        {/* Dot + Count Status Chips with Tooltip */}
        <div className="inline-flex items-center gap-0.5 rounded-[6px] border border-[#e4e3de] bg-[#f9f9f7] p-0.5">
          {statusChips.map((t) => {
            const active = initialStatusFilter === t.key;
            return (
              <Tooltip key={t.key} label={`${t.label} (${counts[t.key]})`} side="top">
                <button
                  type="button"
                  aria-label={`${t.label} (${counts[t.key]})`}
                  onClick={() => onChangeStatusFilter(t.key)}
                  className={`inline-flex h-[26px] cursor-pointer items-center gap-1 rounded-[5px] px-2 text-[11.5px] font-semibold tabular-nums transition-colors ${
                    active ? 'bg-white text-[#121212] shadow-xs' : 'text-[#52514c] hover:text-[#121212]'
                  }`}
                >
                  {t.dot ? (
                    <span className="h-2 w-2 rounded-full" style={{ backgroundColor: t.dot }} />
                  ) : (
                    <span className="text-[11px] font-medium">All</span>
                  )}
                  {counts[t.key]}
                </button>
              </Tooltip>
            );
          })}
        </div>

        {/* Icon Channel Filter */}
        <div className="inline-flex items-center gap-0.5 rounded-[6px] border border-[#e4e3de] bg-[#f9f9f7] p-0.5">
          <Tooltip label="Any channel" side="top">
            <button
              type="button"
              onClick={() => setChannelFilter('Any')}
              className={`h-[26px] cursor-pointer rounded-[5px] px-2 text-[11.5px] font-medium ${
                channelFilter === 'Any' ? 'bg-white text-[#121212] shadow-xs' : 'text-[#52514c]'
              }`}
            >
              *
            </button>
          </Tooltip>
          <Tooltip label="Manual only" side="top">
            <button
              type="button"
              aria-label="Manual only"
              onClick={() => setChannelFilter('Manual')}
              className={`flex h-[26px] w-[28px] cursor-pointer items-center justify-center rounded-[5px] ${
                channelFilter === 'Manual' ? 'bg-white text-[#835310] shadow-xs' : 'text-[#52514c]'
              }`}
            >
              <Hand className="h-3.5 w-3.5" />
            </button>
          </Tooltip>
          <Tooltip label="Auto only" side="top">
            <button
              type="button"
              aria-label="Auto only"
              onClick={() => setChannelFilter('Auto')}
              className={`flex h-[26px] w-[28px] cursor-pointer items-center justify-center rounded-[5px] ${
                channelFilter === 'Auto' ? 'bg-white text-[#1e42c5] shadow-xs' : 'text-[#52514c]'
              }`}
            >
              <Bot className="h-3.5 w-3.5" />
            </button>
          </Tooltip>
        </div>

        <select
          aria-label="Source"
          value={sourceFilter}
          onChange={(e) => setSourceFilter(e.target.value)}
          className="h-[30px] rounded-[6px] border border-[#cfcdc6] bg-white px-2 text-[12px] text-[#121212]"
        >
          <option value="All">Source</option>
          <option value="LinkedIn">LinkedIn</option>
          <option value="ok-job-check">ok-job-check</option>
          <option value="Manual">Manual</option>
        </select>

        <select
          aria-label="Location"
          value={locationFilter}
          onChange={(e) => setLocationFilter(e.target.value)}
          className="h-[30px] max-w-[140px] rounded-[6px] border border-[#cfcdc6] bg-white px-2 text-[12px] text-[#121212]"
        >
          {locations.map((loc) => (
            <option key={loc} value={loc}>
              {loc === 'All' ? 'Location' : loc}
            </option>
          ))}
        </select>

        <IconButton
          icon={<FilterX className="h-3.5 w-3.5" />}
          label="Clear all filters"
          size="sm"
          variant="ghost"
          tooltipSide="top"
          onClick={clearFilters}
        />
      </div>

      {/* Data Table */}
      <div className="overflow-hidden rounded-[10px] border border-[#e4e3de] bg-white shadow-[0_1px_2px_rgba(17,17,17,0.04)]">
        {selectedIds.length > 0 ? (
          <div className="flex items-center justify-between gap-2 border-b border-[#d2dfff] bg-[#eef3ff] px-4 py-2 text-[12.5px] text-[#1c3a9e]">
            <strong>{selectedIds.length} selected</strong>
            <div className="flex items-center gap-1">
              <IconButton
                icon={<RefreshCw className="h-3.5 w-3.5" />}
                label="Retailor selected"
                size="xs"
                disabled={readOnly}
                tooltipSide="top"
                onClick={() => {
                  onBulkAction(selectedIds, 'retailor');
                  setSelectedIds([]);
                }}
              />
              <IconButton
                icon={<Check className="h-3.5 w-3.5" />}
                label="Mark selected applied"
                size="xs"
                disabled={readOnly}
                tooltipSide="top"
                onClick={() => {
                  onBulkAction(selectedIds, 'applied');
                  setSelectedIds([]);
                }}
              />
              <IconButton
                icon={<Ban className="h-3.5 w-3.5" />}
                label="Skip selected"
                size="xs"
                disabled={readOnly}
                tooltipSide="top"
                onClick={() => {
                  onBulkAction(selectedIds, 'skip');
                  setSelectedIds([]);
                }}
              />
              <IconButton
                icon={<X className="h-3.5 w-3.5" />}
                label="Clear selection"
                size="xs"
                variant="ghost"
                tooltipSide="top"
                onClick={() => setSelectedIds([])}
              />
            </div>
          </div>
        ) : null}

        {filtered.length === 0 ? (
          <div className="p-8">
            <EmptyState
              icon={<Search className="h-4 w-4" />}
              title="No matching jobs"
              description="Try adjusting your search or filter chips."
              action={
                <Button variant="secondary" size="sm" onClick={clearFilters}>
                  Clear filters
                </Button>
              }
            />
          </div>
        ) : (
          <div className="overflow-x-auto thin-scroll">
            <table className="w-full border-collapse text-[13px]">
              <thead>
                <tr className="border-b border-[#e4e3de] bg-[#f9f9f7] text-left text-[10.5px] font-semibold uppercase tracking-[0.04em] text-[#68665f]">
                  <th className="w-[38px] py-2.5 pl-4 pr-0">
                    <input
                      type="checkbox"
                      checked={allVisibleSelected}
                      onChange={() =>
                        setSelectedIds(allVisibleSelected ? [] : filtered.map((j) => j.id))
                      }
                      aria-label="Select all"
                      className="accent-[#2f5bff]"
                    />
                  </th>
                  <th className="min-w-[230px] px-4 py-2.5">
                    <button
                      type="button"
                      onClick={() => toggleSort('company')}
                      className="cursor-pointer border-0 bg-transparent p-0 font-semibold uppercase tracking-[0.04em] text-inherit"
                    >
                      Job {sortArrow('company')}
                    </button>
                  </th>
                  <th className="px-3 py-2.5 whitespace-nowrap">Source</th>
                  <th className="px-3 py-2.5 whitespace-nowrap">Location</th>
                  <th className="px-3 py-2.5 whitespace-nowrap">Status</th>
                  <th className="px-3 py-2.5 text-center whitespace-nowrap">Via</th>
                  <th className="px-3 py-2.5 text-right whitespace-nowrap">
                    <button
                      type="button"
                      onClick={() => toggleSort('matchPct')}
                      className="cursor-pointer border-0 bg-transparent p-0 font-semibold uppercase tracking-[0.04em] text-inherit"
                    >
                      Match {sortArrow('matchPct')}
                    </button>
                  </th>
                  <th className="px-3 py-2.5 text-right whitespace-nowrap">
                    <button
                      type="button"
                      onClick={() => toggleSort('tailoringScore')}
                      className="cursor-pointer border-0 bg-transparent p-0 font-semibold uppercase tracking-[0.04em] text-inherit"
                    >
                      Score {sortArrow('tailoringScore')}
                    </button>
                  </th>
                  <th className="px-3 py-2.5 text-right whitespace-nowrap">
                    <button
                      type="button"
                      onClick={() => toggleSort('date')}
                      className="cursor-pointer border-0 bg-transparent p-0 font-semibold uppercase tracking-[0.04em] text-inherit"
                    >
                      Date {sortArrow('date')}
                    </button>
                  </th>
                  <th className="px-4 py-2.5 text-right whitespace-nowrap" />
                </tr>
              </thead>
              <tbody>
                {filtered.map((job) => {
                  const selected = selectedIds.includes(job.id);
                  return (
                    <tr
                      key={job.id}
                      className={`border-b border-[#e4e3de] last:border-b-0 ${
                        selected ? 'bg-[#f4f7ff]' : 'hover:bg-[#f9f9f7]'
                      }`}
                    >
                      <td className="py-2 pl-4 pr-0">
                        <input
                          type="checkbox"
                          checked={selected}
                          onChange={() =>
                            setSelectedIds((prev) =>
                              prev.includes(job.id)
                                ? prev.filter((x) => x !== job.id)
                                : [...prev, job.id]
                            )
                          }
                          aria-label={`Select ${job.company}`}
                          className="accent-[#2f5bff]"
                        />
                      </td>
                      <td className="px-4 py-2.5">
                        <button
                          type="button"
                          onClick={() => onPeekJob(job.id, 'summary')}
                          className="cursor-pointer border-0 bg-transparent p-0 text-left"
                        >
                          <div className="font-semibold text-[#121212] hover:text-[#2f5bff]">
                            {job.company}
                          </div>
                          <div className="text-[12px] text-[#52514c]">{job.title}</div>
                        </button>
                      </td>
                      <td className="px-3 py-2.5">
                        <SourceTag source={job.source} />
                      </td>
                      <td className="px-3 py-2.5 whitespace-nowrap text-[#52514c]">{job.location}</td>
                      <td className="px-3 py-2.5">
                        <StatusPill status={job.status} />
                      </td>
                      <td className="px-3 py-2.5 text-center">
                        {job.channel ? (
                          <Tooltip label={job.channel} side="top">
                            <span className="inline-flex">
                              {job.channel === 'Auto' ? (
                                <Bot className="h-3.5 w-3.5 text-[#1e42c5]" />
                              ) : (
                                <Hand className="h-3.5 w-3.5 text-[#835310]" />
                              )}
                            </span>
                          </Tooltip>
                        ) : (
                          '—'
                        )}
                      </td>
                      <td className="px-3 py-2.5 text-right tabular-nums text-[#52514c]">
                        {job.matchPct}%
                      </td>
                      <td
                        className={`px-3 py-2.5 text-right font-semibold tabular-nums ${
                          job.tailoringScore === null
                            ? 'text-[#68665f]'
                            : job.tailoringScore >= 90
                              ? 'text-[#1f8a5b]'
                              : 'text-[#b7791f]'
                        }`}
                      >
                        {job.tailoringScore ?? '—'}
                      </td>
                      <td className="px-3 py-2.5 text-right tabular-nums whitespace-nowrap text-[#52514c]">
                        {job.dateLabel}
                      </td>
                      <td className="px-4 py-2.5 text-right">
                        <div className="inline-flex items-center gap-0.5">
                          {job.needsKind === 'code' ? (
                            <IconButton
                              icon={<KeyRound className="h-3.5 w-3.5" />}
                              label="Enter OTP code"
                              size="xs"
                              variant="primary"
                              tooltipSide="top"
                              onClick={() => onPeekJob(job.id, 'summary')}
                            />
                          ) : (
                            <IconButton
                              icon={<FileText className="h-3.5 w-3.5" />}
                              label="Quick-peek PDF"
                              size="xs"
                              variant="ghost"
                              tooltipSide="top"
                              onClick={() => onPeekJob(job.id, 'pdf')}
                            />
                          )}
                          <IconButton
                            icon={<ExternalLink className="h-3.5 w-3.5" />}
                            label="Open full view"
                            size="xs"
                            variant="ghost"
                            tooltipSide="top"
                            onClick={() => onOpenJob(job.id, 'summary')}
                          />
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
