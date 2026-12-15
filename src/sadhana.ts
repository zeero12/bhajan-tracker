import {
  BhaktiEntry,
  HeatmapLevel,
  LogMethod,
  SadhanaTarget,
  TargetHistoryItem,
  TargetUnit,
} from './types';

export const NAAM_PER_MAALA = 108;
export const TARGET_STORAGE_KEY = 'bhakti_target';
export const TARGET_HISTORY_STORAGE_KEY = 'bhakti_target_history';
export const ENTRIES_STORAGE_KEY = 'bhakti_entries';

/** Round a number to at most 2 decimal places for clean display. */
function roundToTwoDecimals(n: number): number {
  return Math.round(n * 100) / 100;
}

/** Return the local calendar date as YYYY-MM-DD so days roll over at local midnight. */
export function getLocalDateString(date: Date = new Date()): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

/** Convert a number of maalas into naam (1 maala = 108 naam). */
export function maalaToNaam(maalas: number): number {
  return maalas * NAAM_PER_MAALA;
}

/** Convert a number of naam into maalas, rounded to 2 decimal places when needed. */
export function naamToMaala(naam: number): number {
  return roundToTwoDecimals(naam / NAAM_PER_MAALA);
}

/**
 * Return how many naam an entry counts for:
 * - maala: value * 108
 * - counter: value
 * - time: optional approxNaam (or 0 if none was entered)
 */
export function naamEquivalent(
  entry: Pick<BhaktiEntry, 'method' | 'value' | 'approxNaam'>
): number {
  if (entry.method === 'maala') {
    return entry.value * NAAM_PER_MAALA;
  }
  if (entry.method === 'counter') {
    return entry.value;
  }
  return entry.approxNaam ?? 0;
}

export interface TodayProgress {
  unit: TargetUnit;
  targetValue: number;
  /** Progress measured in the target's chosen unit (naam, maala, or minutes). */
  currentValue: number;
  completedNaam: number;
  completedMaalas: number;
  completedMinutes: number;
  /** Progress percentage capped 0-100 for bars and rings. */
  percent: number;
  /** Uncapped progress ratio (e.g. 1.5 for 150%). */
  rawRatio: number;
  /** Uncapped percentage rounded safely without crossing 100%/150% boundaries early. */
  rawPercent: number;
  hasApproxNaam: boolean;
}

/** Format a raw progress ratio into a display percentage that respects 100% and 150% thresholds. */
function ratioToDisplayPercent(ratio: number): number {
  if (ratio <= 0) return 0;
  const rounded = Math.round(ratio * 100);
  if (ratio < 1 && rounded >= 100) return 99;
  if (ratio < 1.5 && rounded >= 150) return 149;
  return rounded;
}

/**
 * Calculate a day's progress toward a target.
 * - For a naam or maala target, sums naamEquivalent across all of that day's entries.
 * - For a time target, sums only that day's time entries (in minutes).
 */
