export type Theme = 'light' | 'dark';

export type ViewMode = 'today' | 'week' | 'year';

export interface CategoryState {
  id: string;
  name: string;
  subtitle?: string;
  icon: string;
  color: string;
  trackingType: 'checkbox' | 'daily_target';
  goalType?: 'numeric' | 'timer' | 'checklist' | 'streak_only';
  goalCondition?: 'at_least' | 'less_than' | 'exactly' | 'any_value';
  goalValue?: number;
  goalUnit?: string;
  goalDuration?: string;
  checklistItems?: string[];
  checklistSuccessCount?: number;
  habitStatement?: string;
  description?: string;
  useNaamJapScreen?: boolean;
  trackingMode?: 'manual' | 'inapp';
  isArchived?: boolean;
  logs: Record<string, boolean | number>;
  streak: number;
  longestStreak: number;
  createdAt: string;
}

export interface SadhanaEntry {
  date: string;
  count: number;
  duration?: number;
}

export type TargetUnit = 'naam' | 'maala' | 'time';

export interface SadhanaTarget {
  unit: TargetUnit;
  /** Daily target value (stored in minutes when unit is 'time'). */
  value: number;
}

export type LogMethod = 'maala' | 'counter' | 'time';

export type ChantSource = 'tap' | 'type';

export type InsightsCategory = 'maala' | 'counter' | 'inapp' | 'time' | 'typing';

export interface BhaktiEntry {
  id: string;
  /** Local calendar date (YYYY-MM-DD), rolling over at local midnight. */
  date: string;
  method: LogMethod;
  /** Optional specific practice category (e.g. 'inapp' or 'typing') without changing storage format. */
  category?: InsightsCategory;
  /** Optional source when logged from the Naam Jap screen ('tap' or 'type'). */
  source?: ChantSource;
  /** Maalas, counter clicks, or minutes depending on method. */
  value: number;
  /** Optional approximate naam count for time entries only. */
  approxNaam?: number;
  createdAt: string;
}

export interface MantraDefinition {
  id: string;
  name: string;
  lines: string[];
  /** Number of times the mantra appears on one typing screen. */
  screenRepeat: number;
}

export interface TargetHistoryItem {
  /** Local YYYY-MM-DD date when this target took effect. */
  startDate: string;
  target: SadhanaTarget;
}

export type HeatmapLevel = 0 | 1 | 2 | 3;
