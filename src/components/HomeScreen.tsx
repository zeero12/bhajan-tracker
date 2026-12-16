import React, { useState, useEffect, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Home, SlidersHorizontal, Edit3, Minus, Plus, X, Calendar, BarChart2 } from 'lucide-react';
import {
  BhaktiEntry,
  LogMethod,
  SadhanaTarget,
  TargetHistoryItem,
  TargetUnit,
  Theme,
} from '../types';
import {
  endSession,
  formatDuration,
  formatNumber,
  getLastApproxNaam,
  getLastEntry,
  getLastUsedMethod,
  getLocalDateString,
  getRecentValuesForMethod,
  getRelativeLocalDateString,
  lifetimeTotals,
  loadEntries,
  loadTarget,
  loadTargetHistory,
  maalaToNaam,
  naamEquivalent,
  naamToMaala,
  progressToday,
  saveEntries,
  saveTarget,
  todayBreakdown,
  weekDots,
} from '../sadhana';
import { STRINGS } from '../strings';
import { YearlyGrid } from './YearGrid';
import { InsightsScreen } from './InsightsScreen';
import { NaamJapScreen } from './NaamJapScreen';

const BHAKTI_DATA_UPDATED_EVENT = 'bhakti-data-updated';

const TARGET_UNIT_STEPS: Record<TargetUnit, number> = {
  naam: 100,
  maala: 1,
  time: 5,
};

const METHOD_STEPS: Record<LogMethod, number> = {
  maala: 1,
  counter: 100,
  time: 5,
};

const METHOD_STARTERS: Record<LogMethod, number> = {
  maala: 1,
  counter: 100,
  time: 5,
};