export function progressToday(
  target: SadhanaTarget | null,
  entries: BhaktiEntry[],
  todayStr: string = getLocalDateString()
): TodayProgress {
  const todayEntries = entries.filter((entry) => entry.date === todayStr);
  const completedNaam = todayEntries.reduce(
    (sum, entry) => sum + naamEquivalent(entry),
    0
  );
  const completedMinutes = todayEntries
    .filter((entry) => entry.method === 'time')
    .reduce((sum, entry) => sum + entry.value, 0);
  const completedMaalas = naamToMaala(completedNaam);
  const hasApproxNaam = todayEntries.some(
    (entry) => entry.method === 'time' && (entry.approxNaam ?? 0) > 0
  );

  if (!target) {
    return {
      unit: 'naam',
      targetValue: 0,
      currentValue: completedNaam,
      completedNaam,
      completedMaalas,
      completedMinutes,
      percent: 0,
      rawRatio: 0,
      rawPercent: 0,
      hasApproxNaam,
    };
  }

  if (target.unit === 'time') {
    const rawRatio = target.value > 0 ? completedMinutes / target.value : 0;
    const rawPercent = ratioToDisplayPercent(rawRatio);
    return {
      unit: 'time',
      targetValue: target.value,
      currentValue: completedMinutes,
      completedNaam,
      completedMaalas,
      completedMinutes,
      percent: Math.min(100, rawPercent),
      rawRatio,
      rawPercent,
      hasApproxNaam,
    };
  }

  if (target.unit === 'maala') {
    const targetNaam = maalaToNaam(target.value);
    const rawRatio = targetNaam > 0 ? completedNaam / targetNaam : 0;
    const rawPercent = ratioToDisplayPercent(rawRatio);
    return {
      unit: 'maala',
      targetValue: target.value,
      currentValue: completedMaalas,
      completedNaam,
      completedMaalas,
      completedMinutes,
      percent: Math.min(100, rawPercent),
      rawRatio,
      rawPercent,
      hasApproxNaam,
    };
  }

  const rawRatio = target.value > 0 ? completedNaam / target.value : 0;
  const rawPercent = ratioToDisplayPercent(rawRatio);
  return {
    unit: 'naam',
    targetValue: target.value,
    currentValue: completedNaam,
    completedNaam,
    completedMaalas,
    completedMinutes,
    percent: Math.min(100, rawPercent),
    rawRatio,
    rawPercent,
    hasApproxNaam,
  };
}

export interface MethodBreakdownGroup {
  method: LogMethod;
  entries: BhaktiEntry[];
  /** Sum of raw entry values in this group (naam, maalas, or minutes). */
  subtotalValue: number;
  /** Sum of naamEquivalent for this group. */
  subtotalNaam: number;
  hasApproxNaam: boolean;
}

export interface TodayBreakdown {
  groups: MethodBreakdownGroup[];
  totalNaam: number;
  totalMaalas: number;
  totalMinutes: number;
  hasApproxNaam: boolean;
}

const METHOD_DISPLAY_ORDER: LogMethod[] = ['counter', 'maala', 'time'];

/**
 * Group today's entries by method (counter, maala, time) with subtotals for each
 * used method and grand totals in both maalas and naam.
 */
export function todayBreakdown(
  entries: BhaktiEntry[],
  todayStr: string = getLocalDateString()
): TodayBreakdown {
  const todayEntries = entries.filter((entry) => entry.date === todayStr);
  const groups: MethodBreakdownGroup[] = [];

  for (const method of METHOD_DISPLAY_ORDER) {
    const groupEntries = todayEntries.filter((entry) => entry.method === method);
    if (groupEntries.length === 0) continue;

    const subtotalValue = groupEntries.reduce((sum, entry) => sum + entry.value, 0);
    const subtotalNaam = groupEntries.reduce(
      (sum, entry) => sum + naamEquivalent(entry),
      0
    );
    const hasApproxNaam =
      method === 'time' &&
      groupEntries.some((entry) => (entry.approxNaam ?? 0) > 0);

    groups.push({
      method,
      entries: groupEntries,
      subtotalValue,
      subtotalNaam,
      hasApproxNaam,
    });
  }

  const totalNaam = todayEntries.reduce(
    (sum, entry) => sum + naamEquivalent(entry),
    0
  );
  const totalMinutes = todayEntries
    .filter((entry) => entry.method === 'time')
    .reduce((sum, entry) => sum + entry.value, 0);
  const hasApproxNaam = todayEntries.some(
    (entry) => entry.method === 'time' && (entry.approxNaam ?? 0) > 0
  );

  return {
    groups,
    totalNaam,
    totalMaalas: naamToMaala(totalNaam),
    totalMinutes,
    hasApproxNaam,
  };
}

export interface WeekDot {
  date: string;
  label: string;
  shortLabel: string;
  showedUp: boolean;
  isToday: boolean;
}

