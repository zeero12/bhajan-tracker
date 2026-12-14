import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Check, ChevronDown, Minus, Plus } from 'lucide-react';
import { LogMethod, TargetUnit, Theme } from '../types';
import {
  formatDuration,
  formatNumber,
  maalaToNaam,
  naamToMaala,
  saveTarget,
} from '../sadhana';
import { STRINGS } from '../strings';

interface Onboarding3Props {
  theme: Theme;
  onNext: () => void;
  practiceLevel: 'regular' | 'sometimes' | 'new';
  language: 'en' | 'hi';
}

type PracticeOptionId = LogMethod | 'inapp';

const OPTION_META: Record<
  PracticeOptionId,
  { unit: TargetUnit; step: number }
> = {
  maala: { unit: 'maala', step: 1 },
  counter: { unit: 'naam', step: 100 },
  time: { unit: 'time', step: 5 },
  inapp: { unit: 'naam', step: 100 },
};

const SUGGESTIONS_BY_LEVEL: Record<
  'regular' | 'sometimes' | 'new',
  Record<PracticeOptionId, number> | null
> = {
  new: { maala: 1, counter: 100, time: 5, inapp: 100 },
  sometimes: { maala: 2, counter: 200, time: 10, inapp: 200 },
  regular: null,
};

function createInitialDrafts(
  level: 'regular' | 'sometimes' | 'new'
): Record<PracticeOptionId, string> {
  const defaults = SUGGESTIONS_BY_LEVEL[level];
  return {
    maala: defaults ? String(defaults.maala) : '',
    counter: defaults ? String(defaults.counter) : '',
    time: defaults ? String(defaults.time) : '',
    inapp: defaults ? String(defaults.inapp) : '',
  };
}

