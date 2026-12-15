import React from 'react';
import { ChevronLeft, Flame, Trophy } from 'lucide-react';
import { BhaktiEntry, SadhanaTarget, TargetHistoryItem } from '../types';
import { daysShowedUp, formatNumber, longestRun } from '../sadhana';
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
  const showedUpCount = daysShowedUp(entries).length;
  const bestRun = longestRun(entries);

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
          /* Section 1: Showing Up */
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
        )}
      </div>
    </div>
  );
}