const WEEKDAY_LABELS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const WEEKDAY_SHORT_LABELS = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];

/**
 * Build the current Monday-to-Sunday week, marking each day showedUp: true
 * when at least one entry exists for that local date.
 */
export function weekDots(
  entries: BhaktiEntry[],
  referenceDate: Date = new Date()
): WeekDot[] {
  const entryDates = new Set(entries.map((entry) => entry.date));
  const todayStr = getLocalDateString(referenceDate);

  const dayOfWeek = referenceDate.getDay(); // 0 = Sunday, 1 = Monday, ..., 6 = Saturday
  const offsetToMonday = dayOfWeek === 0 ? -6 : 1 - dayOfWeek;

  const monday = new Date(
    referenceDate.getFullYear(),
    referenceDate.getMonth(),
    referenceDate.getDate() + offsetToMonday
  );

  const dots: WeekDot[] = [];
  for (let i = 0; i < 7; i++) {
    const dayDate = new Date(
      monday.getFullYear(),
      monday.getMonth(),
      monday.getDate() + i
    );
    const dateStr = getLocalDateString(dayDate);
    dots.push({
      date: dateStr,
      label: WEEKDAY_LABELS[i],
      shortLabel: WEEKDAY_SHORT_LABELS[i],
      showedUp: entryDates.has(dateStr),
      isToday: dateStr === todayStr,
    });
  }

  return dots;
}

export interface LifetimeTotals {
  maalas: number;
  naam: number;
  timeMinutes: number;
  hasApproximateCounts: boolean;
}

/**
 * Sum all entries across all time into maalas, naam, and time minutes,
 * and note whether any time entry included an approximate naam count.
 */
export function lifetimeTotals(entries: BhaktiEntry[]): LifetimeTotals {
  const naam = entries.reduce((sum, entry) => sum + naamEquivalent(entry), 0);
  const timeMinutes = entries
    .filter((entry) => entry.method === 'time')
    .reduce((sum, entry) => sum + entry.value, 0);
  const hasApproximateCounts = entries.some(
    (entry) => entry.method === 'time' && (entry.approxNaam ?? 0) > 0
  );

  return {
    maalas: naamToMaala(naam),
    naam,
    timeMinutes,
    hasApproximateCounts,
  };
}

const indianNumberFormatter = new Intl.NumberFormat('en-IN', {
  maximumFractionDigits: 2,
});

/** Format numbers using Indian digit grouping (for example, 1,00,000). */
export function formatNumber(n: number): string {
  return indianNumberFormatter.format(n);
}

/** Format a duration in minutes into a concise string like "1h 20m". */
export function formatDuration(minutes: number): string {
  const wholeMinutes = Math.max(0, Math.round(minutes));
  const hours = Math.floor(wholeMinutes / 60);
  const remainingMinutes = wholeMinutes % 60;

  if (hours === 0) return `${remainingMinutes}m`;
  if (remainingMinutes === 0) return `${hours}h`;
  return `${hours}h ${remainingMinutes}m`;
}

function isValidTarget(item: unknown): item is SadhanaTarget {
  if (!item || typeof item !== 'object') return false;
  const t = item as Partial<SadhanaTarget>;
  return (
    (t.unit === 'naam' || t.unit === 'maala' || t.unit === 'time') &&
    typeof t.value === 'number' &&
    Number.isFinite(t.value) &&
    t.value > 0
  );
}

