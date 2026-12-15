import React, { useState, useMemo, useId, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  Flame,
  Trophy,
  CheckCircle2,
  Circle,
  Check,
} from 'lucide-react';
import {
  BhaktiEntry,
  InsightsCategory,
  SadhanaTarget,
  TargetHistoryItem,
  TargetUnit,
} from '../types';
import {
  barData,
  daysShowedUp,
  formatDuration,
  formatNumber,
  getLocalDateString,
  InsightsRange,
  isAllCategoriesSelected,
  longestRun,
  milestoneState,
  NON_TIME_CATEGORIES,
  periodTotals,
  PeriodTotalValue,
  toggleInsightsCategory,
} from '../sadhana';
import { STRINGS } from '../strings';

interface InsightsScreenProps {
  entries: BhaktiEntry[];
  target: SadhanaTarget | null;
  targetHistory: TargetHistoryItem[];
  onBack: () => void;
}

const CHART_BAR_AREA_HEIGHT = 152;
const MIN_NONZERO_BAR_PX = 6;

function getWeekMonday(date: Date): Date {
  const dayOfWeek = date.getDay();
  const offset = dayOfWeek === 0 ? -6 : 1 - dayOfWeek;
  return new Date(date.getFullYear(), date.getMonth(), date.getDate() + offset);
}

function formatPeriodTitle(range: InsightsRange, anchorDate: Date): string {
  if (range === 'year') {
    return String(anchorDate.getFullYear());
  }
  if (range === 'month') {
    return anchorDate.toLocaleDateString('en-US', {
      month: 'long',
      year: 'numeric',
    });
  }

  const monday = getWeekMonday(anchorDate);
  const sunday = new Date(
    monday.getFullYear(),
    monday.getMonth(),
    monday.getDate() + 6
  );
  const monDay = monday.getDate();
  const sunDay = sunday.getDate();
  const monMonth = monday.toLocaleDateString('en-US', { month: 'short' });
  const sunMonth = sunday.toLocaleDateString('en-US', { month: 'short' });

  if (monday.getFullYear() !== sunday.getFullYear()) {
    return `${monDay} ${monMonth} ${monday.getFullYear()} to ${sunDay} ${sunMonth} ${sunday.getFullYear()}`;
  }
  if (monday.getMonth() === sunday.getMonth()) {
    return `${monDay} to ${sunDay} ${monMonth}`;
  }
  return `${monDay} ${monMonth} to ${sunDay} ${sunMonth}`;
}

function formatTotalValue(total: PeriodTotalValue, unit: TargetUnit): string {
  if (unit === 'time') {
    return formatDuration(total.value);
  }
  const prefix = total.hasApproxNaam ? '~' : '';
  if (unit === 'maala') {
    const word =
      total.value === 1
        ? STRINGS.home.unitNames.maalaSingular
        : STRINGS.home.unitNames.maalaPlural;
    return `${prefix}${formatNumber(total.value)} ${word}`;
  }
  return `${prefix}${formatNumber(total.value)} ${STRINGS.home.unitNames.naam}`;
}

const FILTER_OPTIONS: ReadonlyArray<{
  id: InsightsCategory | 'all';
  label: string;
}> = [
  { id: 'maala', label: STRINGS.insights.filters.maala },
  { id: 'counter', label: STRINGS.insights.filters.counter },
  { id: 'inapp', label: STRINGS.insights.filters.inapp },
  { id: 'time', label: STRINGS.insights.filters.time },
  { id: 'typing', label: STRINGS.insights.filters.typing },
  { id: 'all', label: STRINGS.insights.filters.all },
];

function getFilterSummary(selected: InsightsCategory[]): string {
  if (isAllCategoriesSelected(selected)) {
    return STRINGS.insights.filters.all;
  }
  if (selected.length === 0) {
    return STRINGS.insights.filters.noneSelected;
  }
  if (selected.length <= 2) {
    return FILTER_OPTIONS.filter(
      (opt) => opt.id !== 'all' && selected.includes(opt.id)
    )
      .map((opt) => opt.label)
      .join(', ');
  }
  return STRINGS.insights.filters.countSelected(selected.length);
}