function AppHeader({
  onSettingsClick,
  rightSlot,
}: {
  onSettingsClick: () => void;
  rightSlot?: React.ReactNode;
}) {
  return (
    <div className="px-5 pt-3.5 pb-2.5 shrink-0">
      <div className="flex items-center justify-between gap-2 h-11">
        <button
          type="button"
          onClick={onSettingsClick}
          aria-label={STRINGS.home.settingsLabel}
          className="min-w-[44px] min-h-[44px] -ml-2.5 rounded-xl text-foreground/75 hover:text-foreground flex items-center justify-center cursor-pointer shrink-0 transition-colors"
        >
          <SlidersHorizontal size={19} />
        </button>

        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-8 h-8 rounded-full border border-home-logo-border bg-home-logo-bg flex items-center justify-center overflow-hidden p-0.5 shrink-0">
            <img
              src="/logos/logo-light.png"
              alt=""
              aria-hidden="true"
              className="w-full h-full object-contain brand-logo-light"
            />
            <img
              src="/logos/logo-dark.png"
              alt=""
              aria-hidden="true"
              className="w-full h-full object-contain brand-logo-dark"
            />
          </div>
          <span className="text-[15px] font-semibold tracking-tight text-foreground truncate">
            {STRINGS.home.brandFirst} {STRINGS.home.brandSecond}
          </span>
        </div>

        {rightSlot ?? <div className="w-11 shrink-0" aria-hidden="true" />}
      </div>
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

function formatMethodValue(method: LogMethod, value: number): string {
  if (method === 'maala') {
    const unit =
      value === 1
        ? STRINGS.home.unitNames.maalaSingular
        : STRINGS.home.unitNames.maalaPlural;
    return `${formatNumber(value)} ${unit}`;
  }
  if (method === 'counter') {
    return `${formatNumber(value)} ${STRINGS.home.unitNames.naam}`;
  }
  return formatDuration(value);
}

function formatEntrySummary(
  entry: Pick<BhaktiEntry, 'method' | 'value' | 'approxNaam'>
): string {
  const base = formatMethodValue(entry.method, entry.value);
  if (entry.method === 'time' && (entry.approxNaam ?? 0) > 0) {
    return `${base} (~${formatNumber(entry.approxNaam!)})`;
  }
  return base;
}

function createEntryId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

export function HomeScreen({ theme: _theme }: { theme: Theme }) {
  const [activeMainTab, setActiveMainTab] = useState<'home' | 'naam_jap'>('home');
  const [showSettings, setShowSettings] = useState(false);
  const [showInsights, setShowInsights] = useState(false);

  const [target, setTarget] = useState<SadhanaTarget | null>(() => loadTarget());
  const [targetHistory, setTargetHistory] = useState<TargetHistoryItem[]>(() =>
    loadTargetHistory()
  );
  const [entries, setEntries] = useState<BhaktiEntry[]>(() => loadEntries());

  // Edit Target Sheet
  const [showTargetSheet, setShowTargetSheet] = useState(false);
  const [draftUnit, setDraftUnit] = useState<TargetUnit>('naam');
  const [draftValue, setDraftValue] = useState<string>('');

  // Log Naam Jap Sheet
  const [showLogSheet, setShowLogSheet] = useState(false);
  const [logMethod, setLogMethod] = useState<LogMethod>('maala');
  const [logValue, setLogValue] = useState<string>('');
  const [logApproxNaam, setLogApproxNaam] = useState<string>('');
  const [logDate, setLogDate] = useState<string>(() => getLocalDateString());

  // Edit/Delete Entry Sheet
  const [editingEntry, setEditingEntry] = useState<BhaktiEntry | null>(null);
  const [editEntryValue, setEditEntryValue] = useState<string>('');
  const [editEntryApprox, setEditEntryApprox] = useState<string>('');

  // Quiet Undo Toast
  const [undoToast, setUndoToast] = useState<{
    headline: string;
    progressLine: string | null;
    previousEntries: BhaktiEntry[];
  } | null>(null);
  const toastTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const syncFromStorage = useCallback(() => {
    setTarget(loadTarget());
    setTargetHistory(loadTargetHistory());
    setEntries(loadEntries());
  }, []);

  useEffect(() => {
    window.addEventListener(BHAKTI_DATA_UPDATED_EVENT, syncFromStorage);
    return () => {
      window.removeEventListener(BHAKTI_DATA_UPDATED_EVENT, syncFromStorage);
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    };
  }, [syncFromStorage]);

  const progress = progressToday(target, entries);
  const breakdown = todayBreakdown(entries);
  const week = weekDots(entries);
  const lifetime = lifetimeTotals(entries);

  const formatTargetSummaryForState = (
    targetVal: SadhanaTarget | null,
    entryList: BhaktiEntry[]
  ) => {
    if (!targetVal) return null;
    const p = progressToday(targetVal, entryList);

    if (targetVal.unit === 'time') {
      const currentText = formatDuration(p.completedMinutes);
      const targetText = formatDuration(targetVal.value);
      let message = STRINGS.home.progressZero(currentText, targetText);
      if (p.completedMinutes >= targetVal.value) {
        message = STRINGS.home.progressComplete(currentText, targetText);
      } else if (p.completedMinutes > 0) {
        message = STRINGS.home.progressPartialTime(currentText, targetText);
      }
      return {
        bigCurrent: currentText,
        targetLabel: targetText,
        message,
        subLine: null as string | null,
      };
    }

    if (targetVal.unit === 'maala') {
      const approxPrefix = p.hasApproxNaam ? '~' : '';
      const currentText = `${approxPrefix}${formatNumber(p.completedMaalas)}`;
      const unitWord =
        targetVal.value === 1
          ? STRINGS.home.unitNames.maalaSingular
          : STRINGS.home.unitNames.maalaPlural;
      const targetText = `${formatNumber(targetVal.value)} ${unitWord}`;

      let message = STRINGS.home.progressZero(currentText, targetText);
      if (p.percent >= 100) {
        message = STRINGS.home.progressComplete(currentText, targetText);
      } else if (p.completedNaam > 0) {
        message = STRINGS.home.progressPartialNaam(currentText, targetText);
      }

      const subLine =
        p.completedNaam > 0
          ? `${approxPrefix}${formatNumber(p.completedNaam)} ${STRINGS.home.unitNames.naam}`
          : null;

      return {
        bigCurrent: currentText,
        targetLabel: targetText,
        message,
        subLine,
      };
    }

    const approxPrefix = p.hasApproxNaam ? '~' : '';
    const currentText = `${approxPrefix}${formatNumber(p.completedNaam)}`;
    const targetText = formatNumber(targetVal.value);

    let message = STRINGS.home.progressZero(currentText, targetText);
    if (p.completedNaam >= targetVal.value) {
      message = STRINGS.home.progressComplete(currentText, targetText);
    } else if (p.completedNaam > 0) {
      message = STRINGS.home.progressPartialNaam(currentText, targetText);
    }

    return {
      bigCurrent: currentText,
      targetLabel: `${targetText} ${STRINGS.home.unitNames.naam}`,
      message,
      subLine: null as string | null,
    };
  };

  const summary = formatTargetSummaryForState(target, entries);

  // Target Sheet Handlers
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
    const next = Math.max(0, current + deltaSign * TARGET_UNIT_STEPS[draftUnit]);
    setDraftValue(next === 0 ? '' : String(next));
  };

  const handleSaveTarget = () => {
    const numeric = parseInt(draftValue, 10) || 0;
    if (numeric <= 0) return;

    const updated: SadhanaTarget = { unit: draftUnit, value: numeric };
    saveTarget(updated);
    setTarget(updated);
    setTargetHistory(loadTargetHistory());
    setShowTargetSheet(false);
    window.dispatchEvent(new Event(BHAKTI_DATA_UPDATED_EVENT));
  };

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

  // Log Sheet Handlers
  const todayStr = getLocalDateString();
  const yesterdayStr = getRelativeLocalDateString(-1);

  const openLogSheet = () => {
    const defaultMethod = getLastUsedMethod(entries, target);
    setLogMethod(defaultMethod);
    setLogValue('');
    setLogApproxNaam('');
    setLogDate(getLocalDateString());
    setShowLogSheet(true);
  };

  const handleSelectLogMethod = (nextMethod: LogMethod) => {
    setLogMethod(nextMethod);
    setLogValue('');
    setLogApproxNaam('');
  };

  const handleLogStep = (deltaSign: 1 | -1) => {
    const current = parseInt(logValue, 10) || 0;
    const next = Math.max(0, current + deltaSign * METHOD_STEPS[logMethod]);
    setLogValue(next === 0 ? '' : String(next));
  };

  const lastEntry = getLastEntry(entries);
  const recentForMethod = getRecentValuesForMethod(entries, logMethod, 3);
  const lastApproxNaam = getLastApproxNaam(entries);

  const handleApplyRepeatLast = () => {
    if (!lastEntry) return;
    setLogMethod(lastEntry.method);
    setLogValue(String(lastEntry.value));
    setLogApproxNaam(
      lastEntry.method === 'time' && lastEntry.approxNaam
        ? String(lastEntry.approxNaam)
        : ''
    );
  };

  const logNumeric = parseInt(logValue, 10) || 0;
  const approxNumeric = parseInt(logApproxNaam, 10) || 0;

  const handleSaveEntry = () => {
    if (logNumeric <= 0) return;

    const newEntry: BhaktiEntry = {
      id: createEntryId(),
      date: logDate,
      method: logMethod,
      value: logNumeric,
      ...(logMethod === 'time' && approxNumeric > 0
        ? { approxNaam: approxNumeric }
        : {}),
      createdAt: new Date().toISOString(),
    };

    const previousEntries = entries;
    const nextEntries = [...entries, newEntry];
    saveEntries(nextEntries);
    setEntries(nextEntries);
    setShowLogSheet(false);
    window.dispatchEvent(new Event(BHAKTI_DATA_UPDATED_EVENT));

    const entryText = formatEntrySummary(newEntry);
    const dateLabel =
      logDate === todayStr
        ? undefined
        : logDate === yesterdayStr
          ? STRINGS.logging.yesterday
          : logDate;
    const nextSummary = formatTargetSummaryForState(target, nextEntries);

    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    setUndoToast({
      headline: STRINGS.logging.loggedToast(entryText, dateLabel),
      progressLine: nextSummary ? nextSummary.message : null,
      previousEntries,
    });
    toastTimerRef.current = setTimeout(() => {
      setUndoToast(null);
    }, 5500);
  };

  const handleUndoLog = () => {
    if (!undoToast) return;
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    saveEntries(undoToast.previousEntries);
    setEntries(undoToast.previousEntries);
    setUndoToast(null);
    window.dispatchEvent(new Event(BHAKTI_DATA_UPDATED_EVENT));
  };

  // Edit / Delete Entry Handlers
  const openEditEntry = (entry: BhaktiEntry) => {
    setEditingEntry(entry);
    setEditEntryValue(String(entry.value));
    setEditEntryApprox(
      entry.method === 'time' && entry.approxNaam ? String(entry.approxNaam) : ''
    );
  };

  const handleEditEntryStep = (deltaSign: 1 | -1) => {
    if (!editingEntry) return;
    const current = parseInt(editEntryValue, 10) || 0;
    const next = Math.max(
      0,
      current + deltaSign * METHOD_STEPS[editingEntry.method]
    );
    setEditEntryValue(next === 0 ? '' : String(next));
  };

  const editNumeric = parseInt(editEntryValue, 10) || 0;
  const editApproxNumeric = parseInt(editEntryApprox, 10) || 0;

  const handleSaveEditedEntry = () => {
    if (!editingEntry || editNumeric <= 0) return;

    const nextEntries = entries.map((item) => {
      if (item.id !== editingEntry.id) return item;
      const updated: BhaktiEntry = {
        ...item,
        value: editNumeric,
      };
      if (item.method === 'time' && editApproxNumeric > 0) {
        updated.approxNaam = editApproxNumeric;
      } else {
        delete updated.approxNaam;
      }
      return updated;
    });

    saveEntries(nextEntries);
    setEntries(nextEntries);
    setEditingEntry(null);
    window.dispatchEvent(new Event(BHAKTI_DATA_UPDATED_EVENT));
  };

  const handleDeleteEditedEntry = () => {
    if (!editingEntry) return;
    const nextEntries = entries.filter((item) => item.id !== editingEntry.id);
    saveEntries(nextEntries);
    setEntries(nextEntries);
    setEditingEntry(null);
    window.dispatchEvent(new Event(BHAKTI_DATA_UPDATED_EVENT));
  };

  const handleSwitchMainTab = (nextTab: 'home' | 'naam_jap') => {
    if (activeMainTab === 'naam_jap' && nextTab !== 'naam_jap') {
      endSession();
      window.dispatchEvent(new Event(BHAKTI_DATA_UPDATED_EVENT));
    }
    setActiveMainTab(nextTab);
  };

  return (
    <div className="flex flex-col h-full bg-home-bg relative overflow-hidden pb-16">
      <AnimatePresence>
        {activeMainTab === 'naam_jap' && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-x-0 top-0 bottom-16 z-30"
          >
            <NaamJapScreen
              headerSlot={
                <AppHeader onSettingsClick={() => setShowSettings(true)} />
              }
              target={target}
              entries={entries}
              onOpenTargetSheet={openTargetSheet}
            />
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {showSettings && (
          <SettingsScreenPlaceholder onClose={() => setShowSettings(false)} />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {showInsights && (
          <motion.div
            initial={{ x: 375, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: 375, opacity: 0 }}
            transition={{ type: 'spring', damping: 28, stiffness: 260 }}
            className="absolute inset-0 z-50"
          >
            <InsightsScreen
              entries={entries}
              target={target}
              targetHistory={targetHistory}
              onBack={() => setShowInsights(false)}
            />
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main Scrollable Dashboard */}
      <div
        className={`flex-1 flex flex-col overflow-y-auto pb-6 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden ${
          activeMainTab !== 'home' ? 'pointer-events-none' : ''
        }`}
      >
        {/* 1. Header */}
        <AppHeader
          onSettingsClick={() => setShowSettings(true)}
          rightSlot={
            <button
              type="button"
              onClick={() => setShowInsights(true)}
              aria-label={STRINGS.insights.entryAria}
              className="min-w-[44px] min-h-[44px] -mr-2 px-1.5 rounded-xl text-xs font-medium text-foreground/85 hover:text-foreground flex items-center justify-end gap-1.5 transition-colors cursor-pointer shrink-0"
            >
              <BarChart2 size={14} className="text-home-pink-text" />
              <span>{STRINGS.insights.entryButton}</span>
            </button>
          }
        />

        {/* 2. Progress Card */}
        <div className="mx-5 mb-3.5 p-4 rounded-[20px] border border-home-card-border bg-home-card shadow-home-card shrink-0">
          <div className="flex items-center justify-between gap-2 mb-1.5">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-home-muted">
              {STRINGS.home.progressTitle}
            </span>
            <button
              type="button"
              onClick={openTargetSheet}
              aria-label={STRINGS.home.editTargetAria}
              className="min-h-[44px] -my-2.5 px-1.5 -mr-1.5 rounded-xl text-xs font-medium text-home-pink-text flex items-center gap-1 hover:opacity-80 transition-opacity cursor-pointer"
            >
              <Edit3 size={12} />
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
              <div className="flex items-baseline gap-1.5 flex-wrap">
                <span className="text-[28px] leading-none font-bold text-foreground tracking-tight">
                  {summary.bigCurrent}
                </span>
                <span className="text-[13px] font-normal text-home-muted">
                  / {summary.targetLabel}
                </span>
                {summary.subLine && (
                  <span className="text-xs text-home-muted ml-auto">
                    {summary.subLine}
                  </span>
                )}
              </div>

              <div className="mt-3 h-2 w-full rounded-full overflow-hidden bg-home-progress-track">
                <div
                  className={`h-full rounded-full bg-home-progress-fill transition-all duration-500 ${
                    progress.completedNaam > 0 || progress.completedMinutes > 0
                      ? 'min-w-[10px]'
                      : ''
                  }`}
                  style={{ width: `${progress.percent}%` }}
                />
              </div>

              <p className="mt-2.5 text-xs font-normal text-home-muted leading-relaxed">
                {summary.message}
              </p>
              {progress.hasApproxNaam && (
                <p className="mt-1 text-[11px] text-home-muted">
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
              <p className="text-xs text-home-muted mt-1">
                {STRINGS.home.breakdownEmpty}
              </p>
            </button>
          )}
        </div>

        {/* 3. Primary Log Naam Jap Button */}
        <div className="mx-5 mb-3.5 shrink-0">
          <button
            type="button"
            onClick={openLogSheet}
            className="w-full min-h-[50px] py-3 px-6 rounded-full bg-home-cta-bg text-home-cta-fg font-semibold text-sm shadow-home-cta active:scale-[0.98] transition-transform flex items-center justify-center gap-2.5 cursor-pointer"
          >
            <RosaryIcon size={18} />
            <span>{STRINGS.home.logButton}</span>
          </button>
        </div>

        {/* 4. Today's Breakdown */}
        <div className="mx-5 mb-3.5 p-4 rounded-[20px] border border-home-card-border bg-home-card shadow-home-card shrink-0">
          <div className="flex items-start justify-between gap-3 mb-2.5">
            <h2 className="text-[11px] font-semibold uppercase tracking-wider text-home-muted leading-snug max-w-[115px]">
              {STRINGS.home.breakdownTitle}
            </h2>
            {breakdown.groups.length > 0 && (
              <span className="text-[11px] text-home-muted text-right leading-snug max-w-[165px]">
                {STRINGS.logging.breakdownTapHint}
              </span>
            )}
          </div>

          {breakdown.groups.length === 0 ? (
            <p className="text-sm text-home-muted">
              {STRINGS.home.breakdownEmpty}
            </p>
          ) : (
            <div className="flex flex-col gap-3.5">
              {breakdown.groups.map((group) => {
                const subtotalText =
                  group.method === 'counter'
                    ? `${formatNumber(group.subtotalValue)} ${STRINGS.home.unitNames.naam}`
                    : group.method === 'maala'
                      ? `${formatMethodValue('maala', group.subtotalValue)} (${formatNumber(group.subtotalNaam)} ${STRINGS.home.unitNames.naam})`
                      : `${formatDuration(group.subtotalValue)}${
                          group.hasApproxNaam
                            ? ` (~${formatNumber(group.subtotalNaam)} ${STRINGS.home.unitNames.naam})`
                            : ''
                        }`;

                return (
                  <div key={group.method} className="flex flex-col gap-2">
                    <div className="flex items-center justify-between text-[13px]">
                      <span className="font-semibold text-foreground">
                        {STRINGS.logging.methods[group.method]}
                      </span>
                      <span className="text-xs text-home-muted font-normal">
                        {STRINGS.logging.breakdownSubtotal}: {subtotalText}
                      </span>
                    </div>

                    <div className="flex flex-col gap-2">
                      {group.entries.map((entry) => (
                        <button
                          key={entry.id}
                          type="button"
                          onClick={() => openEditEntry(entry)}
                          className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl bg-home-entry-bg border border-home-entry-border flex items-center justify-between gap-3 text-left hover:border-home-pink-text/50 transition-colors cursor-pointer"
                        >
                          <span className="text-[13px] font-semibold text-foreground">
                            {formatEntrySummary(entry)}
                          </span>
                          <span className="flex items-center gap-2 text-xs text-home-muted">
                            {entry.method === 'maala' && (
                              <span>
                                {formatNumber(naamEquivalent(entry))}{' '}
                                {STRINGS.home.unitNames.naam}
                              </span>
                            )}
                            <Edit3 size={14} />
                          </span>
                        </button>
                      ))}
                    </div>
                  </div>
                );
              })}

              <div className="pt-3 border-t border-home-divider flex items-center justify-between gap-2 flex-wrap">
                <span className="text-[11px] font-semibold uppercase tracking-wider text-home-muted">
                  {STRINGS.logging.breakdownTotal}
                </span>
                <span className="text-[13px] font-semibold text-foreground">
                  {breakdown.hasApproxNaam ? '~' : ''}
                  {formatNumber(breakdown.totalMaalas)}{' '}
                  {breakdown.totalMaalas === 1
                    ? STRINGS.home.unitNames.maalaSingular
                    : STRINGS.home.unitNames.maalaPlural}{' '}
                  · {breakdown.hasApproxNaam ? '~' : ''}
                  {formatNumber(breakdown.totalNaam)} {STRINGS.home.unitNames.naam}
                  {breakdown.totalMinutes > 0
                    ? ` · ${formatDuration(breakdown.totalMinutes)}`
                    : ''}
                </span>
              </div>
            </div>
          )}
        </div>

        {/* 5. This Week (Seven Circular Mon-Sun Indicators) */}
        <div className="mx-5 mb-3.5 p-4 rounded-[20px] border border-home-card-border bg-home-card shadow-home-card shrink-0">
          <h2 className="text-[11px] font-semibold uppercase tracking-wider text-home-muted mb-3">
            {STRINGS.home.weekTitle}
          </h2>
          <div className="grid grid-cols-7 gap-2 justify-items-center">
            {week.map((day) => (
              <div
                key={day.date}
                title={day.label}
                aria-label={`${day.label}: ${day.showedUp ? 'active' : 'none'}`}
                className={`w-9 h-9 rounded-full flex items-center justify-center text-xs font-semibold transition-colors ${
                  day.showedUp
                    ? 'bg-home-dot-active-bg text-home-dot-active-fg'
                    : 'bg-home-dot-inactive-bg border border-home-dot-inactive-border text-home-muted'
                }`}
              >
                {day.shortLabel}
              </div>
            ))}
          </div>
        </div>

        {/* 6. Yearly Activity Heatmap */}
        <YearlyGrid
          entries={entries}
          currentTarget={target}
          targetHistory={targetHistory}
        />

        {/* 7. Lifetime Total */}
        <div className="mx-5 mb-4 p-4 rounded-[20px] border border-home-card-border bg-home-card shadow-home-card shrink-0">
          <h2 className="text-[11px] font-semibold uppercase tracking-wider text-home-muted mb-3">
            {STRINGS.home.lifetimeTitle}
          </h2>
          <div className="flex items-baseline gap-6 flex-wrap">
            <div>
              <div className="text-xl font-bold text-foreground">
                {lifetime.hasApproximateCounts ? '~' : ''}
                {formatNumber(lifetime.maalas)}
              </div>
              <div className="text-xs text-home-muted">
                {STRINGS.home.lifetimeMaalasLabel}
              </div>
            </div>
            <div>
              <div className="text-xl font-bold text-foreground">
                {lifetime.hasApproximateCounts ? '~' : ''}
                {formatNumber(lifetime.naam)}
              </div>
              <div className="text-xs text-home-muted">
                {STRINGS.home.lifetimeNaamLabel}
              </div>
            </div>
            {lifetime.timeMinutes > 0 && (
              <div>
                <div className="text-xl font-bold text-foreground">
                  {formatDuration(lifetime.timeMinutes)}
                </div>
                <div className="text-xs text-home-muted">
                  {STRINGS.home.lifetimeTimeLabel}
                </div>
              </div>
            )}
          </div>
          {lifetime.hasApproximateCounts && (
            <p className="mt-2.5 text-[11px] text-home-muted">
              {STRINGS.home.lifetimeApproxNote}
            </p>
          )}
        </div>
      </div>

      {/* Quiet Undo Toast */}
      <AnimatePresence>
        {undoToast && (
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 16 }}
            className="absolute bottom-[76px] left-4 right-4 z-40 rounded-2xl bg-foreground text-background px-4 py-3 shadow-xl flex items-center justify-between gap-3"
          >
            <div className="flex flex-col min-w-0">
              <span className="text-xs font-semibold leading-snug">
                {undoToast.headline}
              </span>
              {undoToast.progressLine && (
                <span className="text-[11px] opacity-80 leading-snug mt-0.5">
                  {undoToast.progressLine}
                </span>
              )}
            </div>
            <button
              type="button"
              onClick={handleUndoLog}
              className="min-h-[44px] px-3 rounded-xl bg-background/15 text-background text-xs font-bold shrink-0 cursor-pointer active:scale-95 transition-transform"
            >
              {STRINGS.logging.undoButton}
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Bottom Navigation: Home | Naam Jap */}
      <div className="absolute bottom-0 left-0 right-0 h-16 border-t border-home-divider bg-home-nav-bg flex z-40">
        <button
          type="button"
          onClick={() => handleSwitchMainTab('home')}
          className={`flex-1 min-h-[44px] flex flex-col items-center justify-center gap-1 h-full border-t-2 cursor-pointer transition-colors ${
            activeMainTab === 'home'
              ? 'border-home-nav-active text-home-nav-active'
              : 'border-transparent text-home-muted'
          }`}
        >
          <Home size={19} />
          <span className="text-[11px] font-medium">
            {STRINGS.home.navHome}
          </span>
        </button>

        <button
          type="button"
          onClick={() => handleSwitchMainTab('naam_jap')}
          className={`flex-1 min-h-[44px] flex flex-col items-center justify-center gap-1 h-full border-t-2 cursor-pointer transition-colors ${
            activeMainTab === 'naam_jap'
              ? 'border-home-nav-active text-home-nav-active'
              : 'border-transparent text-home-muted'
          }`}
        >
          <RosaryIcon size={19} />
          <span className="text-[11px] font-medium">
            {STRINGS.home.navNaamJap}
          </span>
        </button>
      </div>

      {/* Log Naam Jap Bottom Sheet */}
      <AnimatePresence>
        {showLogSheet && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setShowLogSheet(false)}
            className="absolute inset-0 z-50 bg-black/50 backdrop-blur-xs flex flex-col justify-end"
          >
            <motion.div
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              transition={{ type: 'spring', damping: 28, stiffness: 260 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-card rounded-t-[28px] border-t border-border p-6 pb-8 flex flex-col gap-4 max-h-[90%] overflow-y-auto"
            >
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-semibold text-foreground font-serif">
                  {STRINGS.logging.sheetTitle}
                </h2>
                <button
                  type="button"
                  onClick={() => setShowLogSheet(false)}
                  aria-label={STRINGS.home.targetSheet.cancelButton}
                  className="min-w-[44px] min-h-[44px] -mr-2 rounded-full flex items-center justify-center text-muted-foreground hover:text-foreground cursor-pointer"
                >
                  <X size={20} />
                </button>
              </div>

              {/* Method Selector: Maala | Counter | Time */}
              <div className="flex p-1 rounded-2xl bg-background border border-border-3d gap-1">
                {(['maala', 'counter', 'time'] as LogMethod[]).map((method) => {
                  const isSelected = logMethod === method;
                  return (
                    <button
                      key={method}
                      type="button"
                      onClick={() => handleSelectLogMethod(method)}
                      className={`flex-1 min-h-[44px] py-2 rounded-xl text-sm font-semibold transition-all cursor-pointer ${
                        isSelected
                          ? 'bg-surface-selected text-surface-selected-foreground shadow-sm'
                          : 'text-muted-foreground hover:text-foreground'
                      }`}
                    >
                      {STRINGS.logging.methods[method]}
                    </button>
                  );
                })}
              </div>

              {/* Repeat Last + Quick Chips */}
              <div className="flex flex-col gap-2">
                {lastEntry && (
                  <button
                    type="button"
                    onClick={handleApplyRepeatLast}
                    className="w-full min-h-[44px] px-4 py-2 rounded-xl border border-border-3d bg-background text-xs font-semibold text-foreground hover:border-primary/50 transition-colors cursor-pointer text-left flex items-center justify-between"
                  >
                    <span>
                      {STRINGS.logging.repeatLast(formatEntrySummary(lastEntry))}
                    </span>
                    <span className="text-primary">{STRINGS.logging.methods[lastEntry.method]}</span>
                  </button>
                )}

                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-[11px] font-medium text-muted-foreground">
                    {recentForMethod.length > 0
                      ? STRINGS.logging.quickPicksLabel
                      : STRINGS.logging.startersLabel}
                    :
                  </span>
                  {(recentForMethod.length > 0
                    ? recentForMethod
                    : [METHOD_STARTERS[logMethod]]
                  ).map((chipVal) => {
                    const isActive = logNumeric === chipVal;
                    return (
                      <button
                        key={chipVal}
                        type="button"
                        onClick={() => setLogValue(String(chipVal))}
                        className={`min-h-[44px] px-3.5 py-2 rounded-full text-xs font-semibold border transition-colors cursor-pointer ${
                          isActive
                            ? 'bg-surface-selected text-surface-selected-foreground border-border-selected'
                            : 'bg-background text-foreground border-border-3d'
                        }`}
                      >
                        {formatMethodValue(logMethod, chipVal)}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Value Input with Large +/- Steppers */}
              <div className="flex items-center justify-between gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => handleLogStep(-1)}
                  aria-label="Decrease log value"
                  className="w-12 h-12 min-w-[44px] min-h-[44px] rounded-full bg-muted text-foreground flex items-center justify-center active:scale-95 transition-transform cursor-pointer shrink-0"
                >
                  <Minus size={20} />
                </button>

                <div className="flex-1 min-w-0">
                  <input
                    type="text"
                    inputMode="numeric"
                    pattern="[0-9]*"
                    value={logValue}
                    onChange={(e) =>
                      setLogValue(e.target.value.replace(/[^0-9]/g, ''))
                    }
                    placeholder={STRINGS.logging.valuePlaceholder}
                    aria-label={STRINGS.logging.sheetTitle}
                    className="w-full text-center text-4xl font-bold text-primary bg-transparent border-b-2 border-primary pb-1.5 outline-none min-h-[48px] placeholder:text-muted-foreground/50"
                  />
                </div>

                <button
                  type="button"
                  onClick={() => handleLogStep(1)}
                  aria-label="Increase log value"
                  className="w-12 h-12 min-w-[44px] min-h-[44px] rounded-full bg-muted text-foreground flex items-center justify-center active:scale-95 transition-transform cursor-pointer shrink-0"
                >
                  <Plus size={20} />
                </button>
              </div>

              {logNumeric > 0 && (
                <p className="text-center text-xs font-medium text-muted-foreground -mt-1">
                  {logMethod === 'maala' &&
                    STRINGS.onboarding3.conversionMaala(
                      formatNumber(logNumeric),
                      formatNumber(maalaToNaam(logNumeric)),
                      logNumeric === 1
                    )}
                  {logMethod === 'counter' &&
                    STRINGS.onboarding3.conversionNaam(
                      formatNumber(logNumeric),
                      formatNumber(naamToMaala(logNumeric)),
                      naamToMaala(logNumeric) === 1
                    )}
                  {logMethod === 'time' && formatDuration(logNumeric)}
                </p>
              )}

              {/* Optional Approximate Naam Count (Time entries only) */}
              {logMethod === 'time' && (
                <div className="p-3.5 rounded-2xl bg-background border border-border flex flex-col gap-2">
                  <div className="flex items-center justify-between gap-2 flex-wrap">
                    <label
                      htmlFor="approx-naam-input"
                      className="text-xs font-medium text-muted-foreground"
                    >
                      {STRINGS.logging.approxLabel}
                    </label>
                    {lastApproxNaam !== null && (
                      <button
                        type="button"
                        onClick={() => setLogApproxNaam(String(lastApproxNaam))}
                        className="min-h-[44px] px-3 py-1.5 rounded-full bg-card border border-border-3d text-xs font-semibold text-primary cursor-pointer"
                      >
                        {STRINGS.logging.useLastApprox(
                          formatNumber(lastApproxNaam)
                        )}
                      </button>
                    )}
                  </div>
                  <input
                    id="approx-naam-input"
                    type="text"
                    inputMode="numeric"
                    pattern="[0-9]*"
                    value={logApproxNaam}
                    onChange={(e) =>
                      setLogApproxNaam(e.target.value.replace(/[^0-9]/g, ''))
                    }
                    placeholder={STRINGS.logging.approxPlaceholder}
                    className="w-full min-h-[44px] px-3.5 py-2 rounded-xl bg-card border border-border-3d text-sm text-foreground placeholder:text-muted-foreground outline-none focus:border-primary"
                  />
                </div>
              )}

              {/* Date Picker Row (Defaults to Today) */}
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <span className="text-xs font-medium text-muted-foreground flex items-center gap-1.5">
                  <Calendar size={14} />
                  {STRINGS.logging.dateLabel}
                </span>
                <div className="flex items-center gap-1.5 flex-wrap">
                  <button
                    type="button"
                    onClick={() => setLogDate(todayStr)}
                    className={`min-h-[44px] px-3 py-1.5 rounded-full text-xs font-semibold border transition-colors cursor-pointer ${
                      logDate === todayStr
                        ? 'bg-surface-selected text-surface-selected-foreground border-border-selected'
                        : 'bg-background text-foreground border-border-3d'
                    }`}
                  >
                    {STRINGS.logging.today}
                  </button>
                  <button
                    type="button"
                    onClick={() => setLogDate(yesterdayStr)}
                    className={`min-h-[44px] px-3 py-1.5 rounded-full text-xs font-semibold border transition-colors cursor-pointer ${
                      logDate === yesterdayStr
                        ? 'bg-surface-selected text-surface-selected-foreground border-border-selected'
                        : 'bg-background text-foreground border-border-3d'
                    }`}
                  >
                    {STRINGS.logging.yesterday}
                  </button>
                  <input
                    type="date"
                    value={logDate}
                    max={todayStr}
                    aria-label={STRINGS.logging.pickDate}
                    onChange={(e) => {
                      if (e.target.value) setLogDate(e.target.value);
                    }}
                    className="min-h-[44px] px-2.5 py-1.5 rounded-full text-xs font-medium bg-background text-foreground border border-border-3d outline-none focus:border-primary"
                  />
                </div>
              </div>

              <button
                type="button"
                onClick={handleSaveEntry}
                disabled={logNumeric <= 0}
                className={`w-full min-h-[52px] py-3.5 rounded-2xl text-sm font-semibold transition-all flex items-center justify-center ${
                  logNumeric > 0
                    ? 'bg-primary text-white active:scale-[0.98] cursor-pointer'
                    : 'bg-muted text-muted-foreground cursor-not-allowed pointer-events-none'
                }`}
              >
                {STRINGS.logging.saveButton}
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Edit / Delete Entry Bottom Sheet */}
      <AnimatePresence>
        {editingEntry && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setEditingEntry(null)}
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
                <div>
                  <h2 className="text-lg font-semibold text-foreground font-serif">
                    {STRINGS.logging.editTitle}
                  </h2>
                  <p className="text-xs text-muted-foreground">
                    {STRINGS.logging.methods[editingEntry.method]} · {editingEntry.date}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setEditingEntry(null)}
                  aria-label={STRINGS.home.targetSheet.cancelButton}
                  className="min-w-[44px] min-h-[44px] -mr-2 rounded-full flex items-center justify-center text-muted-foreground hover:text-foreground cursor-pointer"
                >
                  <X size={20} />
                </button>
              </div>

              <div className="flex items-center justify-between gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => handleEditEntryStep(-1)}
                  aria-label="Decrease entry value"
                  className="w-12 h-12 min-w-[44px] min-h-[44px] rounded-full bg-muted text-foreground flex items-center justify-center active:scale-95 transition-transform cursor-pointer shrink-0"
                >
                  <Minus size={20} />
                </button>

                <div className="flex-1 min-w-0">
                  <input
                    type="text"
                    inputMode="numeric"
                    pattern="[0-9]*"
                    value={editEntryValue}
                    onChange={(e) =>
                      setEditEntryValue(e.target.value.replace(/[^0-9]/g, ''))
                    }
                    aria-label={STRINGS.logging.editTitle}
                    className="w-full text-center text-4xl font-bold text-primary bg-transparent border-b-2 border-primary pb-1.5 outline-none min-h-[48px]"
                  />
                </div>

                <button
                  type="button"
                  onClick={() => handleEditEntryStep(1)}
                  aria-label="Increase entry value"
                  className="w-12 h-12 min-w-[44px] min-h-[44px] rounded-full bg-muted text-foreground flex items-center justify-center active:scale-95 transition-transform cursor-pointer shrink-0"
                >
                  <Plus size={20} />
                </button>
              </div>

              {editingEntry.method === 'time' && (
                <div className="p-3.5 rounded-2xl bg-background border border-border flex flex-col gap-2">
                  <label
                    htmlFor="edit-approx-naam-input"
                    className="text-xs font-medium text-muted-foreground"
                  >
                    {STRINGS.logging.approxLabel}
                  </label>
                  <input
                    id="edit-approx-naam-input"
                    type="text"
                    inputMode="numeric"
                    pattern="[0-9]*"
                    value={editEntryApprox}
                    onChange={(e) =>
                      setEditEntryApprox(e.target.value.replace(/[^0-9]/g, ''))
                    }
                    placeholder={STRINGS.logging.approxPlaceholder}
                    className="w-full min-h-[44px] px-3.5 py-2 rounded-xl bg-card border border-border-3d text-sm text-foreground placeholder:text-muted-foreground outline-none focus:border-primary"
                  />
                </div>
              )}

              <div className="flex flex-col gap-2.5 pt-1">
                <button
                  type="button"
                  onClick={handleSaveEditedEntry}
                  disabled={editNumeric <= 0}
                  className={`w-full min-h-[52px] py-3.5 rounded-2xl text-sm font-semibold transition-all flex items-center justify-center ${
                    editNumeric > 0
                      ? 'bg-primary text-white active:scale-[0.98] cursor-pointer'
                      : 'bg-muted text-muted-foreground cursor-not-allowed pointer-events-none'
                  }`}
                >
                  {STRINGS.logging.saveChangesButton}
                </button>
                <button
                  type="button"
                  onClick={handleDeleteEditedEntry}
                  className="w-full min-h-[48px] py-3 rounded-2xl text-sm font-semibold bg-background border border-border text-muted-foreground hover:text-foreground transition-colors cursor-pointer"
                >
                  {STRINGS.logging.deleteButton}
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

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