/** Read the saved daily target from localStorage, or return null if none is valid. */
export function loadTarget(): SadhanaTarget | null {
  try {
    const raw = localStorage.getItem(TARGET_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    return isValidTarget(parsed) ? { unit: parsed.unit, value: parsed.value } : null;
  } catch {
    return null;
  }
}

/** Read target change history from localStorage, sorted ascending by startDate. */
export function loadTargetHistory(): TargetHistoryItem[] {
  try {
    const raw = localStorage.getItem(TARGET_HISTORY_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter(
        (item): item is TargetHistoryItem =>
          Boolean(item) &&
          typeof item.startDate === 'string' &&
          isValidTarget(item.target)
      )
      .map((item) => ({
        startDate: item.startDate,
        target: { unit: item.target.unit, value: item.target.value },
      }))
      .sort((a, b) => a.startDate.localeCompare(b.startDate));
  } catch {
    return [];
  }
}

/** Save target history to localStorage, sorted ascending by startDate. */
export function saveTargetHistory(history: TargetHistoryItem[]): void {
  const sorted = [...history].sort((a, b) =>
    a.startDate.localeCompare(b.startDate)
  );
  localStorage.setItem(TARGET_HISTORY_STORAGE_KEY, JSON.stringify(sorted));
}

/** Return the earliest entry date (YYYY-MM-DD), or null when there are no entries. */
export function getFirstEntryDate(entries: BhaktiEntry[]): string | null {
  if (entries.length === 0) return null;
  let earliest = entries[0].date;
  for (const entry of entries) {
    if (entry.date < earliest) {
      earliest = entry.date;
    }
  }
  return earliest;
}

/**
 * Save the daily target to localStorage and record it in bhakti_target_history
 * starting from effectiveDate (today by default) so past days keep their original target.
 */
export function saveTarget(
  target: SadhanaTarget,
  effectiveDate: string = getLocalDateString()
): void {
  const previousTarget = loadTarget();
  const nextHistory = loadTargetHistory();

  if (nextHistory.length === 0 && previousTarget !== null) {
    const firstEntryDate = getFirstEntryDate(loadEntries());
    if (firstEntryDate && firstEntryDate < effectiveDate) {
      nextHistory.push({
        startDate: firstEntryDate,
        target: previousTarget,
      });
    }
  }

  const existingIndex = nextHistory.findIndex(
    (item) => item.startDate === effectiveDate
  );
  if (existingIndex >= 0) {
    nextHistory[existingIndex] = { startDate: effectiveDate, target };
  } else {
    nextHistory.push({ startDate: effectiveDate, target });
  }

  localStorage.setItem(TARGET_STORAGE_KEY, JSON.stringify(target));
  saveTargetHistory(nextHistory);
}

/** Read all logged entries from localStorage, or return an empty list. */
export function loadEntries(): BhaktiEntry[] {
  try {
    const raw = localStorage.getItem(ENTRIES_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (item): item is BhaktiEntry =>
        Boolean(item) &&
        typeof item.id === 'string' &&
        typeof item.date === 'string' &&
        (item.method === 'maala' || item.method === 'counter' || item.method === 'time') &&
        typeof item.value === 'number' &&
        Number.isFinite(item.value)
    );
  } catch {
    return [];
  }
}

/** Save the full list of logged entries to localStorage. */
export function saveEntries(entries: BhaktiEntry[]): void {
  localStorage.setItem(ENTRIES_STORAGE_KEY, JSON.stringify(entries));
}

/** Return a local YYYY-MM-DD date shifted by daysOffset (for example, -1 for yesterday). */
export function getRelativeLocalDateString(
  daysOffset: number,
  baseDate: Date = new Date()
): string {
  const shifted = new Date(
    baseDate.getFullYear(),
    baseDate.getMonth(),
    baseDate.getDate() + daysOffset
  );
  return getLocalDateString(shifted);
}

/** Return the most recently created entry, or null if none exist. */
export function getLastEntry(entries: BhaktiEntry[]): BhaktiEntry | null {
  if (entries.length === 0) return null;
  const sorted = [...entries].sort((a, b) =>
    b.createdAt.localeCompare(a.createdAt)
  );
  return sorted[0] ?? null;
}

/**
 * Pick the default logging method:
 * uses the last logged entry's method, or falls back to the user's target unit.
 */
export function getLastUsedMethod(
  entries: BhaktiEntry[],
  target: SadhanaTarget | null
): LogMethod {
  const last = getLastEntry(entries);
  if (last) return last.method;
  if (target?.unit === 'time') return 'time';
  if (target?.unit === 'naam') return 'counter';
  return 'maala';
}

/** Return up to `limit` unique recent values logged for the given method. */
export function getRecentValuesForMethod(
  entries: BhaktiEntry[],
  method: LogMethod,
  limit: number = 3
): number[] {
  const sorted = [...entries]
    .filter((entry) => entry.method === method && entry.value > 0)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));

  const seen = new Set<number>();
  const recent: number[] = [];
  for (const entry of sorted) {
    if (!seen.has(entry.value)) {
      seen.add(entry.value);
      recent.push(entry.value);
      if (recent.length >= limit) break;
    }
  }
  return recent;
}

