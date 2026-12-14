import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { Check, Minus, Plus } from 'lucide-react';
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

const UNIT_STEPS: Record<TargetUnit, number> = {
  naam: 100,
  maala: 1,
  time: 5,
};

const SUGGESTIONS_BY_LEVEL: Record<
  'regular' | 'sometimes' | 'new',
  Record<TargetUnit, number> | null
> = {
  new: { maala: 1, naam: 100, time: 5 },
  sometimes: { maala: 2, naam: 200, time: 10 },
  regular: null,
};

export function Onboarding3({
  theme,
  onNext,
  practiceLevel,
  language,
}: Onboarding3Props) {
  const [unit, setUnit] = useState<TargetUnit>('naam');
  const [inputValue, setInputValue] = useState<string>(() => {
    const defaults = SUGGESTIONS_BY_LEVEL[practiceLevel];
    return defaults ? String(defaults.naam) : '';
  });
  const [hasEditedValue, setHasEditedValue] = useState(false);
  const [selectedMethods, setSelectedMethods] = useState<PracticeOptionId[]>([]);

  // Keep suggestion behavior aligned when OS2 level changes
  useEffect(() => {
    const defaults = SUGGESTIONS_BY_LEVEL[practiceLevel];
    setHasEditedValue(false);
    setInputValue(defaults ? String(defaults[unit]) : '');
  }, [practiceLevel]);

  const numericValue = parseInt(inputValue, 10) || 0;
  const currentSuggestion = SUGGESTIONS_BY_LEVEL[practiceLevel]?.[unit] ?? null;

  const handleSelectUnit = (nextUnit: TargetUnit) => {
    setUnit(nextUnit);
    const defaults = SUGGESTIONS_BY_LEVEL[practiceLevel];
    if (!hasEditedValue) {
      setInputValue(defaults ? String(defaults[nextUnit]) : '');
    }
  };

  const handleStep = (deltaSign: 1 | -1) => {
    const step = UNIT_STEPS[unit];
    const nextValue = Math.max(0, numericValue + deltaSign * step);
    setHasEditedValue(true);
    setInputValue(nextValue === 0 ? '' : String(nextValue));
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const digitsOnly = e.target.value.replace(/[^0-9]/g, '');
    setHasEditedValue(true);
    setInputValue(digitsOnly);
  };

  const handleApplySuggestion = () => {
    if (currentSuggestion === null) return;
    setHasEditedValue(false);
    setInputValue(String(currentSuggestion));
  };

  const toggleMethod = (methodId: PracticeOptionId) => {
    setSelectedMethods((prev) =>
      prev.includes(methodId)
        ? prev.filter((item) => item !== methodId)
        : [...prev, methodId]
    );
  };

  const handleContinue = () => {
    if (numericValue <= 0) return;

    saveTarget({ unit, value: numericValue });
    localStorage.setItem('bhakti_onboarding_complete', 'true');
    localStorage.setItem(
      'bhakti_onboarding_practice',
      JSON.stringify({
        practiceName: 'Naam Jap',
        methods: selectedMethods,
      })
    );

    onNext();
  };

  const getConversionLine = () => {
    if (numericValue <= 0) return null;

    if (unit === 'maala') {
      const naamCount = maalaToNaam(numericValue);
      return STRINGS.onboarding3.conversionMaala(
        formatNumber(numericValue),
        formatNumber(naamCount),
        numericValue === 1
      );
    }

    if (unit === 'naam') {
      const maalaCount = naamToMaala(numericValue);
      return STRINGS.onboarding3.conversionNaam(
        formatNumber(numericValue),
        formatNumber(maalaCount),
        maalaCount === 1
      );
    }

    return STRINGS.onboarding3.conversionTime(formatDuration(numericValue));
  };

  const getUnitPerDayLabel = () => {
    if (unit === 'naam') return STRINGS.onboarding3.unitPerDay.naam;
    if (unit === 'time') return STRINGS.onboarding3.unitPerDay.time;
    return numericValue === 1
      ? STRINGS.onboarding3.unitPerDay.maalaSingular
      : STRINGS.onboarding3.unitPerDay.maalaPlural;
  };

  const getSuggestionChipText = () => {
    if (currentSuggestion === null) return null;
    if (unit === 'naam') {
      return STRINGS.onboarding3.suggestionLabel.naam(
        formatNumber(currentSuggestion)
      );
    }
    if (unit === 'maala') {
      return STRINGS.onboarding3.suggestionLabel.maala(
        formatNumber(currentSuggestion),
        currentSuggestion === 1
      );
    }
    return STRINGS.onboarding3.suggestionLabel.time(
      formatDuration(currentSuggestion)
    );
  };

  const conversionText = getConversionLine();
  const suggestionChipText = getSuggestionChipText();
  const isEnabled = numericValue > 0;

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

      {/* Unit Selector */}
      <div className="px-6 mb-4 shrink-0">
        <div className="flex p-1 rounded-2xl bg-card border border-border-3d gap-1">
          {(['naam', 'maala', 'time'] as TargetUnit[]).map((u) => {
            const isSelected = unit === u;
            return (
              <button
                key={u}
                type="button"
                onClick={() => handleSelectUnit(u)}
                className={`flex-1 min-h-[44px] py-2.5 rounded-xl text-sm font-semibold transition-all duration-200 cursor-pointer ${
                  isSelected
                    ? 'bg-surface-selected text-surface-selected-foreground shadow-sm'
                    : 'text-muted-foreground hover:text-foreground'
                }`}
              >
                {STRINGS.onboarding3.units[u]}
              </button>
            );
          })}
        </div>
      </div>

      {/* Target Value Card */}
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.25 }}
        className="mx-6 mb-4 p-5 rounded-[24px] border-b-[6px] border-border-3d bg-card shadow-card-3d shrink-0"
      >
        <div className="flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => handleStep(-1)}
            aria-label="Decrease target"
            className="w-12 h-12 min-w-[44px] min-h-[44px] rounded-full bg-muted text-foreground flex items-center justify-center active:scale-95 transition-transform duration-100 cursor-pointer shrink-0"
          >
            <Minus size={20} />
          </button>

          <div className="flex-1 min-w-0">
            <input
              type="text"
              inputMode="numeric"
              pattern="[0-9]*"
              value={inputValue}
              onChange={handleInputChange}
              placeholder={STRINGS.onboarding3.inputPlaceholder}
              aria-label={STRINGS.onboarding3.title}
              className={`w-full text-center bg-transparent border-b-2 border-primary pb-1.5 outline-none min-h-[48px] transition-colors ${
                inputValue
                  ? 'text-4xl font-bold text-primary'
                  : 'text-xs font-medium text-foreground placeholder:text-muted-foreground'
              }`}
            />
          </div>

          <button
            type="button"
            onClick={() => handleStep(1)}
            aria-label="Increase target"
            className="w-12 h-12 min-w-[44px] min-h-[44px] rounded-full bg-muted text-foreground flex items-center justify-center active:scale-95 transition-transform duration-100 cursor-pointer shrink-0"
          >
            <Plus size={20} />
          </button>
        </div>

        <p className="text-center mt-2.5 text-sm font-medium text-foreground">
          {getUnitPerDayLabel()}
        </p>

        {conversionText && (
          <p className="text-center mt-1 text-xs font-medium text-muted-foreground">
            {conversionText}
          </p>
        )}

        {suggestionChipText && (
          <div className="mt-3.5 flex items-center justify-center gap-2 flex-wrap">
            <span className="text-xs text-muted-foreground">
              {STRINGS.onboarding3.suggestionPrefix}
            </span>
            <button
              type="button"
              onClick={handleApplySuggestion}
              className={`min-h-[44px] px-4 py-2 rounded-full text-xs font-semibold border transition-colors cursor-pointer ${
                numericValue === currentSuggestion
                  ? 'bg-surface-selected text-surface-selected-foreground border-border-selected'
                  : 'bg-background text-foreground border-border-3d'
              }`}
            >
              {suggestionChipText}
            </button>
          </div>
        )}
      </motion.div>

      {/* Optional Multi-Select Checkboxes */}
      <div className="px-6 mb-4 shrink-0">
        <div className="flex items-baseline justify-between mb-2">
          <span className="text-xs font-semibold text-foreground">
            {STRINGS.onboarding3.trackingTitle}
          </span>
          <span className="text-[11px] text-muted-foreground">
            {STRINGS.onboarding3.trackingHint}
          </span>
        </div>

        <div className="grid grid-cols-2 gap-2.5">
          {STRINGS.onboarding3.trackingOptions.map((option) => {
            const isChecked = selectedMethods.includes(option.id);
            return (
              <button
                key={option.id}
                type="button"
                onClick={() => toggleMethod(option.id)}
                aria-pressed={isChecked}
                className={`min-h-[48px] px-3.5 py-2.5 rounded-2xl border-b-[4px] flex items-center gap-2.5 text-left transition-all duration-150 cursor-pointer active:translate-y-[2px] ${
                  isChecked
                    ? 'bg-surface-selected border-border-selected text-surface-selected-foreground'
                    : 'bg-card border-border-3d text-foreground'
                }`}
              >
                <span
                  className={`w-5 h-5 rounded-md border flex items-center justify-center shrink-0 transition-colors ${
                    isChecked
                      ? 'bg-surface-selected-foreground border-surface-selected-foreground text-surface-selected'
                      : 'border-border bg-background text-transparent'
                  }`}
                >
                  <Check size={13} strokeWidth={3} />
                </span>
                <span className="text-xs font-semibold leading-tight">
                  {option.label}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      <p className="px-6 text-center text-xs text-muted-foreground mb-4 shrink-0">
        {STRINGS.onboarding3.changeAnytime}
      </p>

      <div className="mt-auto mx-6 mb-8 shrink-0 pb-2">
        <button
          type="button"
          onClick={handleContinue}
          disabled={!isEnabled}
          className={`w-full py-4 rounded-2xl font-semibold text-[15px] min-h-[56px] transition-all duration-200 flex items-center justify-center ${
            !isEnabled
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
