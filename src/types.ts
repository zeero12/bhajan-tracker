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
