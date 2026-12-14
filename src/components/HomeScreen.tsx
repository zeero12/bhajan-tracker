import React, { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Home, Sliders, Edit3, Minus, Plus, X, Sparkles } from 'lucide-react';
import { BhaktiEntry, SadhanaTarget, TargetUnit, Theme } from '../types';
import {
  formatDuration,
  formatNumber,
  lifetimeTotals,
  loadEntries,
  loadTarget,
  maalaToNaam,
  naamToMaala,
  progressToday,
  saveTarget,
  weekDots,
} from '../sadhana';
import { STRINGS } from '../strings';

const BHAKTI_DATA_UPDATED_EVENT = 'bhakti-data-updated';

const UNIT_STEPS: Record<TargetUnit, number> = {
  naam: 100,
  maala: 1,
  time: 5,
};

function NaamJapScreenPlaceholder({
  onSettingsClick,
}: {
  onSettingsClick: () => void;
}) {
  return (
    <div className="h-full bg-background flex items-center justify-center relative">
      <p className="text-muted-foreground text-sm">
        {STRINGS.home.naamJapPlaceholder}
      </p>
      <button
        type="button"
        onClick={onSettingsClick}
        className="absolute top-4 right-4 min-h-[44px] px-3 text-primary text-sm font-semibold cursor-pointer"
      >
        {STRINGS.home.settingsPlaceholder}
      </button>
    </div>
  );
}

function SettingsScreenPlaceholder({ onClose }: { onClose: () => void }) {
  return (
    <div className="absolute inset-0 bg-background z-50 flex flex-col items-center justify-center gap-4">
      <p className="text-muted-foreground text-sm">
        {STRINGS.home.settingsPlaceholder}
      </p>
      <button
        type="button"
        onClick={onClose}
        className="min-h-[44px] px-4 text-primary text-sm font-semibold cursor-pointer"
      >
        {STRINGS.home.closeButton}
      </button>
    </div>
  );
}

const RosaryIcon = ({
  size = 20,
  className = '',
}: {
  size?: number;
  className?: string;
}) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
  >
    <circle cx="12" cy="10" r="7" strokeDasharray="3.5 3.5" />
    <path d="M12 17v4" />
    <path d="M10 21h4" />
  </svg>
);

