import React, { useCallback, useEffect, useId, useMemo, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Award, Check, ChevronDown, Keyboard, RotateCcw } from 'lucide-react';
import { BhaktiEntry, ChantSource, SadhanaTarget } from '../types';
import {
  CASE_INSENSITIVE_TYPING,
  ResolvedMantra,
  evaluateTypedScreen,
  getAllMantras,
  resolveMantra,
} from '../mantras';
import {
  addToSession,
  clearSession,
  endSession,
  formatDuration,
  formatNumber,
  getActiveSession,
  loadCustomMantra,
  loadEntries,
  loadSelectedMantraId,
  loadTarget,
  progressToday,
  saveCustomMantra,
  saveSelectedMantraId,
  startSession,
  todayBreakdown,
} from '../sadhana';
import { STRINGS } from '../strings';
import { CustomMantraDialog } from './CustomMantraDialog';

const BHAKTI_DATA_UPDATED_EVENT = 'bhakti-data-updated';
const MALA_SIZE = 108;

function getCircleTextSizeClass(text: string): string {
  const len = text.length;
  if (len > 80) return 'text-xs leading-relaxed';
  if (len > 60) return 'text-sm leading-relaxed';
  if (len > 40) return 'text-base leading-snug';
  if (len > 25) return 'text-lg leading-snug';
  return 'text-xl leading-snug';
}

function getTypeTextSizeClass(targetLength: number): string {
  if (targetLength > 75) return 'text-sm leading-relaxed';
  if (targetLength > 40) return 'text-base leading-relaxed';
  return 'text-lg leading-loose';
}

type RenderSegment =
  | { type: 'word'; chars: Array<{ index: number; char: string }> }
  | { type: 'space'; index: number; isLineBreakSpace?: boolean };

function buildRenderLines(mantra: ResolvedMantra): RenderSegment[][] {
  if (!mantra.targetText) return [];

  const tokenizeSlice = (
    text: string,
    startOffset: number,
    trailingSpaceIndex?: number
  ): RenderSegment[] => {
    const segments: RenderSegment[] = [];
    let currentWord: Array<{ index: number; char: string }> = [];

    for (let i = 0; i < text.length; i++) {
      const ch = text[i];
      const absIndex = startOffset + i;
      if (ch === ' ') {
        if (currentWord.length > 0) {
          segments.push({ type: 'word', chars: currentWord });
          currentWord = [];
        }
        segments.push({ type: 'space', index: absIndex });
      } else {
        currentWord.push({ index: absIndex, char: ch });
      }
    }

    if (currentWord.length > 0) {
      segments.push({ type: 'word', chars: currentWord });
    }

    if (typeof trailingSpaceIndex === 'number') {
      segments.push({
        type: 'space',
        index: trailingSpaceIndex,
        isLineBreakSpace: true,
      });
    }

    return segments;
  };

  if (mantra.screenLines.length > 1) {
    const line1 = mantra.screenLines[0];
    const line2 = mantra.screenLines[1];
    return [
      tokenizeSlice(line1, 0, line1.length),
      tokenizeSlice(line2, line1.length + 1),
    ];
  }

  return [tokenizeSlice(mantra.targetText, 0)];
}

function isCoarseTouchPointer(): boolean {
  if (typeof window === 'undefined') return false;
  return Boolean(window.matchMedia?.('(pointer: coarse)')?.matches);
}

function buildWarmProgressLine(target: SadhanaTarget | null): string | null {
  if (!target) return null;
  const entries = loadEntries();
  const progress = progressToday(target, entries);

  if (target.unit === 'time') {
    const currentText = formatDuration(progress.completedMinutes);
    const targetText = formatDuration(target.value);
    if (progress.completedMinutes >= target.value) {
      return STRINGS.home.progressComplete(currentText, targetText);
    }
    if (progress.completedMinutes > 0) {
      return STRINGS.home.progressPartialTime(currentText, targetText);
    }
    return STRINGS.home.progressZero(currentText, targetText);
  }

  const approxPrefix = progress.hasApproxNaam ? '~' : '';
  if (target.unit === 'maala') {
    const currentText = `${approxPrefix}${formatNumber(progress.completedMaalas)}`;
    const unitWord =
      target.value === 1
        ? STRINGS.home.unitNames.maalaSingular
        : STRINGS.home.unitNames.maalaPlural;
    const targetText = `${formatNumber(target.value)} ${unitWord}`;
    if (progress.percent >= 100) {
      return STRINGS.home.progressComplete(currentText, targetText);
    }
    if (progress.completedNaam > 0) {
      return STRINGS.home.progressPartialNaam(currentText, targetText);
    }
    return STRINGS.home.progressZero(currentText, targetText);
  }

  const currentText = `${approxPrefix}${formatNumber(progress.completedNaam)}`;
  const targetText = `${formatNumber(target.value)} ${STRINGS.home.unitNames.naam}`;
  if (progress.percent >= 100) {
    return STRINGS.home.progressComplete(currentText, targetText);
  }
  if (progress.completedNaam > 0) {
    return STRINGS.home.progressPartialNaam(currentText, targetText);
  }
  return STRINGS.home.progressZero(currentText, targetText);
}

