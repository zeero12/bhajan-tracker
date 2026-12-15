import React from 'react';
import { ChevronLeft } from 'lucide-react';
import { BhaktiEntry, SadhanaTarget, TargetHistoryItem } from '../types';
import { STRINGS } from '../strings';

interface InsightsScreenProps {
  entries: BhaktiEntry[];
  target: SadhanaTarget | null;
  targetHistory: TargetHistoryItem[];
  onBack: () => void;
}

export function InsightsScreen({
  entries,
  target: _target,
  targetHistory: _targetHistory,
  onBack,
}: InsightsScreenProps) {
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
        ) : null}
      </div>
    </div>
  );
}