export function Onboarding3({
  theme,
  onNext,
  practiceLevel,
  language,
}: Onboarding3Props) {
  const [expandedOption, setExpandedOption] = useState<PracticeOptionId | null>(null);
  const [draftValues, setDraftValues] = useState<Record<PracticeOptionId, string>>(() =>
    createInitialDrafts(practiceLevel)
  );
  const [savedEntries, setSavedEntries] = useState<Partial<Record<PracticeOptionId, number>>>({});
  const [lastSavedOption, setLastSavedOption] = useState<PracticeOptionId | null>(null);

  // Reset drafts and saved entries when OS2 practice level changes
  useEffect(() => {
    setDraftValues(createInitialDrafts(practiceLevel));
    setSavedEntries({});
    setLastSavedOption(null);
    setExpandedOption(null);
  }, [practiceLevel]);

  const handleToggleExpand = (optionId: PracticeOptionId) => {
    setExpandedOption((prev) => (prev === optionId ? null : optionId));
  };

  const handleCheckboxClick = (
    e: React.MouseEvent,
    optionId: PracticeOptionId
  ) => {
    e.stopPropagation();
    if (savedEntries[optionId] !== undefined) {
      setSavedEntries((prev) => {
        const next = { ...prev };
        delete next[optionId];
        return next;
      });
      if (lastSavedOption === optionId) {
        const remaining = (Object.keys(savedEntries) as PracticeOptionId[]).filter(
          (k) => k !== optionId && savedEntries[k] !== undefined
        );
        setLastSavedOption(remaining[remaining.length - 1] ?? null);
      }
    } else {
      setExpandedOption(optionId);
    }
  };

  const handleStep = (optionId: PracticeOptionId, deltaSign: 1 | -1) => {
    const current = parseInt(draftValues[optionId], 10) || 0;
    const step = OPTION_META[optionId].step;
    const nextValue = Math.max(0, current + deltaSign * step);
    setDraftValues((prev) => ({
      ...prev,
      [optionId]: nextValue === 0 ? '' : String(nextValue),
    }));
  };

  const handleInputChange = (optionId: PracticeOptionId, rawValue: string) => {
    const digitsOnly = rawValue.replace(/[^0-9]/g, '');
    setDraftValues((prev) => ({
      ...prev,
      [optionId]: digitsOnly,
    }));
  };

  const handleApplySuggestion = (optionId: PracticeOptionId) => {
    const suggestion = SUGGESTIONS_BY_LEVEL[practiceLevel]?.[optionId];
    if (suggestion === undefined) return;
    setDraftValues((prev) => ({
      ...prev,
      [optionId]: String(suggestion),
    }));
  };

  const handleSaveOption = (optionId: PracticeOptionId) => {
    const numeric = parseInt(draftValues[optionId], 10) || 0;
    if (numeric <= 0) return;

    setSavedEntries((prev) => ({
      ...prev,
      [optionId]: numeric,
    }));
    setLastSavedOption(optionId);
    setExpandedOption(null);
  };

  const savedKeys = (Object.keys(savedEntries) as PracticeOptionId[]).filter(
    (k) => (savedEntries[k] ?? 0) > 0
  );
  const canBegin = savedKeys.length > 0;

  const handleContinue = () => {
    if (!canBegin) return;

    const primaryOption = lastSavedOption && savedEntries[lastSavedOption]
      ? lastSavedOption
      : savedKeys[0];
    const primaryValue = savedEntries[primaryOption] ?? 0;
    const primaryUnit = OPTION_META[primaryOption].unit;

    saveTarget({ unit: primaryUnit, value: primaryValue });
    localStorage.setItem('bhakti_onboarding_complete', 'true');
    localStorage.setItem(
      'bhakti_onboarding_practice',
      JSON.stringify({
        practiceName: 'Naam Jap',
        methods: savedKeys,
        targets: savedEntries,
      })
    );

    onNext();
  };

  const formatSavedBadge = (optionId: PracticeOptionId, value: number) => {
    const unit = OPTION_META[optionId].unit;
    if (unit === 'maala') {
      return STRINGS.onboarding3.suggestionLabel.maala(
        formatNumber(value),
        value === 1
      );
    }
    if (unit === 'naam') {
      return STRINGS.onboarding3.suggestionLabel.naam(formatNumber(value));
    }
    return STRINGS.onboarding3.suggestionLabel.time(formatDuration(value));
  };

  const getConversionLine = (optionId: PracticeOptionId, value: number) => {
    if (value <= 0) return null;
    const unit = OPTION_META[optionId].unit;
    if (unit === 'maala') {
      return STRINGS.onboarding3.conversionMaala(
        formatNumber(value),
        formatNumber(maalaToNaam(value)),
        value === 1
      );
    }
    if (unit === 'naam') {
      const maalas = naamToMaala(value);
      return STRINGS.onboarding3.conversionNaam(
        formatNumber(value),
        formatNumber(maalas),
        maalas === 1
      );
    }
    return STRINGS.onboarding3.conversionTime(formatDuration(value));
  };

  const getUnitPerDayLabel = (optionId: PracticeOptionId, value: number) => {
    const unit = OPTION_META[optionId].unit;
    if (unit === 'naam') return STRINGS.onboarding3.unitPerDay.naam;
    if (unit === 'time') return STRINGS.onboarding3.unitPerDay.time;
    return value === 1
      ? STRINGS.onboarding3.unitPerDay.maalaSingular
      : STRINGS.onboarding3.unitPerDay.maalaPlural;
  };

  return (
    <div className="h-full flex flex-col bg-background overflow-y-auto">
      <div className="px-6 pt-4 pb-2 flex items-center justify-between shrink-0">
        <span className="text-xs font-semibold text-muted-foreground uppercase tracking-widest">
          {STRINGS.onboarding3.stepLabel}
        </span>
        <div />
      </div>

      <div className="mx-6 mb-6 h-1.5 w-full max-w-[calc(100%-3rem)] rounded-full overflow-hidden shrink-0 bg-progress-track">
        <div
          className="h-full rounded-full transition-all duration-500 bg-surface-selected"
          style={{ width: '100%' }}
        />
      </div>

      <div className="px-6 mb-5 shrink-0">
        <h1 className="text-2xl font-semibold text-foreground font-serif leading-tight">
          {STRINGS.onboarding3.title}
        </h1>
        <p className="text-sm text-muted-foreground mt-1.5">
          {STRINGS.onboarding3.subtitle}
        </p>
      </div>

      {/* Four Stacked Vertical Checkbox Cards */}
      <div className="px-6 flex flex-col gap-3 pb-4">
        {STRINGS.onboarding3.trackingOptions.map((option) => {
          const optionId = option.id as PracticeOptionId;
          const isExpanded = expandedOption === optionId;
          const savedVal = savedEntries[optionId];
          const isChecked = savedVal !== undefined;
          const draftStr = draftValues[optionId];
          const draftNum = parseInt(draftStr, 10) || 0;
          const suggestion = SUGGESTIONS_BY_LEVEL[practiceLevel]?.[optionId] ?? null;
          const conversionText = getConversionLine(optionId, draftNum);

          return (
            <div
              key={optionId}
              className={`rounded-[24px] border-b-[6px] shadow-card-3d transition-all duration-200 overflow-hidden ${
                isChecked && !isExpanded
                  ? 'bg-surface-selected border-border-selected'
                  : 'bg-card border-border-3d'
              }`}
            >
              {/* Checkbox Row Header */}
              <div
                role="button"
                tabIndex={0}
                onClick={() => handleToggleExpand(optionId)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    handleToggleExpand(optionId);
                  }
                }}
                aria-expanded={isExpanded}
                className="w-full px-5 py-4 min-h-[60px] flex items-center gap-3.5 cursor-pointer select-none"
              >
                <button
                  type="button"
                  onClick={(e) => handleCheckboxClick(e, optionId)}
                  aria-label={`Toggle ${option.label}`}
                  aria-pressed={isChecked}
                  className="w-11 h-11 -ml-2.5 flex items-center justify-center shrink-0 cursor-pointer"
                >
                  <span
                    className={`w-5 h-5 rounded-md border flex items-center justify-center transition-colors ${
                      isChecked
                        ? isExpanded
                          ? 'bg-primary border-primary text-white'
                          : 'bg-surface-selected-foreground border-surface-selected-foreground text-surface-selected'
                        : 'border-border bg-background text-transparent'
                    }`}
                  >
                    <Check size={13} strokeWidth={3} />
                  </span>
                </button>

                <span
                  className={`text-base font-semibold flex-1 ${
                    isChecked && !isExpanded
                      ? 'text-surface-selected-foreground'
                      : 'text-foreground'
                  }`}
                >
                  {option.label}
                </span>

                {isChecked && (
                  <span
                    className={`px-3 py-1 rounded-full text-xs font-semibold ${
                      isExpanded
                        ? 'bg-primary/15 text-primary'
                        : 'bg-surface-selected-badge text-surface-selected-foreground'
                    }`}
                  >
                    {formatSavedBadge(optionId, savedVal)}
                  </span>
                )}

                <ChevronDown
                  size={18}
                  className={`transition-transform duration-200 shrink-0 ${
                    isExpanded ? 'rotate-180' : ''
                  } ${
                    isChecked && !isExpanded
                      ? 'text-surface-selected-subtle'
                      : 'text-chevron-muted'
                  }`}
                />
              </div>

              {/* Enlarged Target Input Panel */}
              <AnimatePresence initial={false}>
                {isExpanded && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.2, ease: 'easeInOut' }}
                    className="overflow-hidden"
                  >
                    <div className="px-5 pb-5 pt-2 border-t border-border/50 flex flex-col gap-3">
                      <div className="flex items-center justify-between gap-2 pt-1">
                        <button
                          type="button"
                          onClick={() => handleStep(optionId, -1)}
                          aria-label={`Decrease ${option.label}`}
                          className="w-12 h-12 min-w-[44px] min-h-[44px] rounded-full bg-muted text-foreground flex items-center justify-center active:scale-95 transition-transform duration-100 cursor-pointer shrink-0"
                        >
                          <Minus size={20} />
                        </button>

                        <div className="flex-1 min-w-0">
                          <input
                            type="text"
                            inputMode="numeric"
                            pattern="[0-9]*"
                            value={draftStr}
                            onChange={(e) => handleInputChange(optionId, e.target.value)}
                            placeholder={STRINGS.onboarding3.inputPlaceholder}
                            aria-label={`${option.label} target`}
                            className={`w-full text-center bg-transparent border-b-2 border-primary pb-1.5 outline-none min-h-[48px] transition-colors ${
                              draftStr
                                ? 'text-3xl font-bold text-primary'
                                : 'text-xs font-medium text-foreground placeholder:text-muted-foreground'
                            }`}
                          />
                        </div>

                        <button
                          type="button"
                          onClick={() => handleStep(optionId, 1)}
                          aria-label={`Increase ${option.label}`}
                          className="w-12 h-12 min-w-[44px] min-h-[44px] rounded-full bg-muted text-foreground flex items-center justify-center active:scale-95 transition-transform duration-100 cursor-pointer shrink-0"
                        >
                          <Plus size={20} />
                        </button>
                      </div>

                      <div className="text-center">
                        <p className="text-xs font-medium text-foreground">
                          {getUnitPerDayLabel(optionId, draftNum)}
                        </p>
                        {conversionText && (
                          <p className="text-xs font-medium text-muted-foreground mt-0.5">
                            {conversionText}
                          </p>
                        )}
                      </div>

                      {suggestion !== null && (
                        <div className="flex items-center justify-center gap-2 flex-wrap">
                          <span className="text-xs text-muted-foreground">
                            {STRINGS.onboarding3.suggestionPrefix}
                          </span>
                          <button
                            type="button"
                            onClick={() => handleApplySuggestion(optionId)}
                            className={`min-h-[44px] px-3.5 py-1.5 rounded-full text-xs font-semibold border transition-colors cursor-pointer ${
                              draftNum === suggestion
                                ? 'bg-surface-selected text-surface-selected-foreground border-border-selected'
                                : 'bg-background text-foreground border-border-3d'
                            }`}
                          >
                            {formatSavedBadge(optionId, suggestion)}
                          </button>
                        </div>
                      )}

                      <button
                        type="button"
                        onClick={() => handleSaveOption(optionId)}
                        disabled={draftNum <= 0}
                        className={`w-full min-h-[48px] py-3 rounded-2xl text-sm font-semibold transition-all duration-150 flex items-center justify-center ${
                          draftNum > 0
                            ? 'bg-surface-selected text-surface-selected-foreground active:scale-[0.98] cursor-pointer'
                            : 'bg-muted text-muted-foreground cursor-not-allowed pointer-events-none'
                        }`}
                      >
                        {STRINGS.onboarding3.enterButton}
                      </button>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          );
        })}
      </div>

      <p className="px-6 text-center text-xs text-muted-foreground mb-4 shrink-0">
        {STRINGS.onboarding3.changeAnytime}
      </p>

      <div className="mt-auto mx-6 mb-8 shrink-0 pb-2">
        <button
          type="button"
          onClick={handleContinue}
          disabled={!canBegin}
          className={`w-full py-4 rounded-2xl font-semibold text-[15px] min-h-[56px] transition-all duration-200 flex items-center justify-center ${
            !canBegin
              ? 'bg-muted text-muted-foreground cursor-not-allowed pointer-events-none'
              : 'bg-primary text-white active:scale-[0.98] shadow-lg shadow-primary/20 cursor-pointer'
          }`}
        >
          {STRINGS.onboarding3.cta}
        </button>
      </div>
    </div>
  );
}