export function HomeScreen({ theme: _theme }: { theme: Theme }) {
  const [activeMainTab, setActiveMainTab] = useState<'home' | 'naam_jap'>('home');
  const [showSettings, setShowSettings] = useState(false);

  const [target, setTarget] = useState<SadhanaTarget | null>(() => loadTarget());
  const [entries, setEntries] = useState<BhaktiEntry[]>(() => loadEntries());

  const [showTargetSheet, setShowTargetSheet] = useState(false);
  const [draftUnit, setDraftUnit] = useState<TargetUnit>('naam');
  const [draftValue, setDraftValue] = useState<string>('');
  const [showStage4Hint, setShowStage4Hint] = useState(false);

  const syncFromStorage = useCallback(() => {
    setTarget(loadTarget());
    setEntries(loadEntries());
  }, []);

  useEffect(() => {
    window.addEventListener(BHAKTI_DATA_UPDATED_EVENT, syncFromStorage);
    return () => {
      window.removeEventListener(BHAKTI_DATA_UPDATED_EVENT, syncFromStorage);
    };
  }, [syncFromStorage]);

  const openTargetSheet = () => {
    if (target) {
      setDraftUnit(target.unit);
      setDraftValue(String(target.value));
    } else {
      setDraftUnit('naam');
      setDraftValue('');
    }
    setShowTargetSheet(true);
  };

  const handleSheetStep = (deltaSign: 1 | -1) => {
    const current = parseInt(draftValue, 10) || 0;
    const next = Math.max(0, current + deltaSign * UNIT_STEPS[draftUnit]);
    setDraftValue(next === 0 ? '' : String(next));
  };

  const handleSaveTarget = () => {
    const numeric = parseInt(draftValue, 10) || 0;
    if (numeric <= 0) return;

    const updated: SadhanaTarget = { unit: draftUnit, value: numeric };
    saveTarget(updated);
    setTarget(updated);
    setShowTargetSheet(false);
    window.dispatchEvent(new Event(BHAKTI_DATA_UPDATED_EVENT));
  };

  const handleLogClick = () => {
    setShowStage4Hint(true);
    setTimeout(() => setShowStage4Hint(false), 2500);
  };

  const progress = progressToday(target, entries);
  const week = weekDots(entries);
  const lifetime = lifetimeTotals(entries);

  const formatTargetSummary = () => {
    if (!target) return null;

    if (target.unit === 'time') {
      const currentText = formatDuration(progress.completedMinutes);
      const targetText = formatDuration(target.value);
      let message = STRINGS.home.progressZero(currentText, targetText);
      if (progress.completedMinutes >= target.value) {
        message = STRINGS.home.progressComplete(currentText, targetText);
      } else if (progress.completedMinutes > 0) {
        message = STRINGS.home.progressPartialTime(currentText, targetText);
      }
      return {
        bigCurrent: currentText,
        targetLabel: targetText,
        message,
        subLine: null as string | null,
      };
    }

    if (target.unit === 'maala') {
      const approxPrefix = progress.hasApproxNaam ? '~' : '';
      const currentText = `${approxPrefix}${formatNumber(progress.completedMaalas)}`;
      const unitWord =
        target.value === 1
          ? STRINGS.home.unitNames.maalaSingular
          : STRINGS.home.unitNames.maalaPlural;
      const targetText = `${formatNumber(target.value)} ${unitWord}`;

      let message = STRINGS.home.progressZero(currentText, targetText);
      if (progress.percent >= 100) {
        message = STRINGS.home.progressComplete(currentText, targetText);
      } else if (progress.completedNaam > 0) {
        message = STRINGS.home.progressPartialNaam(currentText, targetText);
      }

      const subLine =
        progress.completedNaam > 0
          ? `${approxPrefix}${formatNumber(progress.completedNaam)} ${STRINGS.home.unitNames.naam}`
          : null;

      return {
        bigCurrent: currentText,
        targetLabel: targetText,
        message,
        subLine,
      };
    }

    const approxPrefix = progress.hasApproxNaam ? '~' : '';
    const currentText = `${approxPrefix}${formatNumber(progress.completedNaam)}`;
    const targetText = formatNumber(target.value);

    let message = STRINGS.home.progressZero(currentText, targetText);
    if (progress.completedNaam >= target.value) {
      message = STRINGS.home.progressComplete(currentText, targetText);
    } else if (progress.completedNaam > 0) {
      message = STRINGS.home.progressPartialNaam(currentText, targetText);
    }

    return {
      bigCurrent: currentText,
      targetLabel: `${targetText} ${STRINGS.home.unitNames.naam}`,
      message,
      subLine: null as string | null,
    };
  };

  const summary = formatTargetSummary();

  const draftNumeric = parseInt(draftValue, 10) || 0;
  const getSheetConversionLine = () => {
    if (draftNumeric <= 0) return null;
    if (draftUnit === 'maala') {
      return STRINGS.onboarding3.conversionMaala(
        formatNumber(draftNumeric),
        formatNumber(maalaToNaam(draftNumeric)),
        draftNumeric === 1
      );
    }
    if (draftUnit === 'naam') {
      const maalas = naamToMaala(draftNumeric);
      return STRINGS.onboarding3.conversionNaam(
        formatNumber(draftNumeric),
        formatNumber(maalas),
        maalas === 1
      );
    }
    return STRINGS.onboarding3.conversionTime(formatDuration(draftNumeric));
  };

  const sheetConversionText = getSheetConversionLine();

  return (
    <div className="flex flex-col h-full bg-background relative overflow-hidden pb-16">
      <AnimatePresence>
        {activeMainTab === 'naam_jap' && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 z-30"
          >
            <NaamJapScreenPlaceholder onSettingsClick={() => setShowSettings(true)} />
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {showSettings && (
          <SettingsScreenPlaceholder onClose={() => setShowSettings(false)} />
        )}
      </AnimatePresence>

      {/* Main Scrollable Dashboard */}
      <div
        className={`flex-1 flex flex-col overflow-y-auto pb-6 ${
          activeMainTab !== 'home' ? 'pointer-events-none' : ''
        }`}
      >
        {/* 1. Header */}
        <div className="px-6 pt-4 pb-3 shrink-0">
          <div className="flex items-center justify-between h-11 relative">
            <button
              type="button"
              onClick={() => setShowSettings(true)}
              aria-label={STRINGS.home.settingsLabel}
              className="min-w-[44px] min-h-[44px] -ml-2 rounded-xl text-muted-foreground hover:text-foreground flex items-center justify-center cursor-pointer"
            >
              <Sliders size={20} className="rotate-90" />
            </button>

            <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 flex items-center gap-2">
              <div className="w-8 h-8 rounded-full border-2 flex items-center justify-center border-badge-ring-border bg-badge-ring-bg">
                <Sparkles size={14} className="text-primary" />
              </div>
              <div className="flex items-baseline">
                <span className="text-base font-bold tracking-tight text-foreground">
                  {STRINGS.home.brandFirst}
                </span>
                <span className="text-base font-light tracking-wide ml-1 text-foreground/75">
                  {STRINGS.home.brandSecond}
                </span>
              </div>
            </div>

            <div className="w-11 h-11" />
          </div>
        </div>

        {/* 2. Progress Card */}
        <div className="mx-6 mb-3.5 p-5 rounded-[24px] border border-border border-b-[6px] border-b-border-card-b bg-card shadow-elevated-card shrink-0">
          <div className="flex items-center justify-between gap-2 mb-2">
            <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              {STRINGS.home.progressTitle}
            </span>
            <button
              type="button"
              onClick={openTargetSheet}
              aria-label={STRINGS.home.editTargetAria}
              className="min-h-[44px] -my-2 px-2.5 -mr-2 rounded-xl text-xs font-semibold text-primary flex items-center gap-1.5 hover:bg-primary/10 transition-colors cursor-pointer"
            >
              <Edit3 size={13} />
              <span>
                {target
                  ? STRINGS.home.editTargetAction
                  : STRINGS.home.noTargetAction}
              </span>
            </button>
          </div>

          {summary ? (
            <button
              type="button"
              onClick={openTargetSheet}
              className="w-full text-left cursor-pointer group"
            >
              <div className="flex items-baseline gap-2 flex-wrap">
                <span className="text-3xl font-bold text-foreground tracking-tight">
                  {summary.bigCurrent}
                </span>
                <span className="text-sm font-medium text-muted-foreground">
                  / {summary.targetLabel}
                </span>
                {summary.subLine && (
                  <span className="text-xs text-muted-foreground ml-auto">
                    {summary.subLine}
                  </span>
                )}
              </div>

              <div className="mt-3 h-2.5 w-full rounded-full overflow-hidden bg-progress-track">
                <div
                  className="h-full rounded-full bg-primary transition-all duration-500"
                  style={{ width: `${progress.percent}%` }}
                />
              </div>

              <p className="mt-2.5 text-xs font-medium text-muted-foreground leading-relaxed">
                {summary.message}
              </p>
              {progress.hasApproxNaam && (
                <p className="mt-1 text-[11px] text-muted-foreground/80">
                  {STRINGS.home.approxSymbolNote}
                </p>
              )}
            </button>
          ) : (
            <button
              type="button"
              onClick={openTargetSheet}
              className="w-full min-h-[48px] text-left cursor-pointer py-1"
            >
              <p className="text-base font-semibold text-foreground">
                {STRINGS.home.noTargetTitle}
              </p>
              <p className="text-xs text-muted-foreground mt-1">
                {STRINGS.home.breakdownEmpty}
              </p>
            </button>
          )}
        </div>

        {/* 3. Primary Log Naam Jap Button (Always Visible Above the Fold) */}
        <div className="mx-6 mb-4 shrink-0">
          <button
            type="button"
            onClick={handleLogClick}
            className="w-full min-h-[56px] py-4 px-6 rounded-2xl bg-primary text-white font-semibold text-base shadow-lg shadow-primary/20 active:scale-[0.98] transition-transform flex items-center justify-center gap-2.5 cursor-pointer"
          >
            <RosaryIcon size={20} />
            <span>{STRINGS.home.logButton}</span>
          </button>

          <AnimatePresence>
            {showStage4Hint && (
              <motion.p
                initial={{ opacity: 0, y: -4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                className="text-center text-xs text-muted-foreground mt-2"
              >
                {STRINGS.home.stage4Hint}
              </motion.p>
            )}
          </AnimatePresence>
        </div>

        {/* 4. Today's Breakdown (Empty State for Stage 3) */}
        <div className="mx-6 mb-3.5 p-5 rounded-[24px] border border-border border-b-[6px] border-b-border-card-b bg-card shadow-elevated-card shrink-0">
          <h2 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-2">
            {STRINGS.home.breakdownTitle}
          </h2>
          <p className="text-sm text-muted-foreground">
            {STRINGS.home.breakdownEmpty}
          </p>
        </div>

        {/* 5. This Week (Seven Neutral Mon-Sun Dots) */}
        <div className="mx-6 mb-3.5 p-5 rounded-[24px] border border-border border-b-[6px] border-b-border-card-b bg-card shadow-elevated-card shrink-0">
          <h2 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-3.5">
            {STRINGS.home.weekTitle}
          </h2>
          <div className="grid grid-cols-7 gap-2">
            {week.map((day) => (
              <div key={day.date} className="flex flex-col items-center gap-1.5">
                <div
                  title={day.label}
                  className={`w-9 h-9 rounded-full flex items-center justify-center text-xs font-semibold transition-colors ${
                    day.showedUp
                      ? 'bg-primary text-white'
                      : 'bg-background border border-border text-muted-foreground'
                  } ${day.isToday ? 'ring-2 ring-primary/30' : ''}`}
                >
                  {day.shortLabel}
                </div>
                <span className="text-[10px] font-medium text-muted-foreground">
                  {day.label}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* 6. Lifetime Total */}
        <div className="mx-6 mb-4 p-5 rounded-[24px] border border-border border-b-[6px] border-b-border-card-b bg-card shadow-elevated-card shrink-0">
          <h2 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-3">
            {STRINGS.home.lifetimeTitle}
          </h2>
          <div className="flex items-baseline gap-6 flex-wrap">
            <div>
              <div className="text-xl font-bold text-foreground">
                {lifetime.hasApproximateCounts ? '~' : ''}
                {formatNumber(lifetime.maalas)}
              </div>
              <div className="text-xs text-muted-foreground">
                {STRINGS.home.lifetimeMaalasLabel}
              </div>
            </div>
            <div>
              <div className="text-xl font-bold text-foreground">
                {lifetime.hasApproximateCounts ? '~' : ''}
                {formatNumber(lifetime.naam)}
              </div>
              <div className="text-xs text-muted-foreground">
                {STRINGS.home.lifetimeNaamLabel}
              </div>
            </div>
            {lifetime.timeMinutes > 0 && (
              <div>
                <div className="text-xl font-bold text-foreground">
                  {formatDuration(lifetime.timeMinutes)}
                </div>
                <div className="text-xs text-muted-foreground">
                  {STRINGS.home.lifetimeTimeLabel}
                </div>
              </div>
            )}
          </div>
          {lifetime.hasApproximateCounts && (
            <p className="mt-2.5 text-[11px] text-muted-foreground">
              {STRINGS.home.lifetimeApproxNote}
            </p>
          )}
        </div>
      </div>

      {/* Bottom Navigation: Home | Naam Jap */}
      <div className="absolute bottom-0 left-0 right-0 h-16 border-t border-border/30 bg-background/85 backdrop-blur-md flex z-40">
        <button
          type="button"
          onClick={() => setActiveMainTab('home')}
          className={`flex-1 min-h-[44px] flex flex-col items-center justify-center gap-1 h-full border-t-2 cursor-pointer transition-colors ${
            activeMainTab === 'home'
              ? 'border-primary text-primary'
              : 'border-transparent text-muted-foreground opacity-60'
          }`}
        >
          <Home size={20} />
          <span className="text-xs font-bold uppercase tracking-tighter">
            {STRINGS.home.navHome}
          </span>
        </button>

        <button
          type="button"
          onClick={() => setActiveMainTab('naam_jap')}
          className={`flex-1 min-h-[44px] flex flex-col items-center justify-center gap-1 h-full border-t-2 cursor-pointer transition-colors ${
            activeMainTab === 'naam_jap'
              ? 'border-primary text-primary'
              : 'border-transparent text-muted-foreground opacity-60'
          }`}
        >
          <RosaryIcon size={20} />
          <span className="text-xs font-bold uppercase tracking-tighter">
            {STRINGS.home.navNaamJap}
          </span>
        </button>
      </div>

      {/* Edit Target Bottom Sheet */}
      <AnimatePresence>
        {showTargetSheet && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setShowTargetSheet(false)}
            className="absolute inset-0 z-50 bg-black/50 backdrop-blur-xs flex flex-col justify-end"
          >
            <motion.div
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              transition={{ type: 'spring', damping: 28, stiffness: 260 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-card rounded-t-[28px] border-t border-border p-6 pb-8 flex flex-col gap-4"
            >
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-semibold text-foreground font-serif">
                  {STRINGS.home.targetSheet.title}
                </h2>
                <button
                  type="button"
                  onClick={() => setShowTargetSheet(false)}
                  aria-label={STRINGS.home.targetSheet.cancelButton}
                  className="min-w-[44px] min-h-[44px] -mr-2 rounded-full flex items-center justify-center text-muted-foreground hover:text-foreground cursor-pointer"
                >
                  <X size={20} />
                </button>
              </div>

              <div className="flex p-1 rounded-2xl bg-background border border-border-3d gap-1">
                {(['naam', 'maala', 'time'] as TargetUnit[]).map((u) => {
                  const isSelected = draftUnit === u;
                  return (
                    <button
                      key={u}
                      type="button"
                      onClick={() => setDraftUnit(u)}
                      className={`flex-1 min-h-[44px] py-2 rounded-xl text-sm font-semibold transition-all cursor-pointer ${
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

              <div className="flex items-center justify-between gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => handleSheetStep(-1)}
                  aria-label="Decrease target"
                  className="w-12 h-12 min-w-[44px] min-h-[44px] rounded-full bg-muted text-foreground flex items-center justify-center active:scale-95 transition-transform cursor-pointer shrink-0"
                >
                  <Minus size={20} />
                </button>

                <div className="flex-1 min-w-0">
                  <input
                    type="text"
                    inputMode="numeric"
                    pattern="[0-9]*"
                    value={draftValue}
                    onChange={(e) =>
                      setDraftValue(e.target.value.replace(/[^0-9]/g, ''))
                    }
                    placeholder={STRINGS.onboarding3.inputPlaceholder}
                    aria-label={STRINGS.home.targetSheet.title}
                    className={`w-full text-center bg-transparent border-b-2 border-primary pb-1.5 outline-none min-h-[48px] transition-colors ${
                      draftValue
                        ? 'text-3xl font-bold text-primary'
                        : 'text-xs font-medium text-foreground placeholder:text-muted-foreground'
                    }`}
                  />
                </div>

                <button
                  type="button"
                  onClick={() => handleSheetStep(1)}
                  aria-label="Increase target"
                  className="w-12 h-12 min-w-[44px] min-h-[44px] rounded-full bg-muted text-foreground flex items-center justify-center active:scale-95 transition-transform cursor-pointer shrink-0"
                >
                  <Plus size={20} />
                </button>
              </div>

              {sheetConversionText && (
                <p className="text-center text-xs font-medium text-muted-foreground">
                  {sheetConversionText}
                </p>
              )}

              <p className="text-center text-xs text-muted-foreground">
                {STRINGS.onboarding3.changeAnytime}
              </p>

              <button
                type="button"
                onClick={handleSaveTarget}
                disabled={draftNumeric <= 0}
                className={`w-full min-h-[52px] py-3.5 rounded-2xl text-sm font-semibold transition-all flex items-center justify-center ${
                  draftNumeric > 0
                    ? 'bg-primary text-white active:scale-[0.98] cursor-pointer'
                    : 'bg-muted text-muted-foreground cursor-not-allowed pointer-events-none'
                }`}
              >
                {STRINGS.home.targetSheet.saveButton}
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
