import React, { useMemo, useState } from 'react';
import {
  ChevronDown,
  ChevronRight,
  Database,
  Download,
  EyeOff,
  Flame,
  Pencil,
  RefreshCw,
  Scissors,
  Search,
  Trash2,
} from 'lucide-react';
import { MemoryKind, MemoryRecord, MemoryStatus } from '../types';
import { Button, IconButton, MemoryStatusPill, StatusPill, Tooltip } from '../components/ui';

interface MemoryViewProps {
  memories: MemoryRecord[];
  readOnly: boolean;
  onUpdateMemory: (id: string, summary: string) => void;
  onForgetMemory: (id: string) => void;
  onPrune: () => void;
  onWipeAll: () => void;
  onToast: (title: string, subtitle?: string, tone?: 'success' | 'warning' | 'error' | 'info') => void;
}

export function MemoryView({
  memories,
  readOnly,
  onUpdateMemory,
  onForgetMemory,
  onPrune,
  onWipeAll,
  onToast,
}: MemoryViewProps) {
  const [hybridQuery, setHybridQuery] = useState('python distributed systems');
  const [tableFilter, setTableFilter] = useState('');
  const [kindFilter, setKindFilter] = useState<'all' | MemoryKind>('all');
  const [statusFilter, setStatusFilter] = useState<'all' | MemoryStatus>('all');
  const [expandedId, setExpandedId] = useState<string | null>('mem_940c');
  const [editing, setEditing] = useState<MemoryRecord | null>(null);
  const [editDraft, setEditDraft] = useState('');

  const activeCount = memories.filter((m) => m.status === 'Active').length;
  const staleCount = memories.filter((m) => m.status === 'Stale').length;
  const forgottenCount = memories.filter((m) => m.status === 'Forgotten').length;

  const hybridResults = useMemo(() => {
    const terms = hybridQuery
      .toLowerCase()
      .split(/\s+/)
      .filter((t) => t.length > 0);
    return memories
      .filter((m) => m.status !== 'Forgotten')
      .map((m) => {
        const hay = `${m.summary} ${m.kind} ${m.source}`.toLowerCase();
        const matches = terms.filter((t) => hay.includes(t)).length;
        const score = terms.length
          ? Math.min(0.98, Number(((m.baseScore ?? 0.5) * 0.65 + (matches / terms.length) * 0.35).toFixed(2)))
          : m.baseScore ?? 0.5;
        return { record: m, score, matched: matches > 0 };
      })
      .sort((a, b) => b.score - a.score)
      .slice(0, 2);
  }, [memories, hybridQuery]);

  const filtered = useMemo(() => {
    const q = tableFilter.trim().toLowerCase();
    return memories.filter((m) => {
      if (kindFilter !== 'all' && m.kind !== kindFilter) return false;
      if (statusFilter !== 'all' && m.status !== statusFilter) return false;
      if (q && !`${m.id} ${m.summary} ${m.kind}`.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [memories, tableFilter, kindFilter, statusFilter]);

  const handleExportJson = () => {
    const blob = new Blob([JSON.stringify(memories, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'jobs_memory_export.json';
    a.click();
    URL.revokeObjectURL(url);
    onToast('Exported memory JSON', `${memories.length} records saved`, 'success');
  };

  return (
    <div className="flex flex-col gap-4">
      <header className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <h1 className="m-0 text-[24px] font-bold leading-none tracking-[-0.02em] text-[#121212]">
            Memory
          </h1>
          <Tooltip label="Local SQLite WAL + FTS5 + 384d vector memory" side="bottom">
            <span className="font-mono text-[11.5px] text-[#68665f]">sqlite-vec</span>
          </Tooltip>
        </div>
        <div className="flex items-center gap-1.5">
          <IconButton
            size="sm"
            label="Warm up embedder (384d)"
            tooltipSide="bottom"
            onClick={() => onToast('Embedder warmed up', '384d model ready in 180ms', 'success')}
            icon={<Flame className="h-3.5 w-3.5" />}
          />
          <IconButton
            size="sm"
            label="Backfill missing embeddings"
            tooltipSide="bottom"
            disabled={readOnly}
            onClick={() => onToast('Backfill complete', 'Indexed 0 missing entries', 'info')}
            icon={<Database className="h-3.5 w-3.5" />}
          />
          <IconButton
            size="sm"
            label="Prune stale records"
            tooltipSide="bottom"
            disabled={readOnly}
            onClick={onPrune}
            icon={<Scissors className="h-3.5 w-3.5" />}
          />
          <IconButton
            size="sm"
            label="Reindex FTS5 & vectors"
            tooltipSide="bottom"
            disabled={readOnly}
            onClick={() => onToast('FTS5 & vector index rebuilt', `${memories.length} rows`, 'success')}
            icon={<RefreshCw className="h-3.5 w-3.5" />}
          />
          <IconButton
            size="sm"
            label="Export memory JSON"
            tooltipSide="bottom"
            onClick={handleExportJson}
            icon={<Download className="h-3.5 w-3.5" />}
          />
          <IconButton
            variant="danger-outline"
            size="sm"
            label="Wipe all memory"
            tooltipSide="bottom"
            disabled={readOnly}
            onClick={onWipeAll}
            icon={<Trash2 className="h-3.5 w-3.5" />}
          />
        </div>
      </header>

      {/* Compact Health Strip */}
      <div className="flex flex-wrap items-center justify-between gap-2.5 rounded-[10px] border border-[#e4e3de] bg-white px-4 py-2.5 shadow-[0_1px_2px_rgba(17,17,17,0.04)]">
        <div className="flex flex-wrap items-center gap-2">
          <StatusPill status="submitted" labelOverride="Ready · 384d" />
          <span className="inline-flex h-[22px] items-center rounded-[5px] border border-[#e4e3de] bg-[#f9f9f7] px-2 text-[11.5px] text-[#52514c] tabular-nums">
            <strong className="mr-1 text-[#121212]">{activeCount}</strong> active ·{' '}
            <strong className="mx-1 text-[#121212]">{staleCount}</strong> stale ·{' '}
            <strong className="mx-1 text-[#121212]">{forgottenCount}</strong> forgotten
          </span>
        </div>
        <span className="font-mono text-[11px] text-[#68665f]">FTS5 + cosine hybrid</span>
      </div>

      {/* Hybrid Search Tester */}
      <div className="flex flex-col gap-3 rounded-[10px] border border-[#e4e3de] bg-white p-5 shadow-[0_1px_2px_rgba(17,17,17,0.04)]">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="m-0 text-[14px] font-semibold text-[#121212]">Hybrid Search Tester</h3>
          <span className="text-[11.5px] text-[#68665f]">
            Safe FTS5 escaping (supports special tokens like <span className="font-mono">C++</span>,{' '}
            <span className="font-mono">gRPC</span>)
          </span>
        </div>
        <div className="flex gap-2">
          <input
            value={hybridQuery}
            onChange={(e) => setHybridQuery(e.target.value)}
            placeholder="Try: C++, work auth, greenhouse, python distributed systems"
            className="h-[34px] flex-1 rounded-[6px] border border-[#cfcdc6] bg-white px-3 text-[13px] text-[#121212] focus:border-[#2f5bff] focus:outline-none focus:ring-3 focus:ring-[#2f5bff]/20"
          />
          <IconButton
            variant="primary"
            size="lg"
            label="Run hybrid search"
            tooltipSide="top"
            onClick={() => onToast('Hybrid search updated', `Top ${hybridResults.length} results shown`, 'info')}
            icon={<Search className="h-4 w-4" />}
          />
        </div>
        <div className="flex flex-col gap-2">
          {hybridResults.map(({ record, score }) => (
            <div
              key={record.id}
              className="flex flex-wrap items-center justify-between gap-3 rounded-[8px] border border-[#e4e3de] bg-[#f9f9f7] px-3.5 py-2.5"
            >
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-1.5">
                  <strong className="tabular-nums text-[#2f5bff]">{score.toFixed(2)}</strong>
                  <span className="rounded-[4px] border border-[#e4e3de] bg-white px-1.5 py-0.5 text-[11px] text-[#52514c]">
                    vector
                  </span>
                  <span className="rounded-[4px] border border-[#e4e3de] bg-white px-1.5 py-0.5 text-[11px] text-[#52514c]">
                    FTS5
                  </span>
                  <span className="rounded-[4px] border border-[#e4e3de] bg-white px-1.5 py-0.5 text-[11px] text-[#52514c]">
                    {record.kind}
                  </span>
                </div>
                <div className="mt-1 text-[12.5px] text-[#52514c]">{record.summary}</div>
              </div>
              <span className="font-mono text-[11px] text-[#68665f]">{record.id}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Filterable Memory Table with expandable provenance */}
      <section className="overflow-hidden rounded-[10px] border border-[#e4e3de] bg-white shadow-[0_1px_2px_rgba(17,17,17,0.04)]">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#e4e3de] px-5 py-3.5">
          <div className="flex flex-wrap items-center gap-2">
            <input
              value={tableFilter}
              onChange={(e) => setTableFilter(e.target.value)}
              placeholder="Filter memory text or ID…"
              className="h-[29px] w-[240px] rounded-[6px] border border-[#cfcdc6] bg-white px-2.5 text-[12.5px]"
            />
            <select
              aria-label="Filter by kind"
              value={kindFilter}
              onChange={(e) => setKindFilter(e.target.value as 'all' | MemoryKind)}
              className="h-[29px] rounded-[6px] border border-[#cfcdc6] bg-white px-2 text-[12.5px]"
            >
              <option value="all">All kinds</option>
              <option value="Form answers">Form answers</option>
              <option value="Tailoring patterns">Tailoring patterns</option>
              <option value="Reviewer gaps">Reviewer gaps</option>
              <option value="Fact pitfalls">Fact pitfalls</option>
              <option value="ATS quirks">ATS quirks</option>
              <option value="Qualify precedents">Qualify precedents</option>
            </select>
            <select
              aria-label="Filter by status"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as 'all' | MemoryStatus)}
              className="h-[29px] rounded-[6px] border border-[#cfcdc6] bg-white px-2 text-[12.5px]"
            >
              <option value="all">All statuses</option>
              <option value="Active">Active</option>
              <option value="Stale">Stale</option>
              <option value="Superseded">Superseded</option>
              <option value="Forgotten">Forgotten</option>
            </select>
          </div>
          <span className="text-[12px] text-[#68665f] tabular-nums">{filtered.length} records</span>
        </div>

        <div className="overflow-x-auto thin-scroll">
          <table className="w-full border-collapse text-[13px]">
            <thead>
              <tr className="border-b border-[#e4e3de] bg-[#f9f9f7] text-left text-[11px] font-semibold uppercase tracking-[0.04em] text-[#68665f]">
                <th className="w-[30px] pl-4 pr-0 py-2.5" />
                <th className="px-4 py-2.5">ID</th>
                <th className="px-4 py-2.5">Kind</th>
                <th className="px-4 py-2.5">Summary</th>
                <th className="px-4 py-2.5">Status</th>
                <th className="px-4 py-2.5 text-right">Recalls</th>
                <th className="px-4 py-2.5 text-right whitespace-nowrap">Updated</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((mem) => {
                const expanded = expandedId === mem.id;
                return (
                  <React.Fragment key={mem.id}>
                    <tr
                      onClick={() => setExpandedId(expanded ? null : mem.id)}
                      className={`cursor-pointer border-b border-[#e4e3de] ${
                        expanded ? 'bg-[#f9f9f7]' : 'hover:bg-[#f9f9f7]'
                      }`}
                    >
                      <td className="py-2.5 pl-4 pr-0 text-[#68665f]">
                        {expanded ? (
                          <ChevronDown className="h-3.5 w-3.5" />
                        ) : (
                          <ChevronRight className="h-3.5 w-3.5" />
                        )}
                      </td>
                      <td className="px-4 py-2.5 font-mono text-[12px] text-[#121212]">{mem.id}</td>
                      <td className="px-4 py-2.5">
                        <span className="inline-flex h-[21px] items-center whitespace-nowrap rounded-[5px] border border-[#e4e3de] bg-[#f9f9f7] px-2 text-[11.5px] text-[#52514c]">
                          {mem.kind}
                        </span>
                      </td>
                      <td className="px-4 py-2.5 font-medium text-[#121212]">{mem.summary}</td>
                      <td className="px-4 py-2.5">
                        <MemoryStatusPill status={mem.status} />
                      </td>
                      <td className="px-4 py-2.5 text-right tabular-nums text-[#121212]">
                        {mem.recalls}
                      </td>
                      <td className="px-4 py-2.5 text-right tabular-nums whitespace-nowrap text-[#52514c]">
                        {mem.updated}
                      </td>
                    </tr>
                    {expanded ? (
                      <tr className="border-b border-[#cfcdc6] bg-[#fbfbfa]">
                        <td colSpan={7} className="px-5 py-3.5">
                          <div className="grid grid-cols-1 items-start gap-4 md:grid-cols-2">
                            <div className="flex flex-col gap-2">
                              <div className="flex flex-wrap items-center justify-between gap-2">
                                <strong className="text-[12px] text-[#121212]">
                                  Provenance &amp; Recall History
                                </strong>
                                <span className="font-mono text-[11px] text-[#68665f]">
                                  source: {mem.source} · hash {mem.hash}
                                </span>
                              </div>
                              <p className="m-0 text-[12px] leading-relaxed text-[#52514c]">
                                {mem.provenanceNote}
                              </p>
                              <div className="mt-1 flex items-center gap-1.5">
                                <IconButton
                                  size="xs"
                                  label="Edit memory"
                                  tooltipSide="top"
                                  disabled={readOnly}
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    setEditing(mem);
                                    setEditDraft(mem.summary);
                                  }}
                                  icon={<Pencil className="h-3.5 w-3.5" />}
                                />
                                <IconButton
                                  variant="danger-outline"
                                  size="xs"
                                  label="Forget memory"
                                  tooltipSide="top"
                                  disabled={readOnly || mem.status === 'Forgotten'}
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    onForgetMemory(mem.id);
                                  }}
                                  icon={<EyeOff className="h-3.5 w-3.5" />}
                                />
                              </div>
                            </div>
                            <pre className="m-0 overflow-x-auto rounded-[6px] border border-[#e4e3de] bg-[#f4f4f1] px-3 py-2.5 font-mono text-[11.5px] leading-relaxed text-[#121212]">
                              {JSON.stringify(mem.payload, null, 2)}
                            </pre>
                          </div>
                        </td>
                      </tr>
                    ) : null}
                  </React.Fragment>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      {/* Edit memory modal */}
      {editing ? (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
          <div className="animate-fade-in fixed inset-0 bg-black/35" onClick={() => setEditing(null)} />
          <div className="animate-scale-in relative z-10 w-full max-w-[460px] overflow-hidden rounded-[14px] border border-[#cfcdc6] bg-white shadow-xl">
            <div className="border-b border-[#e4e3de] px-5 py-3.5">
              <h3 className="m-0 text-[15px] font-semibold text-[#121212]">
                Edit Memory <span className="font-mono font-normal text-[#68665f]">{editing.id}</span>
              </h3>
            </div>
            <div className="px-5 py-4">
              <textarea
                rows={3}
                value={editDraft}
                onChange={(e) => setEditDraft(e.target.value)}
                className="w-full rounded-[6px] border border-[#cfcdc6] bg-white p-2.5 text-[13px] text-[#121212]"
              />
            </div>
            <div className="flex justify-end gap-2 border-t border-[#e4e3de] bg-[#f9f9f7] px-5 py-3">
              <Button variant="secondary" size="sm" onClick={() => setEditing(null)}>
                Cancel
              </Button>
              <Button
                variant="primary"
                size="sm"
                onClick={() => {
                  onUpdateMemory(editing.id, editDraft.trim());
                  setEditing(null);
                }}
              >
                Save Memory
              </Button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
