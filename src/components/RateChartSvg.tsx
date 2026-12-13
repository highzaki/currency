import React, { useMemo, useState } from 'react';
import { formatExchangeRate } from '../core/decimalMath';
import type { AppLanguage, HistoryPoint } from '../data/types';
import { formatDisplayDate } from '../l10n/translations';

interface RateChartSvgProps {
  points: HistoryPoint[];
  base: string;
  quote: string;
  language: AppLanguage;
}

export const RateChartSvg: React.FC<RateChartSvgProps> = ({
  points,
  base,
  quote,
  language,
}) => {
  const [hoverIdx, setHoverIdx] = useState<number | null>(null);

  const width = 640;
  const height = 240;
  const padLeft = 14;
  const padRight = 14;
  const padTop = 20;
  const padBottom = 26;

  const { minRate, maxRate, coords, pathD, areaD, isUp } = useMemo(() => {
    if (points.length === 0) {
      return {
        minRate: 0,
        maxRate: 0,
        coords: [] as { x: number; y: number; point: HistoryPoint }[],
        pathD: '',
        areaD: '',
        isUp: true,
      };
    }

    let min = points[0].rate;
    let max = points[0].rate;
    for (const p of points) {
      if (p.rate < min) min = p.rate;
      if (p.rate > max) max = p.rate;
    }

    const span = max - min || max * 0.01 || 1;
    const innerW = width - padLeft - padRight;
    const innerH = height - padTop - padBottom;

    const mapped = points.map((p, idx) => {
      const x =
        points.length === 1
          ? padLeft + innerW / 2
          : padLeft + (idx / (points.length - 1)) * innerW;
      const y = padTop + (1 - (p.rate - min) / span) * innerH;
      return { x, y, point: p };
    });

    const line = mapped
      .map((c, idx) => `${idx === 0 ? 'M' : 'L'} ${c.x.toFixed(1)} ${c.y.toFixed(1)}`)
      .join(' ');
    const area =
      mapped.length > 0
        ? `${line} L ${mapped[mapped.length - 1].x.toFixed(1)} ${(height - padBottom).toFixed(1)} L ${mapped[0].x.toFixed(1)} ${(height - padBottom).toFixed(1)} Z`
        : '';

    return {
      minRate: min,
      maxRate: max,
      coords: mapped,
      pathD: line,
      areaD: area,
      isUp: points[points.length - 1].rate >= points[0].rate,
    };
  }, [points]);

  if (points.length === 0) return null;

  const activePoint =
    hoverIdx !== null && coords[hoverIdx] ? coords[hoverIdx] : coords[coords.length - 1];

  const strokeColor = isUp ? '#0D7A5F' : '#DC2626';

  const handlePointer = (clientX: number, rect: DOMRect) => {
    if (coords.length === 0) return;
    const relX = ((clientX - rect.left) / rect.width) * width;
    let bestIdx = 0;
    let bestDist = Infinity;
    for (let i = 0; i < coords.length; i++) {
      const d = Math.abs(coords[i].x - relX);
      if (d < bestDist) {
        bestDist = d;
        bestIdx = i;
      }
    }
    setHoverIdx(bestIdx);
  };

  return (
    <div className="space-y-2">
      {/* Active scrubbed point readout */}
      <div className="flex flex-wrap items-baseline justify-between gap-2 text-sm">
        <div className="font-mono-num font-semibold text-[#0F172A] dark:text-[#F8FAFC]">
          1 {base} = {formatExchangeRate(activePoint.point.rate, language)} {quote}
        </div>
        <div className="text-xs text-[#64748B] dark:text-[#94A3B8] font-mono-num">
          {formatDisplayDate(activePoint.point.date)}
        </div>
      </div>

      <div className="relative w-full">
        <svg
          viewBox={`0 0 ${width} ${height}`}
          className="w-full h-52 sm:h-60 touch-none select-none overflow-visible"
          role="img"
          aria-label={`${base}/${quote} chart from ${formatDisplayDate(points[0].date)} to ${formatDisplayDate(points[points.length - 1].date)}, min ${formatExchangeRate(minRate, language)}, max ${formatExchangeRate(maxRate, language)}`}
          onPointerMove={(e) => handlePointer(e.clientX, e.currentTarget.getBoundingClientRect())}
          onPointerDown={(e) => handlePointer(e.clientX, e.currentTarget.getBoundingClientRect())}
          onPointerLeave={() => setHoverIdx(null)}
        >
          <defs>
            <linearGradient id="rateAreaGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={strokeColor} stopOpacity="0.22" />
              <stop offset="100%" stopColor={strokeColor} stopOpacity="0.01" />
            </linearGradient>
          </defs>

          {/* Horizontal baseline grid */}
          <line
            x1={padLeft}
            y1={padTop}
            x2={width - padRight}
            y2={padTop}
            stroke="currentColor"
            className="text-[#E2E8F0] dark:text-[#243242]"
            strokeDasharray="4 4"
            strokeWidth="1"
          />
          <line
            x1={padLeft}
            y1={height - padBottom}
            x2={width - padRight}
            y2={height - padBottom}
            stroke="currentColor"
            className="text-[#E2E8F0] dark:text-[#243242]"
            strokeWidth="1"
          />

          {/* Area & Line */}
          <path d={areaD} fill="url(#rateAreaGrad)" />
          <path
            d={pathD}
            fill="none"
            stroke={strokeColor}
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />

          {/* Active crosshair */}
          <line
            x1={activePoint.x}
            y1={padTop}
            x2={activePoint.x}
            y2={height - padBottom}
            stroke={strokeColor}
            strokeOpacity="0.45"
            strokeDasharray="3 3"
            strokeWidth="1.2"
          />
          <circle
            cx={activePoint.x}
            cy={activePoint.y}
            r="5"
            fill={strokeColor}
            stroke="#FFFFFF"
            strokeWidth="2"
          />

          {/* Axis end date labels */}
          <text
            x={padLeft}
            y={height - 6}
            className="fill-[#64748B] dark:fill-[#94A3B8] text-[11px] font-mono-num"
          >
            {formatDisplayDate(points[0].date)}
          </text>
          <text
            x={width - padRight}
            y={height - 6}
            textAnchor="end"
            className="fill-[#64748B] dark:fill-[#94A3B8] text-[11px] font-mono-num"
          >
            {formatDisplayDate(points[points.length - 1].date)}
          </text>
        </svg>
      </div>
    </div>
  );
};
