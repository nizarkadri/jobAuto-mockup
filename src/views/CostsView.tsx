import { useMemo, useState } from 'react';
import { FileJson, FileSpreadsheet } from 'lucide-react';
import { AuditEntry } from '../types';
import { DAILY_SPEND_14D } from '../data/seed';
import { IconButton, Tooltip } from '../components/ui';

type TimeRange = '7d' | '30d' | 'all';

export function CostsView({
  audit,
  onToast,
}: {
  audit: AuditEntry[];
  onToast: (title: string, subtitle?: string, tone?: 'success' | 'warning' | 'error' | 'info') => void;
}) {
  const [range, setRange] = useState<TimeRange>('30d');
  const [auditQuery, setAuditQuery] = useState('');
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

  const scale = range === '7d' ? 0.34 : range === 'all' ? 2.15 : 1;

  const filteredAudit = useMemo(() => {
    const q = auditQuery.trim().toLowerCase();
    if (!q) return audit;
    return audit.filter((a) =>
      `${a.job} ${a.transition} ${a.actor} ${a.reason}`.toLowerCase().includes(q)
    );
  }, [audit, auditQuery]);

  const stageRows = [
    { name: 'qualify', pct: 14, cost: 1.12 * scale, latency: '4.1s', color: '#6b7280' },
    { name: 'tailor', pct: 88, cost: 6.94 * scale, latency: '21.8s', color: '#2f5bff' },
    { name: 'review', pct: 52, cost: 4.1 * scale, latency: '11.2s', color: '#2f5bff' },
    { name: 'render', pct: 6, cost: 0, latency: '2.3s', color: '#1f8a5b' },
    { name: 'form_answers', pct: 24, cost: 1.84 * scale, latency: '6.4s', color: '#b7791f' },
    { name: 'apply', pct: 11, cost: 0.82 * scale, latency: '18.9s', color: '#2f5bff' },
  ];

  const models = [
    { id: 'claude-sonnet-4-6', calls: Math.round(392 * scale), tokens: '1.8M / 412k', spend: 8.64 * scale, err: '0.3%' },
    { id: 'gpt-4.1', calls: Math.round(218 * scale), tokens: '940k / 188k', spend: 4.22 * scale, err: '0.9%' },
    { id: 'gemini-2.5-flash', calls: Math.round(674 * scale), tokens: '2.4M / 210k', spend: 1.96 * scale, err: '0.4%' },
  ];

  const maxSpend = Math.max(...DAILY_SPEND_14D.map((d) => d.spend));

  const exportFile = (format: 'json' | 'csv') => {
    const content =
      format === 'json'
        ? JSON.stringify({ range, audit, dailySpend: DAILY_SPEND_14D }, null, 2)
        : [
            'timestamp,job,transition,actor,reason',
            ...audit.map(
              (a) =>
                `"${a.timestamp}","${a.job}","${a.transition}","${a.actor}","${a.reason.replace(/"/g, '""')}"`
            ),
          ].join('\n');
    const blob = new Blob([content], {
      type: format === 'json' ? 'application/json' : 'text/csv;charset=utf-8',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `jobs_activity_${range}.${format}`;
    a.click();
    URL.revokeObjectURL(url);
    onToast(`Exported ${format.toUpperCase()}`, `${range} activity & spend`, 'success');
  };

  return (
    <div className="flex flex-col gap-4">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <h1 className="m-0 text-[24px] font-bold leading-none tracking-[-0.02em] text-[#121212]">
            Costs
          </h1>
          <Tooltip label="LLM spend, latency & immutable audit feed" side="bottom">
            <span className="font-mono text-[11.5px] text-[#68665f] tabular-nums">
              ${(14.82 * scale).toFixed(2)}
            </span>
          </Tooltip>
        </div>
        <div className="flex items-center gap-1.5">
          <div className="inline-flex items-center gap-0.5 rounded-[7px] border border-[#e4e3de] bg-[#f9f9f7] p-0.5">
            {(
              [
                ['7d', '7d'],
                ['30d', '30d'],
                ['all', 'All'],
              ] as const
            ).map(([k, label]) => (
              <button
                key={k}
                type="button"
                onClick={() => setRange(k)}
                className={`h-[25px] cursor-pointer rounded-[5px] px-2.5 text-[12px] font-medium transition-colors ${
                  range === k
                    ? 'bg-white text-[#121212] shadow-xs'
                    : 'text-[#52514c] hover:text-[#121212]'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
          <IconButton
            size="sm"
            label="Export JSON"
            tooltipSide="bottom"
            onClick={() => exportFile('json')}
            icon={<FileJson className="h-3.5 w-3.5" />}
          />
          <IconButton
            size="sm"
            label="Export CSV"
            tooltipSide="bottom"
            onClick={() => exportFile('csv')}
            icon={<FileSpreadsheet className="h-3.5 w-3.5" />}
          />
        </div>
      </header>

      {/* KPIs + interactive 14-day spend chart */}
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-[1.35fr_1fr]">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div className="flex min-h-[96px] flex-col justify-between rounded-[10px] border border-[#e4e3de] bg-white px-[18px] py-4 shadow-[0_1px_2px_rgba(17,17,17,0.04)]">
            <span className="text-[12px] font-medium text-[#52514c]">Total Spend</span>
            <span className="text-[28px] font-bold leading-none tabular-nums text-[#121212]">
              ${(14.82 * scale).toFixed(2)}
            </span>
            <span className="text-[12px] text-[#68665f]">
              {range === '7d' ? '7-day window' : range === 'all' ? 'All-time cumulative' : '30-day window · -18% vs prior'}
            </span>
          </div>
          <div className="flex min-h-[96px] flex-col justify-between rounded-[10px] border border-[#e4e3de] bg-white px-[18px] py-4 shadow-[0_1px_2px_rgba(17,17,17,0.04)]">
            <span className="text-[12px] font-medium text-[#52514c]">LLM Calls</span>
            <span className="text-[28px] font-bold leading-none tabular-nums text-[#121212]">
              {Math.round(1284 * scale).toLocaleString()}
            </span>
            <span className="text-[12px] text-[#68665f]">99.4% success rate</span>
          </div>
          <div className="flex min-h-[96px] flex-col justify-between rounded-[10px] border border-[#e4e3de] bg-white px-[18px] py-4 shadow-[0_1px_2px_rgba(17,17,17,0.04)]">
            <span className="text-[12px] font-medium text-[#52514c]">Avg Cost / Tailored Job</span>
            <span className="text-[28px] font-bold leading-none tabular-nums text-[#121212]">
              ${range === '7d' ? '0.32' : range === 'all' ? '0.37' : '0.35'}
            </span>
            <span className="text-[12px] text-[#68665f]">{Math.round(42 * scale)} processed jobs</span>
          </div>
          <div className="flex min-h-[96px] flex-col justify-between rounded-[10px] border border-[#e4e3de] bg-white px-[18px] py-4 shadow-[0_1px_2px_rgba(17,17,17,0.04)]">
            <span className="text-[12px] font-medium text-[#52514c]">Avg Tailoring Latency</span>
            <span className="text-[28px] font-bold leading-none tabular-nums text-[#121212]">
              41.2s
            </span>
            <span className="text-[12px] text-[#68665f]">Includes PDF QA compile</span>
          </div>
        </div>

        <div className="flex flex-col justify-between gap-2 rounded-[10px] border border-[#e4e3de] bg-white p-5 shadow-[0_1px_2px_rgba(17,17,17,0.04)]">
          <div className="flex items-center justify-between gap-2">
            <h3 className="m-0 text-[14px] font-semibold text-[#121212]">
              Daily Spend (Last 14 Days)
            </h3>
            <span className="font-mono text-[11px] text-[#68665f]">
              {hoveredIdx !== null
                ? `${DAILY_SPEND_14D[hoveredIdx].date}: $${DAILY_SPEND_14D[hoveredIdx].spend.toFixed(2)} (${DAILY_SPEND_14D[hoveredIdx].calls} calls)`
                : 'peak $1.84 on Dec 22'}
            </span>
          </div>
          <div>
            <div className="grid h-[112px] grid-cols-14 items-end gap-1.5 border-b border-[#e4e3de] px-1 pt-2">
              {DAILY_SPEND_14D.map((d, i) => {
                const heightPct = Math.max(12, Math.round((d.spend / maxSpend) * 100));
                const isPeak = d.spend === maxSpend;
                const isHovered = hoveredIdx === i;
                return (
                  <button
                    key={d.date}
                    type="button"
                    aria-label={`${d.date}: $${d.spend.toFixed(2)}`}
                    onMouseEnter={() => setHoveredIdx(i)}
                    onMouseLeave={() => setHoveredIdx(null)}
                    onFocus={() => setHoveredIdx(i)}
                    onBlur={() => setHoveredIdx(null)}
                    className="flex h-full cursor-pointer items-end justify-center border-0 bg-transparent p-0"
                  >
                    <span
                      className={`block w-full max-w-[24px] rounded-t-[4px] transition-colors ${
                        isPeak || isHovered ? 'bg-[#2f5bff]' : 'bg-[#cfd9ff]'
                      }`}
                      style={{ height: `${heightPct}%` }}
                    />
                  </button>
                );
              })}
            </div>
            <div className="mt-1.5 flex justify-between font-mono text-[10.5px] text-[#68665f]">
              <span>Dec 11</span>
              <span>Dec 17</span>
              <span>Dec 24</span>
            </div>
          </div>
        </div>
      </div>

      {/* 2-Col Analytics */}
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
        <div className="flex flex-col gap-3 rounded-[10px] border border-[#e4e3de] bg-white p-5 shadow-[0_1px_2px_rgba(17,17,17,0.04)]">
          <h3 className="m-0 text-[14px] font-semibold text-[#121212]">Cost &amp; Latency by Stage</h3>
          <div className="mt-1 flex flex-col gap-3">
            {stageRows.map((s) => (
              <div
                key={s.name}
                className="grid grid-cols-[110px_1fr_108px] items-center gap-3 text-[12.5px]"
              >
                <span className="font-mono text-[12px] text-[#121212]">{s.name}</span>
                <div className="h-[7px] overflow-hidden rounded-full bg-[#ecebe6]">
                  <div
                    className="h-full rounded-full"
                    style={{ width: `${s.pct}%`, backgroundColor: s.color }}
                  />
                </div>
                <span className="text-right tabular-nums text-[#52514c]">
                  ${s.cost.toFixed(2)} · {s.latency}
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="overflow-hidden rounded-[10px] border border-[#e4e3de] bg-white shadow-[0_1px_2px_rgba(17,17,17,0.04)]">
          <div className="border-b border-[#e4e3de] px-5 py-3.5">
            <h3 className="m-0 text-[14px] font-semibold text-[#121212]">Usage by Model</h3>
          </div>
          <div className="overflow-x-auto thin-scroll">
            <table className="w-full border-collapse text-[13px]">
              <thead>
                <tr className="border-b border-[#e4e3de] bg-[#f9f9f7] text-left text-[11px] font-semibold uppercase tracking-[0.04em] text-[#68665f]">
                  <th className="px-4 py-2.5">Model ID</th>
                  <th className="px-4 py-2.5 text-right">Calls</th>
                  <th className="px-4 py-2.5 text-right">Tokens In/Out</th>
                  <th className="px-4 py-2.5 text-right">Spend</th>
                  <th className="px-4 py-2.5 text-right">Err %</th>
                </tr>
              </thead>
              <tbody>
                {models.map((m) => (
                  <tr key={m.id} className="border-b border-[#e4e3de] last:border-b-0">
                    <td className="px-4 py-2.5 font-mono text-[12px] text-[#121212]">{m.id}</td>
                    <td className="px-4 py-2.5 text-right tabular-nums">{m.calls}</td>
                    <td className="px-4 py-2.5 text-right font-mono text-[12px] text-[#52514c]">
                      {m.tokens}
                    </td>
                    <td className="px-4 py-2.5 text-right tabular-nums">${m.spend.toFixed(2)}</td>
                    <td className="px-4 py-2.5 text-right tabular-nums text-[#52514c]">{m.err}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Audit Feed */}
      <section className="overflow-hidden rounded-[10px] border border-[#e4e3de] bg-white shadow-[0_1px_2px_rgba(17,17,17,0.04)]">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#e4e3de] px-5 py-3.5">
          <h3 className="m-0 text-[14px] font-semibold text-[#121212]">Audit Activity Feed</h3>
          <input
            value={auditQuery}
            onChange={(e) => setAuditQuery(e.target.value)}
            placeholder="Search job, transition, actor or reason…"
            className="h-[29px] w-[260px] rounded-[6px] border border-[#cfcdc6] bg-white px-2.5 text-[12.5px]"
          />
        </div>
        <div className="overflow-x-auto thin-scroll">
          <table className="w-full border-collapse text-[13px]">
            <thead>
              <tr className="border-b border-[#e4e3de] bg-[#f9f9f7] text-left text-[11px] font-semibold uppercase tracking-[0.04em] text-[#68665f]">
                <th className="px-4 py-2.5 whitespace-nowrap">Timestamp</th>
                <th className="px-4 py-2.5">Job</th>
                <th className="px-4 py-2.5">Transition</th>
                <th className="px-4 py-2.5">Actor</th>
                <th className="px-4 py-2.5">Reason</th>
              </tr>
            </thead>
            <tbody>
              {filteredAudit.map((row) => (
                <tr key={row.id} className="border-b border-[#e4e3de] last:border-b-0">
                  <td className="px-4 py-2.5 font-mono text-[12px] whitespace-nowrap text-[#52514c]">
                    {row.timestamp}
                  </td>
                  <td className="px-4 py-2.5 font-semibold text-[#121212]">{row.job}</td>
                  <td className="px-4 py-2.5">
                    <span className="inline-flex h-[21px] items-center rounded-[5px] border border-[#e4e3de] bg-[#f9f9f7] px-2 font-mono text-[11px] text-[#52514c]">
                      {row.transition}
                    </span>
                  </td>
                  <td className="px-4 py-2.5">
                    <span className="inline-flex h-[21px] items-center rounded-[5px] border border-[#e4e3de] bg-[#f9f9f7] px-2 text-[11.5px] text-[#52514c]">
                      {row.actor}
                    </span>
                  </td>
                  <td className="px-4 py-2.5 text-[#52514c]">{row.reason}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
