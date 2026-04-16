"use client";

import { useState } from "react";

type WeightEntry = { date: string; weight: number };
type WeightChartProps = { entries: WeightEntry[] };

function formatDate(dateStr: string): string {
  const d = new Date(dateStr);
  return `${d.getDate()} ${["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"][d.getMonth()]}`;
}

function WeightChartSVG({ entries, height = 300 }: { entries: WeightEntry[]; height?: number }) {
  const [hovered, setHovered] = useState<number | null>(null);

  const sorted = [...entries].sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
  const weights = sorted.map((e) => e.weight);
  const minWeight = Math.min(...weights);
  const maxWeight = Math.max(...weights);
  const yMin = minWeight - 2;
  const yMax = maxWeight + 2;
  const yRange = yMax - yMin;

  const svgWidth = 600;
  const svgHeight = height;
  const padLeft = 50, padRight = 20, padTop = 24, padBottom = 40;
  const chartW = svgWidth - padLeft - padRight;
  const chartH = svgHeight - padTop - padBottom;

  function xPos(i: number) {
    if (sorted.length === 1) return padLeft + chartW / 2;
    return padLeft + (i / (sorted.length - 1)) * chartW;
  }
  function yPos(w: number) {
    return padTop + chartH - ((w - yMin) / yRange) * chartH;
  }

  const linePath = sorted.map((e, i) => `${i === 0 ? "M" : "L"}${xPos(i)},${yPos(e.weight)}`).join(" ");
  const areaPath = linePath + ` L${xPos(sorted.length - 1)},${padTop + chartH} L${xPos(0)},${padTop + chartH} Z`;

  const gridCount = 5;
  const gridLines = Array.from({ length: gridCount }, (_, i) => {
    const val = yMin + (yRange * i) / (gridCount - 1);
    return { y: yPos(val), label: val.toFixed(1) };
  });

  const maxLabels = Math.min(6, sorted.length);
  const xLabels: { x: number; label: string }[] = [];
  for (let i = 0; i < maxLabels; i++) {
    const idx = sorted.length === 1 ? 0 : Math.round((i / (maxLabels - 1)) * (sorted.length - 1));
    xLabels.push({ x: xPos(idx), label: formatDate(sorted[idx].date) });
  }

  return (
    <svg viewBox={`0 0 ${svgWidth} ${svgHeight}`} className="w-full" preserveAspectRatio="xMidYMid meet">
      <defs>
        <linearGradient id="weightAreaGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="var(--accent)" stopOpacity="0.3" />
          <stop offset="100%" stopColor="var(--accent)" stopOpacity="0" />
        </linearGradient>
      </defs>

      {gridLines.map((g, i) => (
        <g key={i}>
          <line x1={padLeft} y1={g.y} x2={svgWidth - padRight} y2={g.y} stroke="var(--border)" strokeWidth="1" />
          <text x={padLeft - 8} y={g.y + 4} textAnchor="end" fill="var(--text-muted)" fontSize="11">{g.label}</text>
        </g>
      ))}

      <path d={areaPath} fill="url(#weightAreaGrad)" />
      <path d={linePath} fill="none" stroke="var(--accent)" strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" />

      {/* Hover vertical line */}
      {hovered !== null && (
        <line x1={xPos(hovered)} y1={padTop} x2={xPos(hovered)} y2={padTop + chartH} stroke="var(--accent)" strokeWidth="1" strokeDasharray="4 4" opacity="0.3" />
      )}

      {sorted.map((e, i) => (
        <g key={i} onMouseEnter={() => setHovered(i)} onMouseLeave={() => setHovered(null)}>
          <circle cx={xPos(i)} cy={yPos(e.weight)} r="16" fill="transparent" className="cursor-pointer" />
          <circle cx={xPos(i)} cy={yPos(e.weight)} r={hovered === i ? 6 : 4} fill="var(--accent)" className="transition-all" />
          {hovered === i && (
            <g>
              <rect x={xPos(i) - 45} y={yPos(e.weight) - 36} width="90" height="28" rx="6" fill="var(--bg-surface)" stroke="var(--accent)" strokeWidth="1" opacity="0.95" />
              <text x={xPos(i)} y={yPos(e.weight) - 18} textAnchor="middle" fill="var(--accent)" fontSize="12" fontWeight="bold">
                {e.weight} kg
              </text>
              <text x={xPos(i)} y={yPos(e.weight) + 22} textAnchor="middle" fill="var(--text-muted)" fontSize="9">
                {formatDate(e.date)}
              </text>
            </g>
          )}
        </g>
      ))}

      {xLabels.map((l, i) => (
        <text key={i} x={l.x} y={svgHeight - 8} textAnchor="middle" fill="var(--text-muted)" fontSize="11">{l.label}</text>
      ))}
    </svg>
  );
}

export default function WeightChart({ entries }: WeightChartProps) {
  const [expanded, setExpanded] = useState(false);

  if (!entries || entries.length === 0) {
    return <div className="flex items-center justify-center py-12 text-[var(--text-muted)]">No weight data yet</div>;
  }

  const sorted = [...entries].sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
  const currentWeight = sorted[sorted.length - 1].weight;
  const firstWeight = sorted[0].weight;
  const weightChange = currentWeight - firstWeight;
  const changeSign = weightChange > 0 ? "+" : "";

  return (
    <>
      <div>
        <div className="mb-3 flex items-center justify-between">
          <div className="text-right">
            <span className="text-lg font-bold text-[var(--text-primary)]">{currentWeight} kg</span>
            {sorted.length > 1 && (
              <span className="ml-2 text-sm font-medium text-[var(--text-secondary)]">
                {changeSign}{weightChange.toFixed(1)} kg
              </span>
            )}
          </div>
          <button onClick={() => setExpanded(true)} className="text-[10px] text-[var(--text-muted)] hover:text-[var(--accent-text)] transition">
            Expand
          </button>
        </div>
        <div onClick={() => setExpanded(true)} className="cursor-pointer">
          <WeightChartSVG entries={entries} height={300} />
        </div>
      </div>

      {expanded && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[var(--bg)]/85 backdrop-blur-sm" onClick={() => setExpanded(false)}>
          <div className="relative w-full max-w-4xl rounded-xl border border-[var(--border)] bg-[var(--bg-card)] p-6 mx-4" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-4">
              <div>
                <h2 className="text-lg font-bold text-[var(--text-primary)]">Weight Progress</h2>
                <div className="mt-1">
                  <span className="text-sm text-[var(--text-secondary)]">Current: <span className="font-semibold text-[var(--text-primary)]">{currentWeight} kg</span></span>
                  {sorted.length > 1 && (
                    <span className="ml-3 text-sm font-medium text-[var(--text-secondary)]">
                      {changeSign}{weightChange.toFixed(1)} kg overall
                    </span>
                  )}
                </div>
              </div>
              <button onClick={() => setExpanded(false)} className="rounded-lg p-2 text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-surface)]">
                <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
            <WeightChartSVG entries={entries} height={400} />
          </div>
        </div>
      )}
    </>
  );
}