function CategoryFilterDropdown({
  selected,
  onToggle,
  ariaLabel,
}: {
  selected: InsightsCategory[];
  onToggle: (selection: InsightsCategory | 'all') => void;
  ariaLabel: string;
}) {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const allSelected = isAllCategoriesSelected(selected);
  const summaryLabel = getFilterSummary(selected);

  useEffect(() => {
    if (!isOpen) return;

    const handlePointerDown = (event: PointerEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setIsOpen(false);
      }
    };

    document.addEventListener('pointerdown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('pointerdown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen]);

  return (
    <div ref={containerRef} className="relative shrink-0">
      <button
        type="button"
        aria-label={ariaLabel}
        aria-haspopup="true"
        aria-expanded={isOpen}
        onClick={() => setIsOpen((prev) => !prev)}
        className={`min-h-[44px] px-3 py-1.5 rounded-xl border text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer ${
          isOpen
            ? 'bg-primary/10 border-primary text-primary'
            : 'bg-card border-border text-foreground hover:border-primary/40'
        }`}
      >
        <span className="max-w-[130px] truncate">{summaryLabel}</span>
        <ChevronDown
          size={14}
          className={`shrink-0 transition-transform duration-150 ${
            isOpen ? 'rotate-180' : ''
          }`}
        />
      </button>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: -4, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -4, scale: 0.97 }}
            transition={{ duration: 0.14 }}
            role="group"
            aria-label={ariaLabel}
            className="absolute right-0 top-full mt-1.5 z-40 w-48 rounded-2xl border border-border bg-card shadow-xl p-1.5 flex flex-col gap-0.5"
          >
            {FILTER_OPTIONS.map((opt) => {
              const isChecked =
                opt.id === 'all' ? allSelected : selected.includes(opt.id);

              return (
                <button
                  key={opt.id}
                  type="button"
                  role="checkbox"
                  aria-checked={isChecked}
                  onClick={() => onToggle(opt.id)}
                  className={`w-full min-h-[44px] px-3 py-2 rounded-xl text-xs font-semibold flex items-center justify-between gap-2 transition-colors cursor-pointer ${
                    isChecked
                      ? 'bg-primary/10 text-primary'
                      : 'text-foreground hover:bg-background'
                  }`}
                >
                  <span>{opt.label}</span>
                  <span
                    className={`w-4 h-4 rounded border flex items-center justify-center shrink-0 transition-colors ${
                      isChecked
                        ? 'bg-primary border-primary text-white'
                        : 'border-border bg-background text-transparent'
                    }`}
                  >
                    <Check size={11} strokeWidth={3} />
                  </span>
                </button>
              );
            })}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export function InsightsScreen({
  entries,
  target,
  targetHistory,
  onBack,
}: InsightsScreenProps) {
  const instanceId = useId();
  const [range, setRange] = useState<InsightsRange>('month');
  const [anchorDate, setAnchorDate] = useState<Date>(() => new Date());
  const [progressCategories, setProgressCategories] = useState<
    InsightsCategory[]
  >(() => (target?.unit === 'time' ? ['time'] : [...NON_TIME_CATEGORIES]));
  const [totalsCategories, setTotalsCategories] = useState<InsightsCategory[]>(
    () => (target?.unit === 'time' ? ['time'] : [...NON_TIME_CATEGORIES])
  );
  const monthScrollRef = useRef<HTMLDivElement>(null);

  const showedUpCount = daysShowedUp(entries).length;
  const bestRun = longestRun(entries);
  const totals = useMemo(
    () => periodTotals(entries, target, new Date(), totalsCategories),
    [entries, target, totalsCategories]
  );
  const milestones = useMemo(
    () => milestoneState(showedUpCount),
    [showedUpCount]
  );

  const today = new Date();
  const todayWeekKey = getLocalDateString(getWeekMonday(today));
  const anchorWeekKey = getLocalDateString(getWeekMonday(anchorDate));

  const canGoNext =
    range === 'week'
      ? anchorWeekKey < todayWeekKey
      : range === 'month'
        ? anchorDate.getFullYear() < today.getFullYear() ||
          (anchorDate.getFullYear() === today.getFullYear() &&
            anchorDate.getMonth() < today.getMonth())
        : anchorDate.getFullYear() < today.getFullYear();

  const handleStepPeriod = (direction: -1 | 1) => {
    if (direction === 1 && !canGoNext) return;

    setAnchorDate((prev) => {
      const now = new Date();
      if (range === 'week') {
        const next = new Date(
          prev.getFullYear(),
          prev.getMonth(),
          prev.getDate() + direction * 7
        );
        return getLocalDateString(getWeekMonday(next)) >=
          getLocalDateString(getWeekMonday(now))
          ? now
          : next;
      }
      if (range === 'month') {
        const next = new Date(prev.getFullYear(), prev.getMonth() + direction, 1);
        return next.getFullYear() === now.getFullYear() &&
          next.getMonth() === now.getMonth()
          ? now
          : next;
      }
      const next = new Date(prev.getFullYear() + direction, prev.getMonth(), 1);
      return next.getFullYear() === now.getFullYear() ? now : next;
    });
  };

  const handleSelectRange = (nextRange: InsightsRange) => {
    setRange(nextRange);
    setAnchorDate(new Date());
  };

  const chartData = useMemo(
    () =>
      barData(
        entries,
        target,
        range,
        anchorDate,
        targetHistory,
        new Date(),
        progressCategories
      ),
    [entries, target, range, anchorDate, targetHistory, progressCategories]
  );

  const periodTitle = formatPeriodTitle(range, anchorDate);
  const periodKey = `${range}-${periodTitle}`;
  const unitSubtitle = STRINGS.insights.progressUnitSubtitles[chartData.unit];

  // Scroll month bar chart gently to show today's area when viewing current month
  useEffect(() => {
    if (range !== 'month') return;
    const container = monthScrollRef.current;
    if (!container) return;

    const frame = requestAnimationFrame(() => {
      const isCurrentMonth =
        anchorDate.getFullYear() === today.getFullYear() &&
        anchorDate.getMonth() === today.getMonth();
      if (isCurrentMonth) {
        const dayIndex = today.getDate();
        const slotWidth = 30;
        const desired = Math.max(
          0,
          dayIndex * slotWidth - container.clientWidth + slotWidth * 2
        );
        container.scrollLeft = desired;
      } else {
        container.scrollLeft = 0;
      }
    });

    return () => cancelAnimationFrame(frame);
  }, [range, anchorDate]);

  return (
    <div className="absolute inset-0 z-50 bg-background text-foreground flex flex-col h-full">
      {/* Top Bar */}
      <div className="px-6 pt-4 pb-3 flex items-center justify-between border-b border-border/60 shrink-0">
        <button
          type="button"
          onClick={onBack}
          aria-label={STRINGS.insights.backAria}
          className="min-w-[44px] min-h-[44px] -ml-2 rounded-xl text-muted-foreground hover:text-foreground flex items-center justify-center cursor-pointer"
        >
          <ChevronLeft size={22} />
        </button>

        <h1 className="text-xl font-semibold text-foreground font-serif">
          {STRINGS.insights.title}
        </h1>

        <div className="w-11 h-11" />
      </div>

      {/* Scrollable Body (scrollbars hidden, clear of bottom nav) */}
      <div className="flex-1 overflow-y-auto px-6 pt-6 pb-20 space-y-10 [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden">
        {entries.length === 0 ? (
          <div className="min-h-[60%] flex items-center justify-center text-center px-4">
            <p className="text-sm text-muted-foreground font-serif italic">
              {STRINGS.insights.emptyMessage}
            </p>
          </div>
        ) : (
          <>
            {/* Section 1: Showing Up */}
            <section aria-labelledby="insights-showing-up-heading">
              <h2
                id="insights-showing-up-heading"
                className="text-xs font-semibold uppercase tracking-wide text-muted-foreground mb-3"
              >
                {STRINGS.insights.showingUpHeading}
              </h2>

              <div className="grid grid-cols-2 gap-4">
                {/* Days Showed Up */}
                <div className="rounded-[28px] border border-border bg-card shadow-elevated-card p-5 relative overflow-hidden">
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute -top-6 -right-6 w-24 h-24 rounded-full bg-primary/5 blur-xl"
                  />
                  <div className="relative z-10 flex flex-col gap-3">
                    <div className="w-9 h-9 rounded-2xl bg-primary/10 text-primary flex items-center justify-center">
                      <Flame size={18} />
                    </div>
                    <div>
                      <div className="flex items-baseline gap-1.5 flex-wrap">
                        <span className="font-serif font-semibold text-3xl tracking-tight text-foreground">
                          {formatNumber(showedUpCount)}
                        </span>
                        <span className="text-sm text-muted-foreground">
                          {showedUpCount === 1
                            ? STRINGS.insights.daySingular
                            : STRINGS.insights.dayPlural}
                        </span>
                      </div>
                      <p className="text-xs font-medium text-muted-foreground mt-1">
                        {STRINGS.insights.daysShowedUpLabel}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Longest Run (Personal Best) */}
                <div className="rounded-[28px] border border-border bg-card shadow-elevated-card p-5 relative overflow-hidden">
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute -top-6 -right-6 w-24 h-24 rounded-full bg-secondary/5 blur-xl"
                  />
                  <div className="relative z-10 flex flex-col gap-3">
                    <div className="w-9 h-9 rounded-2xl bg-secondary/25 text-foreground flex items-center justify-center">
                      <Trophy size={18} />
                    </div>
                    <div>
                      <div className="flex items-baseline gap-1.5 flex-wrap">
                        <span className="font-serif font-semibold text-3xl tracking-tight text-foreground">
                          {formatNumber(bestRun)}
                        </span>
                        <span className="text-sm text-muted-foreground">
                          {bestRun === 1
                            ? STRINGS.insights.daySingular
                            : STRINGS.insights.dayPlural}
                        </span>
                      </div>
                      <p className="text-xs font-medium text-muted-foreground mt-1">
                        {STRINGS.insights.longestRunLabel}
                      </p>
                      <p className="text-[11px] text-muted-foreground/80 mt-0.5">
                        {STRINGS.insights.personalBestHint}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </section>

            {/* Section 2: Progress Bars */}
            <section aria-labelledby="insights-progress-heading">
              <div className="flex items-center justify-between gap-3 mb-3">
                <div className="flex items-baseline gap-2 min-w-0">
                  <h2
                    id="insights-progress-heading"
                    className="text-xs font-semibold uppercase tracking-wide text-muted-foreground"
                  >
                    {STRINGS.insights.progressHeading}
                  </h2>
                  <span className="text-xs text-muted-foreground">
                    {unitSubtitle}
                  </span>
                </div>

                <CategoryFilterDropdown
                  selected={progressCategories}
                  onToggle={(sel) =>
                    setProgressCategories((prev) =>
                      toggleInsightsCategory(prev, sel)
                    )
                  }
                  ariaLabel={STRINGS.insights.filters.progressGroupAria}
                />
              </div>

              <div className="rounded-[28px] border border-border bg-card shadow-elevated-card p-5 flex flex-col gap-4">
                {/* Segmented Control: Week | Month | Year */}
                <div className="flex p-1 rounded-2xl bg-muted gap-1">
                  {(['week', 'month', 'year'] as InsightsRange[]).map((r) => {
                    const isActive = range === r;
                    return (
                      <button
                        key={r}
                        type="button"
                        onClick={() => handleSelectRange(r)}
                        className={`flex-1 min-h-[44px] py-2 rounded-xl text-xs font-semibold relative cursor-pointer transition-colors ${
                          isActive
                            ? 'text-primary'
                            : 'text-foreground/75 hover:text-foreground'
                        }`}
                      >
                        {isActive && (
                          <motion.div
                            layoutId={`insights-range-pill-${instanceId}`}
                            transition={{
                              type: 'spring',
                              stiffness: 380,
                              damping: 30,
                            }}
                            className="absolute inset-0 rounded-xl bg-background shadow-sm"
                          />
                        )}
                        <span className="relative z-10">
                          {STRINGS.insights.ranges[r]}
                        </span>
                      </button>
                    );
                  })}
                </div>

                {/* Period Header with Step Chevrons */}
                <div className="flex items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => handleStepPeriod(-1)}
                    aria-label={STRINGS.insights.prevPeriodAria}
                    className="w-11 h-11 min-w-[44px] min-h-[44px] rounded-xl border border-border bg-background text-foreground flex items-center justify-center active:scale-95 transition-transform cursor-pointer"
                  >
                    <ChevronLeft size={16} />
                  </button>

                  <span className="text-sm font-semibold text-foreground text-center">
                    {periodTitle}
                  </span>

                  <button
                    type="button"
                    onClick={() => handleStepPeriod(1)}
                    disabled={!canGoNext}
                    aria-label={STRINGS.insights.nextPeriodAria}
                    className={`w-11 h-11 min-w-[44px] min-h-[44px] rounded-xl border border-border flex items-center justify-center transition-transform ${
                      canGoNext
                        ? 'bg-background text-foreground active:scale-95 cursor-pointer'
                        : 'bg-background/40 text-muted-foreground/40 cursor-not-allowed pointer-events-none'
                    }`}
                  >
                    <ChevronRight size={16} />
                  </button>
                </div>

                {/* Animated Bar Chart (~220px tall) */}
                <AnimatePresence mode="wait">
                  <motion.div
                    key={periodKey}
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                    transition={{ duration: 0.2 }}
                    ref={range === 'month' ? monthScrollRef : undefined}
                    className={`h-[220px] flex flex-col justify-end ${
                      range === 'month'
                        ? 'overflow-x-auto [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden'
                        : 'overflow-hidden'
                    }`}
                  >
                    <div
                      className={
                        range === 'month'
                          ? 'flex items-end gap-1.5 min-w-max h-full'
                          : range === 'week'
                            ? 'grid grid-cols-7 gap-2 items-end h-full w-full'
                            : 'grid grid-cols-12 gap-1 items-end h-full w-full'
                      }
                    >
                      {chartData.bars.map((bar, idx) => {
                        const barHeight =
                          bar.value > 0 && chartData.maxValue > 0
                            ? Math.max(
                                MIN_NONZERO_BAR_PX,
                                Math.round(
                                  (bar.value / chartData.maxValue) *
                                    CHART_BAR_AREA_HEIGHT
                                )
                              )
                            : 0;

                        const valueText =
                          bar.value > 0
                            ? `${bar.hasApproxNaam ? '~' : ''}${formatNumber(bar.value)}`
                            : STRINGS.insights.zeroDash;

                        return (
                          <div
                            key={bar.key}
                            className={`flex flex-col items-center justify-end h-full ${
                              range === 'month' ? 'w-6 shrink-0' : 'min-w-0'
                            }`}
                          >
                            {/* Bar + Top Value Label */}
                            <div
                              style={{ height: `${CHART_BAR_AREA_HEIGHT + 24}px` }}
                              className="w-full flex flex-col items-center justify-end gap-1"
                            >
                              <span
                                className={`tabular-nums leading-none whitespace-nowrap ${
                                  range === 'year' ? 'text-[9px]' : 'text-[10px]'
                                } ${
                                  bar.value > 0
                                    ? 'font-medium text-foreground'
                                    : 'text-muted-foreground'
                                }`}
                              >
                                {valueText}
                              </span>

                              {barHeight > 0 ? (
                                <motion.div
                                  initial={{ scaleY: 0 }}
                                  animate={{ scaleY: 1 }}
                                  transition={{
                                    type: 'spring',
                                    stiffness: 220,
                                    damping: 26,
                                    delay: Math.min(idx * 0.015, 0.25),
                                  }}
                                  style={{
                                    height: `${barHeight}px`,
                                    transformOrigin: 'bottom',
                                  }}
                                  className={`rounded-t-sm bg-primary ${
                                    range === 'week'
                                      ? 'w-5'
                                      : range === 'month'
                                        ? 'w-3.5'
                                        : 'w-3'
                                  }`}
                                />
                              ) : (
                                <div className="h-[2px]" />
                              )}
                            </div>

                            {/* Muted Baseline + Axis Label */}
                            <div className="w-full border-t border-border pt-1.5 text-center">
                              <span
                                className={`block leading-none text-muted-foreground font-medium ${
                                  range === 'year'
                                    ? 'text-[9px]'
                                    : 'text-[10px]'
                                }`}
                              >
                                {bar.label}
                              </span>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </motion.div>
                </AnimatePresence>
              </div>
            </section>

            {/* Section 3: Totals */}
            <section aria-labelledby="insights-totals-heading">
              <div className="flex items-center justify-between gap-3 mb-3">
                <h2
                  id="insights-totals-heading"
                  className="text-xs font-semibold uppercase tracking-wide text-muted-foreground"
                >
                  {STRINGS.insights.totalsHeading}
                </h2>

                <CategoryFilterDropdown
                  selected={totalsCategories}
                  onToggle={(sel) =>
                    setTotalsCategories((prev) =>
                      toggleInsightsCategory(prev, sel)
                    )
                  }
                  ariaLabel={STRINGS.insights.filters.totalsGroupAria}
                />
              </div>

              <div className="rounded-[28px] border border-border bg-card shadow-elevated-card px-5 divide-y divide-border">
                {(
                  [
                    {
                      label: STRINGS.insights.totalsRows.thisWeek,
                      val: totals.thisWeek,
                    },
                    {
                      label: STRINGS.insights.totalsRows.thisMonth,
                      val: totals.thisMonth,
                    },
                    {
                      label: STRINGS.insights.totalsRows.thisYear,
                      val: totals.thisYear,
                    },
                    {
                      label: STRINGS.insights.totalsRows.allTime,
                      val: totals.allTime,
                    },
                  ] as const
                ).map((row) => (
                  <div
                    key={row.label}
                    className="py-4 flex items-center justify-between gap-4"
                  >
                    <span className="text-sm text-muted-foreground">
                      {row.label}
                    </span>
                    <span className="font-serif font-semibold text-base tracking-tight text-foreground tabular-nums">
                      {formatTotalValue(row.val, totals.unit)}
                    </span>
                  </div>
                ))}
              </div>
            </section>

            {/* Section 4: Milestones */}
            <section aria-labelledby="insights-milestones-heading">
              <h2
                id="insights-milestones-heading"
                className="text-xs font-semibold uppercase tracking-wide text-muted-foreground"
              >
                {STRINGS.insights.milestonesHeading}
              </h2>
              <p className="text-sm font-serif italic text-muted-foreground mt-1 mb-4">
                {STRINGS.insights.milestonesSubtitle}
              </p>

              <div className="grid grid-cols-3 gap-3">
                {milestones.map((m) => {
                  const dayLabel = STRINGS.insights.milestoneDay(
                    formatNumber(m.days),
                    m.days === 1
                  );

                  if (m.status === 'reached') {
                    return (
                      <div
                        key={m.days}
                        className="rounded-2xl border border-primary/30 bg-primary/10 p-3.5 min-h-[104px] flex flex-col items-center justify-center text-center gap-1.5"
                      >
                        <CheckCircle2 size={20} className="text-primary shrink-0" />
                        <span className="font-serif font-semibold text-xs tracking-tight text-foreground">
                          {dayLabel}
                        </span>
                      </div>
                    );
                  }

                  if (m.status === 'next') {
                    return (
                      <div
                        key={m.days}
                        className="rounded-2xl border border-primary bg-card shadow-sm shadow-primary/15 p-3.5 min-h-[104px] flex flex-col items-center justify-center text-center gap-1 relative overflow-hidden"
                      >
                        <div
                          aria-hidden="true"
                          className="pointer-events-none absolute inset-0 bg-primary/5"
                        />
                        <Flame
                          size={20}
                          className="text-primary shrink-0 relative z-10"
                        />
                        <span className="font-serif font-semibold text-xs tracking-tight text-foreground relative z-10">
                          {dayLabel}
                        </span>
                        <span className="text-[11px] font-medium text-primary relative z-10">
                          {STRINGS.insights.milestoneToGo(
                            formatNumber(m.remainingDays)
                          )}
                        </span>
                      </div>
                    );
                  }

                  return (
                    <div
                      key={m.days}
                      className="rounded-2xl border border-border bg-card p-3.5 min-h-[104px] flex flex-col items-center justify-center text-center gap-1.5"
                    >
                      <Circle
                        size={20}
                        className="text-muted-foreground/60 shrink-0"
                      />
                      <span className="font-serif font-semibold text-xs tracking-tight text-muted-foreground">
                        {dayLabel}
                      </span>
                    </div>
                  );
                })}
              </div>
            </section>
          </>
        )}
      </div>
    </div>
  );
}
