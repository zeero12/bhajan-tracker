import React, { useState, useEffect, useMemo, useRef } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import {
  BhaktiEntry,
  HeatmapLevel,
  SadhanaTarget,
  TargetHistoryItem,
} from '../types';
import {
  buildYearHeatmap,
  formatDuration,
  formatNumber,
  HeatmapDayCell,
} from '../sadhana';
import { STRINGS } from '../strings';

interface YearGridProps {
  entries: BhaktiEntry[];
  currentTarget: SadhanaTarget | null;
  targetHistory: TargetHistoryItem[];
}

const CELL_SIZE = 13;
const CELL_GAP = 3;
const COLUMN_STEP = CELL_SIZE + CELL_GAP;

const LEVEL_CLASS_MAP: Record<HeatmapLevel, string> = {
  0: 'bg-heatmap-0 border-heatmap-0-border',
  1: 'bg-heatmap-1 border-heatmap-1-border',
  2: 'bg-heatmap-2 border-heatmap-2-border',
  3: 'bg-heatmap-3 border-heatmap-3-border',
};

function formatDisplayDate(dateStr: string): string {
  const [y, m, d] = dateStr.split('-').map(Number);
  const localDate = new Date(y, (m || 1) - 1, d || 1);
  return localDate.toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

function formatTooltipStats(cell: HeatmapDayCell): string {
  if (cell.isFuture) return STRINGS.yearHeatmap.upcomingLabel;
  if (cell.isPreEntry) return STRINGS.yearHeatmap.preEntryLabel;
  if (!cell.progress) return '';

  const p = cell.progress;
  const approxPrefix = p.hasApproxNaam ? '~' : '';

  if (!cell.target) {
    if (p.completedNaam > 0) {
      return `${approxPrefix}${formatNumber(p.completedNaam)} ${STRINGS.home.unitNames.naam} · ${STRINGS.yearHeatmap.noTargetSet}`;
    }
    if (p.completedMinutes > 0) {
      return `${formatDuration(p.completedMinutes)} · ${STRINGS.yearHeatmap.noTargetSet}`;
    }
    return STRINGS.yearHeatmap.noTargetSet;
  }

  if (cell.target.unit === 'time') {
    return `${formatDuration(p.completedMinutes)} / ${formatDuration(cell.target.value)} (${p.rawPercent}%)`;
  }

  if (cell.target.unit === 'maala') {
    const unitWord =
      cell.target.value === 1
        ? STRINGS.home.unitNames.maalaSingular
        : STRINGS.home.unitNames.maalaPlural;
    return `${approxPrefix}${formatNumber(p.completedMaalas)} / ${formatNumber(cell.target.value)} ${unitWord} (${p.rawPercent}%)`;
  }

  return `${approxPrefix}${formatNumber(p.completedNaam)} / ${formatNumber(cell.target.value)} ${STRINGS.home.unitNames.naam} (${p.rawPercent}%)`;
}

export function YearlyGrid({
  entries,
  currentTarget,
  targetHistory,
}: YearGridProps) {
  const todayYear = new Date().getFullYear();
  const [selectedYear, setSelectedYear] = useState<number>(todayYear);
  const [hoveredCell, setHoveredCell] = useState<{
    date: string;
    anchorX: number;
    pinned: boolean;
  } | null>(null);

  const cardRef = useRef<HTMLDivElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  const heatmap = useMemo(
    () =>
      buildYearHeatmap(
        selectedYear,
        entries,
        currentTarget,
        targetHistory,
        new Date()
      ),
    [selectedYear, entries, currentTarget, targetHistory]
  );

  // Scroll the heatmap to show the current week on open or year switch
  useEffect(() => {
    const container = scrollRef.current;
    if (!container) return;

    const frame = requestAnimationFrame(() => {
      const targetWeekRight = (heatmap.currentWeekIndex + 2) * COLUMN_STEP;
      const desiredScrollLeft = Math.max(
        0,
        targetWeekRight - container.clientWidth
      );
      container.scrollLeft = desiredScrollLeft;
    });

    return () => cancelAnimationFrame(frame);
  }, [selectedYear, heatmap.currentWeekIndex]);

  // Clear tooltip when switching years
  useEffect(() => {
    setHoveredCell(null);
  }, [selectedYear]);

  const showCellTooltip = (
    date: string,
    targetEl: HTMLElement,
    pinned: boolean
  ) => {
    const cardEl = cardRef.current;
    if (!cardEl) return;
    const cardRect = cardEl.getBoundingClientRect();
    const cellRect = targetEl.getBoundingClientRect();
    const anchorX = cellRect.left - cardRect.left + cellRect.width / 2;
    setHoveredCell({ date, anchorX, pinned });
  };

  const activeTooltipCell = useMemo(() => {
    if (!hoveredCell) return null;
    for (const week of heatmap.weeks) {
      for (const c of week) {
        if (c.inYear && c.date === hoveredCell.date) {
          return c;
        }
      }
    }
    return null;
  }, [hoveredCell, heatmap]);

  const gridWidthPx =
    heatmap.weeks.length * COLUMN_STEP - (heatmap.weeks.length > 0 ? CELL_GAP : 0);

  const cardWidth = cardRef.current?.clientWidth ?? 327;
  const tooltipWidth = 224;
  const clampedTooltipLeft = hoveredCell
    ? Math.max(
        12,
        Math.min(cardWidth - tooltipWidth - 12, hoveredCell.anchorX - tooltipWidth / 2)
      )
    : 12;

  return (
    <div
      ref={cardRef}
      onMouseLeave={() => {
        setHoveredCell((prev) => (prev?.pinned ? prev : null));
      }}
      className="mx-5 mb-3.5 p-4 rounded-[20px] border border-home-card-border bg-home-card shadow-home-card shrink-0 relative"
    >
      {/* Header Row with Year Switcher */}
      <div className="flex items-center justify-between gap-2 mb-3">
        <h2 className="text-[11px] font-semibold uppercase tracking-wider text-home-muted">
          {STRINGS.yearHeatmap.title}
        </h2>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setSelectedYear((y) => y - 1)}
            aria-label={STRINGS.yearHeatmap.prevYearAria}
            className="w-11 h-11 min-w-[44px] min-h-[44px] rounded-xl border border-home-entry-border bg-home-entry-bg text-foreground flex items-center justify-center active:scale-95 transition-transform cursor-pointer"
          >
            <ChevronLeft size={16} />
          </button>
          <span className="min-w-[48px] text-center text-sm font-semibold text-foreground tabular-nums">
            {selectedYear}
          </span>
          <button
            type="button"
            onClick={() => setSelectedYear((y) => y + 1)}
            aria-label={STRINGS.yearHeatmap.nextYearAria}
            className="w-11 h-11 min-w-[44px] min-h-[44px] rounded-xl border border-home-entry-border bg-home-entry-bg text-foreground flex items-center justify-center active:scale-95 transition-transform cursor-pointer"
          >
            <ChevronRight size={16} />
          </button>
        </div>
      </div>

      {/* Subtle Floating Tooltip */}
      {hoveredCell && activeTooltipCell && (
        <div
          role="status"
          style={{ left: `${clampedTooltipLeft}px`, width: `${tooltipWidth}px` }}
          className="absolute top-14 z-20 rounded-xl bg-foreground text-background px-3 py-2 shadow-lg pointer-events-none"
        >
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] font-semibold">
              {formatDisplayDate(activeTooltipCell.date)}
            </span>
            {activeTooltipCell.level !== null && (
              <span className="text-[10px] font-semibold opacity-80">
                {STRINGS.yearHeatmap.levels[activeTooltipCell.level]}
              </span>
            )}
          </div>
          <p className="text-[11px] opacity-90 mt-0.5">
            {formatTooltipStats(activeTooltipCell)}
          </p>
        </div>
      )}

      {/* Heatmap Structure: Fixed Weekday Labels + Horizontally Scrollable Weeks */}
      <div className="flex items-start gap-2">
        {/* Mon-Sun labels aligned with the 7 cell rows */}
        <div className="pt-[20px] flex flex-col gap-[3px] shrink-0 select-none">
          {STRINGS.yearHeatmap.weekdays.map((dayChar, idx) => (
            <span
              key={idx}
              style={{ height: `${CELL_SIZE}px`, lineHeight: `${CELL_SIZE}px` }}
              className="text-[9px] font-semibold text-muted-foreground text-right w-3"
            >
              {dayChar}
            </span>
          ))}
        </div>

        {/* Scrollable Months + Week Columns */}
        <div
          ref={scrollRef}
          className="flex-1 overflow-x-auto pb-2"
          style={{ scrollbarWidth: 'thin' }}
        >
          <div style={{ width: `${gridWidthPx}px` }}>
            {/* Month Labels */}
            <div className="relative h-4 mb-1 select-none">
              {heatmap.monthHeaders.map((month) => (
                <span
                  key={month.monthIndex}
                  style={{ left: `${month.weekIndex * COLUMN_STEP}px` }}
                  className="absolute top-0 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground whitespace-nowrap"
                >
                  {month.label}
                </span>
              ))}
            </div>

            {/* 7-Row Week Columns */}
            <div className="flex gap-[3px]">
              {heatmap.weeks.map((week, weekIdx) => (
                <div key={weekIdx} className="flex flex-col gap-[3px] shrink-0">
                  {week.map((cell) => {
                    if (cell.status === 'spacer') {
                      return (
                        <div
                          key={cell.date}
                          style={{
                            width: `${CELL_SIZE}px`,
                            height: `${CELL_SIZE}px`,
                          }}
                          className="border border-transparent"
                          aria-hidden="true"
                        />
                      );
                    }

                    const colorClass =
                      cell.status === 'faint' || cell.level === null
                        ? 'bg-heatmap-faint border-heatmap-faint-border'
                        : LEVEL_CLASS_MAP[cell.level];

                    const todayRing = cell.isToday
                      ? 'ring-1 ring-primary ring-offset-1 ring-offset-card'
                      : '';

                    const levelDesc =
                      cell.level !== null
                        ? STRINGS.yearHeatmap.levels[cell.level]
                        : cell.isFuture
                          ? STRINGS.yearHeatmap.upcomingLabel
                          : STRINGS.yearHeatmap.preEntryLabel;

                    return (
                      <button
                        key={cell.date}
                        type="button"
                        aria-label={`${formatDisplayDate(cell.date)} — ${levelDesc}`}
                        onMouseEnter={(e) =>
                          showCellTooltip(cell.date, e.currentTarget, false)
                        }
                        onFocus={(e) =>
                          showCellTooltip(cell.date, e.currentTarget, false)
                        }
                        onClick={(e) => {
                          if (
                            hoveredCell?.pinned &&
                            hoveredCell.date === cell.date
                          ) {
                            setHoveredCell(null);
                          } else {
                            showCellTooltip(cell.date, e.currentTarget, true);
                          }
                        }}
                        style={{
                          width: `${CELL_SIZE}px`,
                          height: `${CELL_SIZE}px`,
                        }}
                        className={`rounded-[3px] border transition-colors duration-300 cursor-pointer shrink-0 ${colorClass} ${todayRing}`}
                      />
                    );
                  })}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Four-Level Legend */}
      <div className="mt-3 pt-2.5 border-t border-border/60 flex flex-wrap items-center gap-x-3 gap-y-1.5">
        {([0, 1, 2, 3] as HeatmapLevel[]).map((lvl) => (
          <div key={lvl} className="flex items-center gap-1.5">
            <span
              className={`w-3 h-3 rounded-[3px] border inline-block shrink-0 ${LEVEL_CLASS_MAP[lvl]}`}
            />
            <span className="text-[10px] font-medium text-muted-foreground">
              {STRINGS.yearHeatmap.levels[lvl]}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
