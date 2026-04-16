"use client";

import { useState } from "react";

type ClientGrowthChartProps = {
  data: { month: string; count: number }[];
};

const monthLabels = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

function formatMonth(monthStr: string): string {
  const parts = monthStr.split("-");
  const m = parseInt(parts[1], 10);
  return monthLabels[m - 1] ?? monthStr;
}

export default function ClientGrowthChart({ data }: ClientGrowthChartProps) {
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);

  if (!data || data.length === 0) {
    return (
      <div className="flex items-center justify-center py-12 text-[var(--text-muted)] text-sm">
        No data yet
      </div>
    );
  }

  const counts = data.map((d) => d.count);
  const minCount = 0;
  const maxCount = Math.max(...counts) + 1;
  const yRange = maxCount - minCount || 1;

  const svgWidth = 600;
  const svgHeight = 200;
  const padLeft = 40;
  const padRight = 20;
  const padTop = 20;
  const padBottom = 30;
  const chartW = svgWidth - padLeft - padRight;
  const chartH = svgHeight - padTop - padBottom;

  function xPos(i: number): number {
    if (data.length === 1) return padLeft + chartW / 2;
    return padLeft + (i / (data.length - 1)) * chartW;
  }

  function yPos(val: number): number {
    return padTop + chartH - ((val - minCount) / yRange) * chartH;
  }

  const linePath = data
    .map((d, i) => `${i === 0 ? "M" : "L"}${xPos(i)},${yPos(d.count)}`)
    .join(" ");

  const areaPath =
    linePath +
    ` L${xPos(data.length - 1)},${padTop + chartH}` +
    ` L${xPos(0)},${padTop + chartH} Z`;

  const gridCount = 4;
  const gridLines = Array.from({ length: gridCount }, (_, i) => {
    const val = minCount + (yRange * i) / (gridCount - 1);
    return { y: yPos(val), label: Math.round(val).toString() };
  });

  const maxLabels = Math.min(6, data.length);
  const xLabels: { x: number; label: string }[] = [];
  for (let i = 0; i < maxLabels; i++) {
    const idx = data.length === 1 ? 0 : Math.round((i / (maxLabels - 1)) * (data.length - 1));
    xLabels.push({ x: xPos(idx), label: formatMonth(data[idx].month) });
  }

  let changeBadge: { text: string; positive: boolean } | null = null;
  if (data.length >= 2) {
    const prev = data[data.length - 2].count;
    const curr = data[data.length - 1].count;
    if (prev > 0) {
      const pct = ((curr - prev) / prev) * 100;
      changeBadge = { text: `${pct >= 0 ? "+" : ""}${pct.toFixed(0)}%`, positive: pct >= 0 };
    }
  }

  return (
    <div>
      {changeBadge && (
        <div className="mb-3 flex justify-end">
          <span className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ${
            changeBadge.positive ? "bg-[var(--accent-soft)] text-[var(--accent-text)]" : "bg-red-500/10 text-red-400"
          }`}>{changeBadge.text}</span>
        </div>
      )}
      <svg viewBox={`0 0 ${svgWidth} ${svgHeight}`} className="w-full" preserveAspectRatio="xMidYMid meet">
        <defs>
          <linearGradient id="growthAreaGradient" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="var(--accent)" stopOpacity="0.3" />
            <stop offset="100%" stopColor="var(--accent)" stopOpacity="0" />
          </linearGradient>
        </defs>

        {/* Gridlines */}
        {gridLines.map((g, i) => (
          <g key={i}>
            <line x1={padLeft} y1={g.y} x2={svgWidth - padRight} y2={g.y} stroke="var(--border)" strokeWidth="1" />
            <text x={padLeft - 8} y={g.y + 4} textAnchor="end" fill="var(--text-muted)" fontSize="11">{g.label}</text>
          </g>
        ))}

        {/* Area fill */}
        <path d={areaPath} fill="url(#growthAreaGradient)" />
        {/* Line */}
        <path d={linePath} fill="none" stroke="var(--accent)" strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" />

        {/* Hover vertical line */}
        {hoveredIndex !== null && (
          <line x1={xPos(hoveredIndex)} y1={padTop} x2={xPos(hoveredIndex)} y2={padTop + chartH} stroke="var(--accent)" strokeWidth="1" strokeDasharray="4 4" opacity="0.4" />
        )}

        {/* Data points + hover targets */}
        {data.map((d, i) => (
          <g key={i} onMouseEnter={() => setHoveredIndex(i)} onMouseLeave={() => setHoveredIndex(null)}>
            {/* Invisible larger hit area */}
            <circle cx={xPos(i)} cy={yPos(d.count)} r="16" fill="transparent" className="cursor-pointer" />
            {/* Visible dot */}
            <circle cx={xPos(i)} cy={yPos(d.count)} r={hoveredIndex === i ? 6 : 3.5} fill="var(--accent)" className="transition-all" />
            {/* Tooltip */}
            {hoveredIndex === i && (
              <g>
                <rect x={xPos(i) - 35} y={yPos(d.count) - 34} width="70" height="24" rx="6" fill="var(--bg-surface)" stroke="var(--accent)" strokeWidth="1" opacity="0.95" />
                <text x={xPos(i)} y={yPos(d.count) - 18} textAnchor="middle" fill="var(--accent)" fontSize="12" fontWeight="bold">
                  {d.count} clients
                </text>
              </g>
            )}
          </g>
        ))}

        {/* X axis labels */}
        {xLabels.map((l, i) => (
          <text key={i} x={l.x} y={svgHeight - 6} textAnchor="middle" fill="var(--text-muted)" fontSize="11">{l.label}</text>
        ))}
      </svg>
    </div>
  );
}