export function NaamJapScreen({
  headerSlot,
  target,
  entries,
  onOpenTargetSheet,
}: {
  headerSlot: React.ReactNode;
  target: SadhanaTarget | null;
  entries: BhaktiEntry[];
  onOpenTargetSheet: () => void;
}) {
  const instanceId = useId();
  // Keep reference so TypeScript and Stage 4 share the single typing sensitivity toggle
  void CASE_INSENSITIVE_TYPING;

  const [mode, setMode] = useState<ChantSource>(() => {
    const active = getActiveSession();
    return active?.source ?? 'tap';
  });
  const [selectedMantraId, setSelectedMantraId] = useState<string>(() =>
    loadSelectedMantraId()
  );
  const [customText, setCustomText] = useState<string>(() => loadCustomMantra());
  const [isMantraOpen, setIsMantraOpen] = useState(false);

  const [sessionCount, setSessionCount] = useState<number>(() => {
    const existing = getActiveSession();
    return existing?.count ?? 0;
  });

  const [showMalaOverlay, setShowMalaOverlay] = useState(false);
  const [overlayMaalasCount, setOverlayMaalasCount] = useState(0);
  const malaTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const [confirmClear, setConfirmClear] = useState(false);
  const [isCustomDialogOpen, setIsCustomDialogOpen] = useState(false);
  const [isDarkTheme, setIsDarkTheme] = useState(false);
  const [statusMessage, setStatusMessage] = useState<{
    headline: string;
    progressLine: string | null;
  } | null>(null);

  const rootRef = useRef<HTMLDivElement | null>(null);

  // Stage 4 Type mode state
  const [typedRaw, setTypedRaw] = useState('');
  const [cursorPos, setCursorPos] = useState(0);
  const [isTypeFocused, setIsTypeFocused] = useState(false);
  const [isScreenFading, setIsScreenFading] = useState(false);
  const [highlightRep, setHighlightRep] = useState<number | null>(null);
  const [keyboardInsetPx, setKeyboardInsetPx] = useState(0);

  const inputRef = useRef<HTMLTextAreaElement | null>(null);
  const displayBoxRef = useRef<HTMLDivElement | null>(null);
  const isComposingRef = useRef(false);
  const maxCountedOnScreenRef = useRef(0);
  const screenFadeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const repHighlightTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const focusScrollTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const mantras = useMemo(() => getAllMantras(customText), [customText]);
  const selectedMantra = useMemo(
    () => resolveMantra(selectedMantraId, customText),
    [selectedMantraId, customText]
  );

  const typedEval = useMemo(
    () => evaluateTypedScreen(typedRaw, selectedMantra),
    [typedRaw, selectedMantra]
  );
  const renderLines = useMemo(
    () => buildRenderLines(selectedMantra),
    [selectedMantra]
  );

  const triggerMalaOverlay = useCallback((totalCount: number) => {
    setOverlayMaalasCount(Math.floor(totalCount / MALA_SIZE));
    setShowMalaOverlay(true);
    if (malaTimerRef.current) clearTimeout(malaTimerRef.current);
    malaTimerRef.current = setTimeout(() => {
      setShowMalaOverlay(false);
    }, 3000);
  }, []);

  const syncFromStore = useCallback(() => {
    setSelectedMantraId(loadSelectedMantraId());
    setCustomText(loadCustomMantra());
    const active = getActiveSession();
    setSessionCount(active?.count ?? 0);
    if (active) {
      setMode(active.source);
    }
  }, []);

  const resetTypingScreen = useCallback((keepFocus: boolean) => {
    if (screenFadeTimerRef.current) {
      clearTimeout(screenFadeTimerRef.current);
      screenFadeTimerRef.current = null;
    }
    if (repHighlightTimerRef.current) {
      clearTimeout(repHighlightTimerRef.current);
      repHighlightTimerRef.current = null;
    }
    maxCountedOnScreenRef.current = 0;
    isComposingRef.current = false;
    setTypedRaw('');
    setCursorPos(0);
    setIsScreenFading(false);
    setHighlightRep(null);

    const el = inputRef.current;
    if (el) {
      el.value = '';
      if (keepFocus) {
        el.focus({ preventScroll: true });
        try {
          el.setSelectionRange(0, 0);
        } catch {
          // Ignore selection errors on unsupported browsers
        }
      }
    }
  }, []);

  useEffect(() => {
    if (!getActiveSession()) {
      startSession(mode);
    }

    const handleVisibilityChange = () => {
      if (document.visibilityState === 'hidden') {
        const active = getActiveSession();
        if (active && active.count > 0) {
          addToSession(0, active.source);
          window.dispatchEvent(new Event(BHAKTI_DATA_UPDATED_EVENT));
        }
      }
    };

    window.addEventListener(BHAKTI_DATA_UPDATED_EVENT, syncFromStore);
    document.addEventListener('visibilitychange', handleVisibilityChange);

    return () => {
      window.removeEventListener(BHAKTI_DATA_UPDATED_EVENT, syncFromStore);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      if (malaTimerRef.current) clearTimeout(malaTimerRef.current);
      if (screenFadeTimerRef.current) clearTimeout(screenFadeTimerRef.current);
      if (repHighlightTimerRef.current) clearTimeout(repHighlightTimerRef.current);
      if (focusScrollTimerRef.current) clearTimeout(focusScrollTimerRef.current);
    };
  }, [syncFromStore]);

  // Keep the display box and hint visible above on-screen mobile keyboards
  useEffect(() => {
    if (mode !== 'type') {
      setKeyboardInsetPx(0);
      return;
    }
    const vv = window.visualViewport;
    if (!vv) return;

    const handleViewportChange = () => {
      const hiddenBottom = Math.max(
        0,
        window.innerHeight - vv.height - vv.offsetTop
      );
      setKeyboardInsetPx(hiddenBottom > 60 ? hiddenBottom : 0);
      if (isTypeFocused && hiddenBottom > 60) {
        displayBoxRef.current?.scrollIntoView({
          behavior: 'smooth',
          block: 'center',
        });
      }
    };

    vv.addEventListener('resize', handleViewportChange);
    vv.addEventListener('scroll', handleViewportChange);
    return () => {
      vv.removeEventListener('resize', handleViewportChange);
      vv.removeEventListener('scroll', handleViewportChange);
    };
  }, [mode, isTypeFocused]);

  const handleModeSwitch = (nextMode: ChantSource) => {
    if (nextMode === mode) return;
    endSession();
    startSession(nextMode);
    resetTypingScreen(false);
    setMode(nextMode);
    setSessionCount(0);
    setConfirmClear(false);
    setStatusMessage(null);
    window.dispatchEvent(new Event(BHAKTI_DATA_UPDATED_EVENT));
  };

  const handleSelectMantra = (mantraId: string) => {
    if (mantraId === 'custom') {
      setIsMantraOpen(false);
      setIsDarkTheme(Boolean(rootRef.current?.closest('.dark')));
      setIsCustomDialogOpen(true);
      return;
    }

    saveSelectedMantraId(mantraId);
    setSelectedMantraId(mantraId);
    setIsMantraOpen(false);
    setConfirmClear(false);
    setStatusMessage(null);
    resetTypingScreen(false);

    endSession();
    startSession(mode);
    setSessionCount(0);
    window.dispatchEvent(new Event(BHAKTI_DATA_UPDATED_EVENT));
  };

  const handleSaveCustomMantra = (normalizedText: string) => {
    saveCustomMantra(normalizedText);
    saveSelectedMantraId('custom');
    setCustomText(normalizedText);
    setSelectedMantraId('custom');
    setIsCustomDialogOpen(false);
    setIsMantraOpen(false);
    setConfirmClear(false);
    setStatusMessage(null);
    resetTypingScreen(false);

    endSession();
    startSession(mode);
    setSessionCount(0);
    window.dispatchEvent(new Event(BHAKTI_DATA_UPDATED_EVENT));
  };

  const handleTapCircle = () => {
    const prevCount = getActiveSession()?.count ?? sessionCount;
    const updated = addToSession(1, 'tap');
    setSessionCount(updated.count);
    setConfirmClear(false);
    setStatusMessage(null);

    if (
      Math.floor(updated.count / MALA_SIZE) > Math.floor(prevCount / MALA_SIZE)
    ) {
      triggerMalaOverlay(updated.count);
    }

    window.dispatchEvent(new Event(BHAKTI_DATA_UPDATED_EVENT));
  };

  const syncCursorFromElement = (el: HTMLTextAreaElement) => {
    const maxLen = selectedMantra.targetText.length;
    if (isCoarseTouchPointer()) {
      const endPos = Math.min(el.value.length, maxLen);
      setCursorPos(endPos);
      if (
        !isComposingRef.current &&
        (el.selectionStart !== el.value.length ||
          el.selectionEnd !== el.value.length)
      ) {
        try {
          el.setSelectionRange(el.value.length, el.value.length);
        } catch {
          // Ignore on unsupported browsers
        }
      }
      return;
    }
    const sel = el.selectionStart ?? el.value.length;
    setCursorPos(Math.min(sel, maxLen));
  };

  const processTypedElement = (el: HTMLTextAreaElement, composing: boolean) => {
    if (isScreenFading) return;

    const maxLen = selectedMantra.targetText.length;
    if (!composing && el.value.length > maxLen) {
      el.value = el.value.slice(0, maxLen);
    }

    const nextValue = el.value;
    setTypedRaw(nextValue);
    setConfirmClear(false);
    setStatusMessage(null);
    syncCursorFromElement(el);

    if (composing) return;

    const evalResult = evaluateTypedScreen(nextValue, selectedMantra);
    if (evalResult.completedNaam > maxCountedOnScreenRef.current) {
      const delta = evalResult.completedNaam - maxCountedOnScreenRef.current;
      const newlyCompletedIdx = evalResult.completedNaam - 1;
      maxCountedOnScreenRef.current = evalResult.completedNaam;

      const prevCount = getActiveSession()?.count ?? sessionCount;
      const updated = addToSession(delta, 'type');
      setSessionCount(updated.count);

      if (
        Math.floor(updated.count / MALA_SIZE) > Math.floor(prevCount / MALA_SIZE)
      ) {
        triggerMalaOverlay(updated.count);
      }

      setHighlightRep(newlyCompletedIdx);
      if (repHighlightTimerRef.current) clearTimeout(repHighlightTimerRef.current);
      repHighlightTimerRef.current = setTimeout(() => {
        setHighlightRep(null);
      }, 450);

      window.dispatchEvent(new Event(BHAKTI_DATA_UPDATED_EVENT));
    }

    if (evalResult.isScreenComplete && maxLen > 0) {
      setIsScreenFading(true);
      if (screenFadeTimerRef.current) clearTimeout(screenFadeTimerRef.current);
      screenFadeTimerRef.current = setTimeout(() => {
        resetTypingScreen(true);
      }, 500);
    }
  };

  const handleTypeFocus = (e: React.FocusEvent<HTMLTextAreaElement>) => {
    setIsTypeFocused(true);
    syncCursorFromElement(e.currentTarget);
    if (focusScrollTimerRef.current) clearTimeout(focusScrollTimerRef.current);
    focusScrollTimerRef.current = setTimeout(() => {
      displayBoxRef.current?.scrollIntoView({
        behavior: 'smooth',
        block: 'center',
      });
    }, 120);
  };

  const handleTypeBlur = () => {
    setIsTypeFocused(false);
    isComposingRef.current = false;
  };

  const handleTypeBeforeInput = (
    e: React.FormEvent<HTMLTextAreaElement>
  ) => {
    if (isScreenFading) {
      e.preventDefault();
    }
  };

  const handleTypeInput = (e: React.FormEvent<HTMLTextAreaElement>) => {
    processTypedElement(e.currentTarget, isComposingRef.current);
  };

  const handleCompositionStart = () => {
    isComposingRef.current = true;
  };

  const handleCompositionEnd = (
    e: React.CompositionEvent<HTMLTextAreaElement>
  ) => {
    isComposingRef.current = false;
    processTypedElement(e.currentTarget, false);
  };

  const handleTypeSelect = (e: React.SyntheticEvent<HTMLTextAreaElement>) => {
    syncCursorFromElement(e.currentTarget);
  };

  const handleTypeKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (isScreenFading) {
      e.preventDefault();
      return;
    }
    if (
      isCoarseTouchPointer() &&
      (e.key === 'ArrowLeft' ||
        e.key === 'ArrowRight' ||
        e.key === 'ArrowUp' ||
        e.key === 'ArrowDown' ||
        e.key === 'Home' ||
        e.key === 'End')
    ) {
      e.preventDefault();
    }
  };

  const focusTypeInput = () => {
    const el = inputRef.current;
    if (!el) return;
    el.focus({ preventScroll: true });
    if (isCoarseTouchPointer()) {
      try {
        el.setSelectionRange(el.value.length, el.value.length);
      } catch {
        // Ignore on unsupported browsers
      }
    }
  };

  const handleFinishSession = () => {
    const finished = endSession();
    startSession(mode);
    resetTypingScreen(false);
    setSessionCount(0);
    setConfirmClear(false);

    const progressLine = buildWarmProgressLine(loadTarget());
    setStatusMessage({
      headline: finished
        ? STRINGS.naamJap.finishedStatus(formatNumber(finished.count))
        : STRINGS.naamJap.emptyFinishStatus,
      progressLine,
    });

    window.dispatchEvent(new Event(BHAKTI_DATA_UPDATED_EVENT));
  };

  const handleRequestClear = () => {
    if (sessionCount <= 0) return;
    setConfirmClear(true);
    setStatusMessage(null);
  };

  const handleConfirmClear = () => {
    clearSession();
    startSession(mode);
    resetTypingScreen(false);
    setSessionCount(0);
    setConfirmClear(false);
    setShowMalaOverlay(false);
    setStatusMessage({
      headline: STRINGS.naamJap.clearedStatus,
      progressLine: null,
    });
    window.dispatchEvent(new Event(BHAKTI_DATA_UPDATED_EVENT));
  };

  const keepFocusOnPress = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (mode === 'type' && isTypeFocused) {
      e.preventDefault();
    }
  };

  const intoMala = sessionCount % MALA_SIZE;
  const completedSessionMaalas = Math.floor(sessionCount / MALA_SIZE);
  const malaPercent = Math.min(100, Math.round((intoMala / MALA_SIZE) * 100));
  const toNextMala = MALA_SIZE - intoMala;
  const circleDisplayText = selectedMantra.singleNaamText;

  const todayProgress = useMemo(
    () => progressToday(target, entries),
    [target, entries]
  );
  const breakdown = useMemo(() => todayBreakdown(entries), [entries]);

  const progressCardDisplay = useMemo(() => {
    if (!target) return null;
    if (target.unit === 'time') {
      return {
        current: formatDuration(todayProgress.completedMinutes),
        targetLabel: formatDuration(target.value),
        percent: todayProgress.percent,
      };
    }
    const approxPrefix = todayProgress.hasApproxNaam ? '~' : '';
    if (target.unit === 'maala') {
      const unitWord =
        target.value === 1
          ? STRINGS.home.unitNames.maalaSingular
          : STRINGS.home.unitNames.maalaPlural;
      return {
        current: `${approxPrefix}${formatNumber(todayProgress.completedMaalas)}`,
        targetLabel: `${formatNumber(target.value)} ${unitWord}`,
        percent: todayProgress.percent,
      };
    }
    return {
      current: `${approxPrefix}${formatNumber(todayProgress.completedNaam)}`,
      targetLabel: `${formatNumber(target.value)} ${STRINGS.home.unitNames.naam}`,
      percent: todayProgress.percent,
    };
  }, [target, todayProgress]);

  const todayTotalMaalasUnit =
    breakdown.totalMaalas === 1
      ? STRINGS.home.unitNames.maalaSingular
      : STRINGS.home.unitNames.maalaPlural;
  const todayTotalApproxPrefix = breakdown.hasApproxNaam ? '~' : '';

  return (
    <div
      ref={rootRef}
      className="h-full bg-background flex flex-col relative overflow-hidden"
    >
      {/* Calm 3-second Mala Completion Overlay */}
      <AnimatePresence>
        {showMalaOverlay && (
          <motion.div
            initial={{ opacity: 0, scale: 0.94 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.96 }}
            transition={{ duration: 0.25 }}
            className="pointer-events-none absolute inset-0 z-40 flex items-center justify-center px-6"
          >
            <div className="rounded-[28px] border border-primary/30 bg-card/95 backdrop-blur-md px-6 py-5 shadow-card-3d flex flex-col items-center text-center gap-2.5 max-w-[280px]">
              <div className="w-12 h-12 rounded-2xl bg-primary/15 border border-secondary/30 text-primary flex items-center justify-center">
                <Award size={24} />
              </div>
              <p className="font-serif font-semibold text-lg tracking-tight text-foreground">
                {STRINGS.naamJap.malaCompleteTitle}
              </p>
              <p className="text-xs text-muted-foreground">
                {STRINGS.naamJap.malaCompleteCount(
                  formatNumber(overlayMaalasCount),
                  overlayMaalasCount === 1
                )}
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main single-column scrollable Naam Jap body */}
      <div
        className="flex-1 overflow-y-auto pb-4 flex flex-col [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        style={
          keyboardInsetPx > 0
            ? { paddingBottom: `${keyboardInsetPx + 16}px` }
            : undefined
        }
      >
        {/* Shared Home Header */}
        {headerSlot}

        <div className="px-6 flex-1 flex flex-col gap-3">
          {/* 1. Mode Switcher: Tap | Type */}
          <div
            role="tablist"
            aria-label={STRINGS.naamJap.modeSwitcherAria}
            className="flex p-1 rounded-2xl bg-muted gap-1"
          >
            {(['tap', 'type'] as ChantSource[]).map((item) => {
              const isActive = mode === item;
              return (
                <button
                  key={item}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => handleModeSwitch(item)}
                  className={`flex-1 min-h-[44px] py-2 rounded-xl text-xs font-semibold relative cursor-pointer transition-colors ${
                    isActive
                      ? 'text-primary'
                      : 'text-foreground/75 hover:text-foreground'
                  }`}
                >
                  {isActive && (
                    <motion.div
                      layoutId={`naam-jap-mode-pill-${instanceId}`}
                      transition={{
                        type: 'spring',
                        stiffness: 380,
                        damping: 30,
                      }}
                      className="absolute inset-0 rounded-xl bg-background shadow-sm"
                    />
                  )}
                  <span className="relative z-10">
                    {STRINGS.naamJap.modes[item]}
                  </span>
                </button>
              );
            })}
          </div>

          {/* 2. Mantra Selector (shared across Tap & Type modes) */}
          <div className="relative">
            <button
              type="button"
              onClick={() => setIsMantraOpen((prev) => !prev)}
              aria-expanded={isMantraOpen}
              aria-label={STRINGS.naamJap.mantraSelectorAria}
              className="w-full min-h-[52px] rounded-2xl border border-border bg-card px-4 py-3 shadow-elevated-card flex items-center justify-between gap-3 text-left cursor-pointer hover:border-primary/40 transition-colors"
            >
              <div className="min-w-0 flex flex-col">
                <span className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                  {STRINGS.naamJap.mantraLabel}
                </span>
                <span className="text-sm font-semibold text-foreground truncate">
                  {selectedMantra.id === 'custom' && !selectedMantra.isEmptyCustom
                    ? selectedMantra.singleNaamText
                    : selectedMantra.name}
                </span>
              </div>
              <ChevronDown
                size={18}
                className={`text-muted-foreground shrink-0 transition-transform duration-200 ${
                  isMantraOpen ? 'rotate-180' : ''
                }`}
              />
            </button>

            <AnimatePresence>
              {isMantraOpen && (
                <motion.div
                  initial={{ opacity: 0, y: -6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.16 }}
                  role="listbox"
                  aria-label={STRINGS.naamJap.mantraListAria}
                  className="mt-2 max-h-[300px] overflow-y-auto rounded-2xl border border-border bg-card shadow-card-3d p-1.5 flex flex-col gap-1 z-20"
                >
                  {mantras.map((mantra) => {
                    const isSelected = mantra.id === selectedMantraId;
                    const displayLabel =
                      mantra.id === 'custom' && !mantra.isEmptyCustom
                        ? `${mantra.name}: ${mantra.singleNaamText}`
                        : mantra.name;
                    return (
                      <button
                        key={mantra.id}
                        type="button"
                        role="option"
                        aria-selected={isSelected}
                        onClick={() => handleSelectMantra(mantra.id)}
                        className={`w-full min-h-[44px] px-3 py-2 rounded-xl flex items-center justify-between gap-2 text-left text-sm transition-colors cursor-pointer ${
                          isSelected
                            ? 'bg-primary/12 text-primary font-semibold'
                            : 'text-foreground hover:bg-muted/40'
                        }`}
                      >
                        <span className="truncate">{displayLabel}</span>
                        {isSelected && (
                          <Check size={16} className="text-primary shrink-0" />
                        )}
                      </button>
                    );
                  })}
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* 3. Main Practice Area */}
          {mode === 'tap' ? (
            <div className="flex flex-col items-center gap-3 pt-0.5">
              {/* Tap Circle (Slide button intentionally omitted) */}
              <button
                type="button"
                onClick={handleTapCircle}
                aria-label={STRINGS.naamJap.tapCircleAria(circleDisplayText)}
                className="w-56 h-56 rounded-full border-2 border-primary/30 bg-card shadow-card-3d active:scale-95 transition-transform flex flex-col items-center justify-center px-5 text-center select-none cursor-pointer relative overflow-hidden hover:border-primary/50"
              >
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-3 rounded-full border border-border/50"
                />
                <span
                  className={`relative z-10 font-serif font-semibold tracking-tight text-foreground break-words ${getCircleTextSizeClass(
                    circleDisplayText
                  )}`}
                >
                  {circleDisplayText}
                </span>
              </button>

              <p className="text-xs text-muted-foreground text-center">
                {STRINGS.naamJap.tapHint}
              </p>

              {/* Next Mala Progress Card */}
              <div className="w-full rounded-[24px] border border-border border-b-[6px] border-b-border-card-b bg-card shadow-elevated-card p-3.5 flex flex-col gap-2">
                <div className="flex items-baseline justify-between gap-2">
                  <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                    {STRINGS.naamJap.nextMalaHeading}
                  </span>
                  <span className="font-serif font-semibold text-lg tracking-tight text-foreground">
                    {STRINGS.naamJap.malaProgress(
                      formatNumber(intoMala),
                      formatNumber(MALA_SIZE)
                    )}
                  </span>
                </div>

                <div className="h-2.5 w-full rounded-full bg-progress-track ring-1 ring-inset ring-border/40 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-primary transition-all duration-200"
                    style={{ width: `${malaPercent}%` }}
                  />
                </div>

                <div className="flex items-center justify-between text-xs text-muted-foreground">
                  <span>
                    {STRINGS.naamJap.sessionCountLabel(
                      formatNumber(sessionCount)
                    )}
                  </span>
                  {completedSessionMaalas > 0 && (
                    <span className="font-semibold text-primary">
                      {STRINGS.naamJap.malaCompleteCount(
                        formatNumber(completedSessionMaalas),
                        completedSessionMaalas === 1
                      )}
                    </span>
                  )}
                </div>
              </div>
            </div>
          ) : (
            <div className="flex flex-col gap-3 pt-0.5">
              {/* Type Hint Row */}
              <div className="flex items-start gap-2 text-xs text-muted-foreground px-1">
                <Keyboard size={15} className="text-primary shrink-0 mt-0.5" />
                <p className="leading-relaxed">
                  {STRINGS.naamJap.typing.hint}
                  {selectedMantra.screenLines.length > 1
                    ? ` ${STRINGS.naamJap.typing.twoLineHint}`
                    : ''}
                </p>
              </div>

              {/* Type Display Box + Hidden Mobile-Safe Textarea */}
              <div
                ref={displayBoxRef}
                onClick={focusTypeInput}
                className={`relative w-full min-h-[140px] rounded-[24px] border border-b-[6px] border-b-border-card-b bg-card shadow-elevated-card p-5 flex flex-col items-center justify-center transition-colors cursor-text ${
                  isTypeFocused
                    ? 'border-primary/50'
                    : 'border-border hover:border-primary/35'
                }`}
              >
                <textarea
                  ref={inputRef}
                  rows={1}
                  aria-label={STRINGS.naamJap.typing.inputAria}
                  autoCapitalize="off"
                  autoCorrect="off"
                  autoComplete="off"
                  spellCheck={false}
                  enterKeyHint="next"
                  onFocus={handleTypeFocus}
                  onBlur={handleTypeBlur}
                  onBeforeInput={handleTypeBeforeInput}
                  onInput={handleTypeInput}
                  onSelect={handleTypeSelect}
                  onKeyDown={handleTypeKeyDown}
                  onCompositionStart={handleCompositionStart}
                  onCompositionEnd={handleCompositionEnd}
                  className="absolute inset-0 w-full h-full opacity-0 text-base resize-none caret-transparent cursor-text z-10 selection:bg-transparent"
                />

                {/* Visual Character Layer */}
                <div
                  aria-hidden="true"
                  className={`pointer-events-none w-full font-mono text-center flex flex-col items-center justify-center gap-2 transition-opacity duration-500 ${
                    isScreenFading ? 'opacity-0' : 'opacity-100'
                  } ${getTypeTextSizeClass(selectedMantra.targetText.length)}`}
                >
                  {renderLines.map((segments, lineIdx) => (
                    <div
                      key={lineIdx}
                      className="flex flex-wrap items-center justify-center w-full"
                    >
                      {segments.map((seg, segIdx) => {
                        if (seg.type === 'space') {
                          const state = typedEval.charStates[seg.index] ?? 'untyped';
                          const isCursor =
                            isTypeFocused &&
                            !isScreenFading &&
                            cursorPos === seg.index;

                          let spaceClass = 'text-muted-foreground/60';
                          if (state === 'correct') {
                            spaceClass = 'text-primary';
                          } else if (state === 'wrong') {
                            spaceClass =
                              'text-typing-mismatch bg-typing-mismatch-bg underline decoration-typing-mismatch/70 underline-offset-4';
                          }

                          return (
                            <span
                              key={`sp-${seg.index}-${segIdx}`}
                              className={`inline-block px-1 min-w-[8px] rounded-[2px] ${spaceClass} ${
                                isCursor
                                  ? 'bg-primary/20 border-l-2 border-primary'
                                  : ''
                              }`}
                            >
                              {seg.isLineBreakSpace ? '\u21B5' : '\u00A0'}
                            </span>
                          );
                        }

                        return (
                          <span
                            key={`wd-${lineIdx}-${segIdx}`}
                            className="inline-flex flex-nowrap whitespace-nowrap"
                          >
                            {seg.chars.map(({ index, char }) => {
                              const state =
                                typedEval.charStates[index] ?? 'untyped';
                              const isCursor =
                                isTypeFocused &&
                                !isScreenFading &&
                                cursorPos === index;

                              const repUnitStride =
                                selectedMantra.lines.length > 1
                                  ? selectedMantra.targetText.length + 1
                                  : selectedMantra.lines[0].length + 1;
                              const repIdx = Math.floor(index / repUnitStride);
                              const isHighlighted =
                                highlightRep !== null && repIdx === highlightRep;

                              let charClass = 'text-muted-foreground/60';
                              if (state === 'correct') {
                                charClass = 'text-primary';
                              } else if (state === 'wrong') {
                                charClass =
                                  'text-typing-mismatch bg-typing-mismatch-bg underline decoration-typing-mismatch/70 underline-offset-4';
                              }

                              return (
                                <span
                                  key={index}
                                  className={`rounded-[2px] transition-colors ${charClass} ${
                                    isHighlighted ? 'bg-primary/15' : ''
                                  } ${
                                    isCursor
                                      ? 'bg-primary/20 border-l-2 border-primary'
                                      : ''
                                  }`}
                                >
                                  {char}
                                </span>
                              );
                            })}
                          </span>
                        );
                      })}
                      {lineIdx === renderLines.length - 1 &&
                        isTypeFocused &&
                        !isScreenFading &&
                        cursorPos >= selectedMantra.targetText.length && (
                          <span
                            aria-hidden="true"
                            className="inline-block w-0.5 h-[1.1em] bg-primary/80 ml-0.5 align-middle"
                          />
                        )}
                    </div>
                  ))}
                </div>

                {/* Focus prompt pill (taps fall through to hidden textarea) */}
                {!isTypeFocused && !isScreenFading && (
                  <div className="pointer-events-none mt-3 z-20">
                    <span className="inline-flex items-center px-3.5 py-1.5 rounded-full bg-background/95 border border-border shadow-sm text-xs font-semibold text-primary">
                      {typedRaw.length > 0
                        ? STRINGS.naamJap.typing.tapToContinue
                        : STRINGS.naamJap.typing.tapToStart}
                    </span>
                  </div>
                )}
              </div>

              {/* Type Session & Character Progress Row */}
              <div className="flex items-center justify-between gap-2 px-1 text-xs text-muted-foreground">
                <span>
                  {STRINGS.naamJap.sessionCountLabel(
                    formatNumber(sessionCount)
                  )}
                </span>
                {typedEval.typedCount > 0 && (
                  <span>
                    {STRINGS.naamJap.typing.charCounter(
                      formatNumber(typedEval.typedCount),
                      formatNumber(typedEval.totalChars)
                    )}
                  </span>
                )}
              </div>
            </div>
          )}

          {/* Action Buttons: Finish & Clear this session (shared by Tap & Type) */}
          <div className="w-full flex flex-col gap-2.5">
            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={handleFinishSession}
                className="flex-1 min-h-[44px] px-4 rounded-2xl bg-primary text-white text-sm font-semibold shadow-sm active:scale-95 transition-transform cursor-pointer"
              >
                {STRINGS.naamJap.finishButton}
              </button>

              <button
                type="button"
                onPointerDown={keepFocusOnPress}
                onClick={handleRequestClear}
                disabled={sessionCount <= 0}
                className={`min-h-[44px] px-3.5 rounded-2xl border border-border bg-card text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors ${
                  sessionCount > 0
                    ? 'text-foreground hover:border-primary/40 cursor-pointer active:scale-95'
                    : 'text-muted-foreground opacity-45 cursor-not-allowed'
                }`}
              >
                <RotateCcw size={14} />
                <span>{STRINGS.naamJap.clearButton}</span>
              </button>
            </div>

            {/* Clear Confirmation */}
            <AnimatePresence>
              {confirmClear && (
                <motion.div
                  initial={{ opacity: 0, y: -4 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -4 }}
                  className="rounded-2xl border border-border bg-card p-3.5 flex flex-col gap-2.5 shadow-elevated-card"
                >
                  <p className="text-xs font-semibold text-foreground">
                    {STRINGS.naamJap.clearConfirmTitle(
                      formatNumber(sessionCount)
                    )}
                  </p>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onPointerDown={keepFocusOnPress}
                      onClick={handleConfirmClear}
                      className="flex-1 min-h-[44px] px-3 rounded-xl bg-surface-selected text-surface-selected-foreground text-xs font-semibold cursor-pointer active:scale-95 transition-transform"
                    >
                      {STRINGS.naamJap.clearConfirmYes}
                    </button>
                    <button
                      type="button"
                      onPointerDown={keepFocusOnPress}
                      onClick={() => setConfirmClear(false)}
                      className="flex-1 min-h-[44px] px-3 rounded-xl border border-border bg-background text-foreground text-xs font-semibold cursor-pointer active:scale-95 transition-transform"
                    >
                      {STRINGS.naamJap.clearConfirmCancel}
                    </button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Quiet Status / Warm Partial Progress Message after Finish or Clear */}
            {statusMessage && (
              <div className="rounded-2xl border border-border bg-card px-4 py-3 text-center">
                <p className="text-xs font-semibold text-foreground">
                  {statusMessage.headline}
                </p>
                {statusMessage.progressLine && (
                  <p className="text-xs text-muted-foreground mt-0.5">
                    {statusMessage.progressLine}
                  </p>
                )}
              </div>
            )}
          </div>

          {/* 4. Today Stats Cards (2x2 Grid) */}
          <div
            role="region"
            aria-label={STRINGS.naamJap.stats.gridAria}
            className="grid grid-cols-2 gap-3 pt-1"
          >
            {/* Card 1: Today's progress (opens dashboard's target sheet) */}
            <button
              type="button"
              onClick={onOpenTargetSheet}
              aria-label={STRINGS.home.editTargetAria}
              className="aspect-square min-h-[44px] rounded-2xl border border-border bg-card shadow-elevated-card p-3.5 flex flex-col justify-between text-left hover:border-primary/40 active:scale-[0.98] transition-all cursor-pointer"
            >
              <span className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground leading-tight">
                {STRINGS.naamJap.stats.todayProgressTitle}
              </span>

              {progressCardDisplay ? (
                <div className="flex flex-col gap-2 w-full">
                  <div>
                    <div className="font-serif font-semibold text-2xl tracking-tight text-foreground leading-none truncate">
                      {progressCardDisplay.current}
                    </div>
                    <div className="text-[11px] text-muted-foreground mt-1 truncate">
                      / {progressCardDisplay.targetLabel}
                    </div>
                  </div>
                  <div className="h-2 w-full rounded-full bg-progress-track ring-1 ring-inset ring-border/40 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-primary transition-all duration-300"
                      style={{ width: `${progressCardDisplay.percent}%` }}
                    />
                  </div>
                </div>
              ) : (
                <div className="flex flex-col gap-1">
                  <span className="font-serif font-semibold text-base tracking-tight text-foreground">
                    {STRINGS.home.noTargetTitle}
                  </span>
                  <span className="text-xs font-semibold text-primary">
                    {STRINGS.home.noTargetAction}
                  </span>
                </div>
              )}
            </button>

            {/* Card 2: Today's total (maalas and naam combined) */}
            <div className="aspect-square rounded-2xl border border-border bg-card shadow-elevated-card p-3.5 flex flex-col justify-between">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground leading-tight">
                {STRINGS.naamJap.stats.todayTotalTitle}
              </span>

              <div>
                <div className="flex items-baseline gap-1 flex-wrap">
                  <span className="font-serif font-semibold text-2xl tracking-tight text-foreground leading-none">
                    {todayTotalApproxPrefix}
                    {formatNumber(breakdown.totalMaalas)}
                  </span>
                  <span className="text-xs text-muted-foreground">
                    {todayTotalMaalasUnit}
                  </span>
                </div>
                <div className="text-xs font-medium text-muted-foreground mt-1.5 truncate">
                  {todayTotalApproxPrefix}
                  {formatNumber(breakdown.totalNaam)}{' '}
                  {STRINGS.home.unitNames.naam}
                </div>
              </div>
            </div>

            {/* Card 3: This session */}
            <div className="aspect-square rounded-2xl border border-border bg-card shadow-elevated-card p-3.5 flex flex-col justify-between">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground leading-tight">
                {STRINGS.naamJap.stats.thisSessionTitle}
              </span>

              <div>
                <div className="font-serif font-semibold text-2xl tracking-tight text-foreground leading-none">
                  {formatNumber(sessionCount)}
                </div>
                <div className="text-xs text-muted-foreground mt-1.5">
                  {STRINGS.home.unitNames.naam}
                </div>
              </div>
            </div>

            {/* Card 4: To next mala */}
            <div
              aria-label={`${STRINGS.naamJap.stats.toNextMalaTitle}: ${STRINGS.naamJap.stats.toGoLabel(
                formatNumber(toNextMala)
              )}`}
              className="aspect-square rounded-2xl border border-border bg-card shadow-elevated-card p-3.5 flex flex-col justify-between"
            >
              <span className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground leading-tight">
                {STRINGS.naamJap.stats.toNextMalaTitle}
              </span>

              <div>
                <div className="flex items-baseline gap-1.5 flex-wrap">
                  <span className="font-serif font-semibold text-2xl tracking-tight text-foreground leading-none">
                    {formatNumber(toNextMala)}
                  </span>
                  <span className="text-xs text-muted-foreground">
                    {STRINGS.naamJap.stats.toGoSuffix}
                  </span>
                </div>
                <div className="text-[11px] text-muted-foreground mt-1.5">
                  {STRINGS.naamJap.malaProgress(
                    formatNumber(intoMala),
                    formatNumber(MALA_SIZE)
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Devotion Caption */}
          <p className="text-xs text-muted-foreground text-center leading-relaxed pt-1 pb-2">
            {mode === 'tap'
              ? STRINGS.naamJap.caption
              : STRINGS.naamJap.typing.caption}
          </p>
        </div>
      </div>

      {/* Custom Mantra Bottom-Sheet Dialog (Portal) */}
      <CustomMantraDialog
        isOpen={isCustomDialogOpen}
        initialValue={customText}
        isDarkTheme={isDarkTheme}
        onClose={() => setIsCustomDialogOpen(false)}
        onSave={handleSaveCustomMantra}
      />
    </div>
  );
}
