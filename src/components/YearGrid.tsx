import React from 'react';
import { Theme } from '../types';

interface YearGridProps {
  theme: Theme;
  categoryTitle: string;
  categoryColor: string;
  logs: Record<string, boolean>;
  onOpenCalendar: () => void;
}

export function YearlyGrid({ theme, categoryTitle, categoryColor, logs, onOpenCalendar }: YearGridProps) {
  return (
    <div className="flex flex-col gap-4">
      <div className="text-sm font-semibold">{categoryTitle}</div>
      <div className="text-xs text-muted-foreground">YearlyGrid placeholder</div>
      <button onClick={onOpenCalendar} className="text-primary text-xs">Open Calendar</button>
    </div>
  );
}