/** Return the most recent approximate naam count entered on a time entry, or null. */
export function getLastApproxNaam(entries: BhaktiEntry[]): number | null {
  const sorted = [...entries]
    .filter(
      (entry) =>
        entry.method === 'time' &&
        typeof entry.approxNaam === 'number' &&
        entry.approxNaam > 0
    )
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));

  return sorted[0]?.approxNaam ?? null;
}

/**
 * Determine which target was in effect on a specific local YYYY-MM-DD date.
 * - Uses the latest entry in bhakti_target_history with startDate <= dateStr.
 * - For existing data with no history, treats currentTarget as in effect from firstEntryDate.
 */
export function getTargetForDate(
  dateStr: string,
  currentTarget: SadhanaTarget | null,
  history: TargetHistoryItem[],
  firstEntryDate: string | null,
  todayStr: string = getLocalDateString()
): SadhanaTarget | null {
  if (history.length > 0) {
    const sorted = [...history].sort((a, b) =>
      a.startDate.localeCompare(b.startDate)
    );
    let matched: SadhanaTarget | null = null;
    for (const item of sorted) {
      if (item.startDate <= dateStr) {
        matched = item.target;
      } else {
        break;
      }
    }
    if (matched) return matched;
    if (firstEntryDate !== null && dateStr >= firstEntryDate) {
      return sorted[0].target;
    }
    return null;
  }

  if (!currentTarget) return null;
  if (firstEntryDate !== null && dateStr >= firstEntryDate) {
    return currentTarget;
  }
  if (firstEntryDate === null && dateStr === todayStr) {
    return currentTarget;
  }
  return null;
}

/**
 * Map a day's progress ratio against its target into the 4 heatmap levels:
 * - 0: no activity
 * - 1: some activity, under 100%
 * - 2: 100% up to under 150%
 * - 3: 150% or more
 */
export function getHeatmapLevel(
  progress: TodayProgress,
  target: SadhanaTarget | null
): HeatmapLevel {
  if (!target) {
    return progress.completedNaam > 0 || progress.completedMinutes > 0 ? 1 : 0;
  }
  if (progress.rawRatio <= 0) return 0;
  if (progress.rawRatio < 1) return 1;
  if (progress.rawRatio < 1.5) return 2;
  return 3;
}

export interface HeatmapDayCell {
  date: string;
  inYear: boolean;
  isToday: boolean;
  isFuture: boolean;
  isPreEntry: boolean;
  status: 'spacer' | 'faint' | 'active';
  level: HeatmapLevel | null;
  target: SadhanaTarget | null;
  progress: TodayProgress | null;
}

export interface HeatmapMonthHeader {
  monthIndex: number;
  label: string;
  weekIndex: number;
}

export interface YearHeatmapData {
  year: number;
  weeks: HeatmapDayCell[][];
  monthHeaders: HeatmapMonthHeader[];
  currentWeekIndex: number;
}

const MONTH_SHORT_NAMES = [
  'JAN',
  'FEB',
  'MAR',
  'APR',
  'MAY',
  'JUN',
  'JUL',
  'AUG',
  'SEP',
  'OCT',
  'NOV',
  'DEC',
];

