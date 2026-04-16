"use client";

import { useState } from "react";

type WaterEntry = { date: string; waterMl: number | null };
type WaterChartProps = { entries: WaterEntry[]; compact?: boolean };

function formatDate(dateStr: string): string {
  const d = new Date(dateStr);
  return `${d.getDate()} ${["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"][d.getMonth()]}`;
}

function WaterChartSVG({ entries, height = 300 }: { entries: WaterEntry[]; height?: number }) {
  const [hovered, setHovered] = useState<number | null>(null);

  const valid = entries.filter((e) => e.waterMl != null && e.waterMl > 0);
  if (valid.length === 0) return <div className="flex items-center justify-center py-12 text-[var(--text-muted)]">No water data yet</div>;

  const sorted = [...valid].sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
  const waterValues = sorted.map((e) => e.waterMl as number);
  const maxWater = Math.max(...waterValues, 2500);
  const yMax = Math.ceil(maxWater / 500) * 500 + 500;

  const svgWidth = 600;
  const svgHeight = height;
  const padLeft = 50, padRight = 20, padTop = 20, padBottom = 40;
  const chartW = svgWidth - padLeft - padRight;
  const chartH = svgHeight - padTop - padBottom;

  const barGap = 4;
  const barWidth = Math.max(8, (chartW - barGap * sorted.length) / sorted.length);
  const totalBarArea = barWidth + barGap;

  function xPos(i: number) { return padLeft + i * totalBarArea + barWidth / 2; }
  function yPos(val: number) { return padTop + chartH - (val / yMax) * chartH; }

  const gridCount = 5;
  const gridLines = Array.from({ length: gridCount }, (_, i) => {
    const val = (yMax * i) / (gridCount - 1);
    return { y: yPos(val), label: val >= 1000 ? `${(val / 1000).toFixed(1)}L` : `${val}ml` };
  });

  const maxLabels = Math.min(6, sorted.length);
  const xLabels: { x: number; label: string }[] = [];
  for (let i = 0; i < maxLabels; i++) {
    const idx = sorted.length === 1 ? 0 : Math.round((i / (maxLabels - 1)) * (sorted.length - 1));
    xLabels.push({ x: xPos(idx), label: formatDate(sorted[idx].date) });
  }

  return (
    <div>
      <div className="mb-2 flex justify-end">
        <span className="text-xs text-[var(--text-muted)]">Target: <span className="text-blue-400">2L</span></span>
      </div>
      <svg viewBox={`0 0 ${svgWidth} ${svgHeight}`} className="w-full" preserveAspectRatio="xMidYMid meet">
        {gridLines.map((g, i) => (
          <g key={i}>
            <line x1={padLeft} y1={g.y} x2={svgWidth - padRight} y2={g.y} stroke="var(--border)" strokeWidth="1" />
            <text x={padLeft - 8} y={g.y + 4} textAnchor="end" fill="var(--text-muted)" fontSize="11">{g.label}</text>
          </g>
        ))}
        <line x1={padLeft} y1={yPos(2000)} x2={svgWidth - padRight} y2={yPos(2000)} stroke="#60a5fa" strokeWidth="1" strokeDasharray="6 4" opacity="0.5" />
        {sorted.map((e, i) => {
          const val = e.waterMl as number;
          const barH = (val / yMax) * chartH;
          const isHovered = hovered === i;
          return (
            <g key={i} onMouseEnter={() => setHovered(i)} onMouseLeave={() => setHovered(null)}>
              <rect x={xPos(i) - barWidth / 2} y={yPos(val)} width={barWidth} height={barH}
                fill="#60a5fa" opacity={isHovered ? 0.85 : 0.6} rx="2" className="transition-opacity cursor-pointer" />
              {isHovered && (
                <g>
                  <rect x={xPos(i) - 30} y={yPos(val) - 30} width="60" height="22" rx="6" fill="var(--bg-surface)" stroke="#60a5fa" strokeWidth="1" />
                  <text x={xPos(i)} y={yPos(val) - 15} textAnchor="middle" fill="#60a5fa" fontSize="11" fontWeight="bold">
                    {(val / 1000).toFixed(1)}L
                  </text>
                </g>
              )}
            </g>
          );
        })}
        {xLabels.map((l, i) => (
          <text key={i} x={l.x} y={svgHeight - 8} textAnchor="middle" fill="var(--text-muted)" fontSize="11">{l.label}</text>
        ))}
      </svg>
    </div>
  );
}

export default function WaterChart({ entries, compact }: WaterChartProps) {
  const [expanded, setExpanded] = useState(false);

  return (
    <>
      <div onClick={() => setExpanded(true)} className="cursor-pointer">
        <WaterChartSVG entries={entries} height={compact ? 200 : 300} />
      </div>

      {expanded && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[var(--bg)]/85 backdrop-blur-sm" onClick={() => setExpanded(false)}>
          <div className="relative w-full max-w-4xl rounded-xl border border-[var(--border)] bg-[var(--bg-card)] p-6 mx-4" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-bold text-[var(--text-primary)]">Water Intake</h2>
              <button onClick={() => setExpanded(false)} className="rounded-lg p-2 text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-surface)]">
                <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
            <WaterChartSVG entries={entries} height={400} />
          </div>
        </div>
      )}
    </>
  );
}
