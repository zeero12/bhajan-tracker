import { BhaktiEntry, LogMethod, SadhanaTarget, TargetUnit } from './types';

export const NAAM_PER_MAALA = 108;
export const TARGET_STORAGE_KEY = 'bhakti_target';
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
  percent: number;
  hasApproxNaam: boolean;
}

/**
 * Calculate today's progress toward the user's target.
 * - For a naam or maala target, sums naamEquivalent across all of today's entries.
 * - For a time target, sums only today's time entries (in minutes).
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
      hasApproxNaam,
    };
  }

  if (target.unit === 'time') {
    const percent =
      target.value > 0
        ? Math.min(100, Math.round((completedMinutes / target.value) * 100))
        : 0;
    return {
      unit: 'time',
      targetValue: target.value,
      currentValue: completedMinutes,
      completedNaam,
      completedMaalas,
      completedMinutes,
      percent,
      hasApproxNaam,
    };
  }

  if (target.unit === 'maala') {
    const targetNaam = maalaToNaam(target.value);
    const percent =
      targetNaam > 0
        ? Math.min(100, Math.round((completedNaam / targetNaam) * 100))
        : 0;
    return {
      unit: 'maala',
      targetValue: target.value,
      currentValue: completedMaalas,
      completedNaam,
      completedMaalas,
      completedMinutes,
      percent,
      hasApproxNaam,
    };
  }

  const percent =
    target.value > 0
      ? Math.min(100, Math.round((completedNaam / target.value) * 100))
      : 0;
  return {
    unit: 'naam',
    targetValue: target.value,
    currentValue: completedNaam,
    completedNaam,
    completedMaalas,
    completedMinutes,
    percent,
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

/** Read the saved daily target from localStorage, or return null if none is valid. */
export function loadTarget(): SadhanaTarget | null {
  try {
    const raw = localStorage.getItem(TARGET_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<SadhanaTarget>;
    if (
      (parsed.unit === 'naam' || parsed.unit === 'maala' || parsed.unit === 'time') &&
      typeof parsed.value === 'number' &&
      Number.isFinite(parsed.value) &&
      parsed.value > 0
    ) {
      return { unit: parsed.unit, value: parsed.value };
    }
    return null;
  } catch {
    return null;
  }
}

/** Save the daily target to localStorage. */
export function saveTarget(target: SadhanaTarget): void {
  localStorage.setItem(TARGET_STORAGE_KEY, JSON.stringify(target));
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