/**
 * Build a Monday-to-Sunday GitHub-style calendar grid for a full year.
 * Handles Dec/Jan week boundaries cleanly with spacer cells outside the selected year,
 * supports leap years automatically, and reuses progressToday for every active day.
 */
export function buildYearHeatmap(
  year: number,
  entries: BhaktiEntry[],
  currentTarget: SadhanaTarget | null,
  targetHistory: TargetHistoryItem[],
  referenceDate: Date = new Date()
): YearHeatmapData {
  const todayStr = getLocalDateString(referenceDate);
  const firstEntryDate = getFirstEntryDate(entries);

  const jan1 = new Date(year, 0, 1);
  const dec31 = new Date(year, 11, 31);

  const startOffset = jan1.getDay() === 0 ? -6 : 1 - jan1.getDay();
  const endOffset = dec31.getDay() === 0 ? 0 : 7 - dec31.getDay();

  const startMonday = new Date(year, 0, 1 + startOffset);
  const endSunday = new Date(year, 11, 31 + endOffset);

  const weeks: HeatmapDayCell[][] = [];
  const monthHeaders: HeatmapMonthHeader[] = [];
  let currentWeekIndex = -1;
  let lastActiveWeekIndex = -1;

  const cursor = new Date(
    startMonday.getFullYear(),
    startMonday.getMonth(),
    startMonday.getDate()
  );

  while (cursor <= endSunday) {
    const weekIndex = weeks.length;
    const weekCells: HeatmapDayCell[] = [];

    for (let dayIdx = 0; dayIdx < 7; dayIdx++) {
      const cellDate = new Date(
        cursor.getFullYear(),
        cursor.getMonth(),
        cursor.getDate() + dayIdx
      );
      const dateStr = getLocalDateString(cellDate);
      const inYear = cellDate.getFullYear() === year;

      if (!inYear) {
        weekCells.push({
          date: dateStr,
          inYear: false,
          isToday: false,
          isFuture: false,
          isPreEntry: false,
          status: 'spacer',
          level: null,
          target: null,
          progress: null,
        });
        continue;
      }

      if (cellDate.getDate() === 1) {
        const monthIndex = cellDate.getMonth();
        monthHeaders.push({
          monthIndex,
          label: MONTH_SHORT_NAMES[monthIndex],
          weekIndex,
        });
      }

      const isToday = dateStr === todayStr;
      if (isToday) {
        currentWeekIndex = weekIndex;
      }

      const isFuture = dateStr > todayStr;
      const isPreEntry =
        firstEntryDate !== null
          ? dateStr < firstEntryDate
          : dateStr < todayStr;

      if (isFuture || isPreEntry) {
        weekCells.push({
          date: dateStr,
          inYear: true,
          isToday,
          isFuture,
          isPreEntry,
          status: 'faint',
          level: null,
          target: null,
          progress: null,
        });
        continue;
      }

      const dayTarget = getTargetForDate(
        dateStr,
        currentTarget,
        targetHistory,
        firstEntryDate,
        todayStr
      );
      const dayProgress = progressToday(dayTarget, entries, dateStr);
      const level = getHeatmapLevel(dayProgress, dayTarget);
      lastActiveWeekIndex = weekIndex;

      weekCells.push({
        date: dateStr,
        inYear: true,
        isToday,
        isFuture: false,
        isPreEntry: false,
        status: 'active',
        level,
        target: dayTarget,
        progress: dayProgress,
      });
    }

    weeks.push(weekCells);
    cursor.setDate(cursor.getDate() + 7);
  }

  if (currentWeekIndex === -1) {
    currentWeekIndex =
      lastActiveWeekIndex >= 0
        ? lastActiveWeekIndex
        : year < referenceDate.getFullYear()
          ? Math.max(0, weeks.length - 1)
          : 0;
  }

  return {
    year,
    weeks,
    monthHeaders,
    currentWeekIndex,
  };
}
