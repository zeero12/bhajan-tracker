import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { PenLine, Smartphone, Circle, Hash, Timer, CheckCircle, Plus, Minus, ChevronUp, ChevronDown } from 'lucide-react';
import { Theme } from '../types';

interface Onboarding3Props {
  theme: Theme;
  onNext: () => void;
  practiceLevel: 'regular' | 'sometimes' | 'new';
  language: 'en' | 'hi';
}

type PracticeSource = 'manual' | 'inapp' | null;
type ManualMethod = 'maala' | 'counter' | 'timer' | 'done' | null;

export function Onboarding3({ theme, onNext, practiceLevel, language }: Onboarding3Props) {
  const [practiceSource, setPracticeSource] = useState<PracticeSource>(null);
  const [manualMethod, setManualMethod] = useState<ManualMethod>(null);
  const [targetValue, setTargetValue] = useState<number>(0);
  
  // Timer specific
  const [hours, setHours] = useState(0);
  const [minutes, setMinutes] = useState(0);

  // Direct editing of targetValue
  const [isEditingTarget, setIsEditingTarget] = useState(false);
  const [editTargetString, setEditTargetString] = useState('');

  const getCardClass = (isSelected: boolean) => {
    const isDark = theme === 'dark';
    if (isSelected) {
      return isDark
        ? `w-full p-[22px] rounded-[24px] border-b-[6px] shadow-[0px_8px_22px_rgba(0,0,0,0.3),inset_0px_1px_1px_rgba(255,255,255,0.1)] flex items-center gap-4 cursor-pointer transition-all duration-[250ms] ease-in-out active:translate-y-[4px] active:border-b-[2px] active:scale-[0.985] relative bg-[#F7D7DD] border-[#D9BDBF]`
        : `w-full p-[22px] rounded-[24px] border-b-[6px] shadow-[0px_8px_22px_rgba(30,27,58,0.08),inset_0px_1px_1px_rgba(255,255,255,0.8)] flex items-center gap-4 cursor-pointer transition-all duration-[250ms] ease-in-out active:translate-y-[4px] active:border-b-[2px] active:scale-[0.985] relative bg-[#261F53] border-[#181335]`;
    } else {
      return isDark
        ? `w-full p-[22px] rounded-[24px] border-b-[6px] shadow-[0px_8px_22px_rgba(0,0,0,0.3),inset_0px_1px_1px_rgba(255,255,255,0.1)] flex items-center gap-4 cursor-pointer transition-all duration-[250ms] ease-in-out active:translate-y-[4px] active:border-b-[2px] active:scale-[0.985] relative bg-card border-[#3D337A] active:border-[#F39C34]`
        : `w-full p-[22px] rounded-[24px] border-b-[6px] shadow-[0px_8px_22px_rgba(30,27,58,0.08),inset_0px_1px_1px_rgba(255,255,255,0.8)] flex items-center gap-4 cursor-pointer transition-all duration-[250ms] ease-in-out active:translate-y-[4px] active:border-b-[2px] active:scale-[0.985] relative bg-card border-[#E4D4C8] active:border-[#F39C34]`;
    }
  };

  const getIconContainerClass = (isSelected: boolean) => {
    const isDark = theme === 'dark';
    if (isSelected) {
      return isDark
        ? `w-11 h-11 rounded-xl flex items-center justify-center transition-colors duration-[250ms] bg-[#261F53]/10 text-[#261F53]`
        : `w-11 h-11 rounded-xl flex items-center justify-center transition-colors duration-[250ms] bg-white/15 text-white`;
    } else {
      return `w-11 h-11 rounded-xl flex items-center justify-center transition-colors duration-[250ms] bg-muted text-muted-foreground`;
    }
  };

  const getTitleClass = (isSelected: boolean) => {
    const isDark = theme === 'dark';
    if (isSelected) {
      return `text-sm font-semibold transition-colors duration-[250ms] ${isDark ? 'text-[#261F53]' : 'text-white'}`;
    } else {
      return `text-sm font-semibold text-foreground transition-colors duration-[250ms]`;
    }
  };

  const getSubtitleClass = (isSelected: boolean) => {
    const isDark = theme === 'dark';
    if (isSelected) {
      return `text-xs transition-colors duration-[250ms] mt-0.5 ${isDark ? 'text-[#261F53]/80' : 'text-white/80'}`;
    } else {
      return `text-xs text-muted-foreground transition-colors duration-[250ms] mt-0.5`;
    }
  };

  // Set default target based on selection
  useEffect(() => {
    let newTarget = 0;
    if (practiceSource === 'inapp') {
      if (practiceLevel === 'regular') newTarget = 1000;
      else if (practiceLevel === 'sometimes') newTarget = 300;
      else newTarget = 108;
      setTargetValue(newTarget);
    } else if (practiceSource === 'manual' && manualMethod) {
      if (manualMethod === 'maala') {
        if (practiceLevel === 'regular') newTarget = 5;
        else if (practiceLevel === 'sometimes') newTarget = 3;
        else newTarget = 1;
      } else if (manualMethod === 'counter') {
        if (practiceLevel === 'regular') newTarget = 1000;
        else if (practiceLevel === 'sometimes') newTarget = 300;
        else newTarget = 108;
      } else if (manualMethod === 'timer') {
        if (practiceLevel === 'regular') newTarget = 45;
        else if (practiceLevel === 'sometimes') newTarget = 20;
        else newTarget = 10;
        setHours(Math.floor(newTarget / 60));
        setMinutes(newTarget % 60);
      }
      setTargetValue(newTarget);
    }
  }, [practiceSource, manualMethod, practiceLevel]);
  
  const getStep = () => {
    if (practiceSource === 'inapp') return 108;
    if (manualMethod === 'maala') return 1;
    if (manualMethod === 'counter') return 108;
    return 1;
  };

  const handleIncrement = () => {
    const step = getStep();
    setTargetValue(prev => prev + step);
  };

  const handleDecrement = () => {
    const step = getStep();
    setTargetValue(prev => Math.max(prev - step, 1));
  };

  const startEditingTarget = () => {
    setIsEditingTarget(true);
    setEditTargetString(targetValue.toString());
  };

  const handleTargetInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value.replace(/[^0-9]/g, '');
    setEditTargetString(val);
  };

  const saveTargetValue = () => {
    const parsed = parseInt(editTargetString, 10);
    
    if (!isNaN(parsed) && parsed > 0) {
      setTargetValue(parsed);
    }
    setIsEditingTarget(false);
  };

  const handleTargetInputKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      saveTargetValue();
    } else if (e.key === 'Escape') {
      setIsEditingTarget(false);
    }
  };
  
  const handleContinue = () => {
    let finalTargetValue = targetValue;
    if (practiceSource === 'manual' && manualMethod === 'timer') {
      finalTargetValue = hours * 60 + minutes;
    }
    
    let goalUnit = 'count';
    if (practiceSource === 'manual') {
      if (manualMethod === 'maala') goalUnit = 'maalas';
      else if (manualMethod === 'timer') goalUnit = 'minutes';
      else if (manualMethod === 'done') goalUnit = 'done';
    }

    localStorage.setItem('bhakti_onboarding_practice', JSON.stringify({
      practiceName: "Naam Jap",
      trackingMode: practiceSource,
      goalType: practiceSource === 'inapp' ? 'inapp' : manualMethod,
      goalValue: finalTargetValue,
      goalUnit: goalUnit
    }));
    
    localStorage.setItem('bhakti_namjap_tracking_mode', practiceSource || '');
    if (practiceSource === 'inapp') {
      localStorage.setItem('bhakti_namjap_target', finalTargetValue.toString());
    }
    localStorage.setItem('bhakti_onboarding_complete', 'true');
    
    onNext();
  };

  const isEnabled = practiceSource === 'inapp' || (practiceSource === 'manual' && manualMethod !== null);

  const getTargetCardClass = () => {
    const isDark = theme === 'dark';
    return isDark
      ? "mx-6 mb-6 p-[22px] rounded-[24px] border-b-[6px] border-[#3D337A] bg-card shadow-[0px_8px_22px_rgba(0,0,0,0.3),inset_0px_1px_1px_rgba(255,255,255,0.1)]"
      : "mx-6 mb-6 p-[22px] rounded-[24px] border-b-[6px] border-[#E4D4C8] bg-card shadow-[0px_8px_22px_rgba(30,27,58,0.08),inset_0px_1px_1px_rgba(255,255,255,0.8)]";
  };

  const renderTargetSetter = () => {
    if (practiceSource === 'manual' && manualMethod === 'done') {
      return (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
          className={`${getTargetCardClass()} flex flex-col items-center gap-2`}
        >
          <CheckCircle size={32} className="text-primary" />
          <p className="text-sm text-muted-foreground text-center">
            {"You'll mark Naam Jap complete each day. Simple and consistent."}
          </p>
        </motion.div>
      );
    }
    
    if (practiceSource === 'manual' && manualMethod === 'timer') {
      return (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
          className={getTargetCardClass()}
        >
          <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-widest mb-4 text-center">
            YOUR DAILY TARGET
          </h3>
          <div className="flex items-center justify-center gap-3">
            <div className="flex flex-col items-center gap-1">
              <button 
                onClick={() => setHours(prev => Math.min(prev + 1, 23))}
                className="p-1 active:scale-95 text-muted-foreground"
              >
                <ChevronUp size={24} />
              </button>
              <div className="w-16 text-center text-4xl font-bold text-primary bg-muted rounded-xl py-3">
                {hours.toString().padStart(2, '0')}
              </div>
              <button 
                onClick={() => setHours(prev => Math.max(prev - 1, 0))}
                className="p-1 active:scale-95 text-muted-foreground"
              >
                <ChevronDown size={24} />
              </button>
            </div>
            <div className="text-3xl font-bold text-muted-foreground">:</div>
            <div className="flex flex-col items-center gap-1">
              <button 
                onClick={() => setMinutes(prev => (prev + 5 >= 60 ? 0 : prev + 5))}
                className="p-1 active:scale-95 text-muted-foreground"
              >
                <ChevronUp size={24} />
              </button>
              <div className="w-16 text-center text-4xl font-bold text-primary bg-muted rounded-xl py-3">
                {minutes.toString().padStart(2, '0')}
              </div>
              <button 
                onClick={() => setMinutes(prev => (prev - 5 < 0 ? 55 : prev - 5))}
                className="p-1 active:scale-95 text-muted-foreground"
              >
                <ChevronDown size={24} />
              </button>
            </div>
          </div>
          <p className="text-center mt-3 text-sm font-medium text-foreground">
            Minutes per day
          </p>
          <p className="text-xs text-muted-foreground text-center mt-1">
            Based on your practice level — adjust freely
          </p>
        </motion.div>
      );
    }

    return (
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
        className={getTargetCardClass()}
      >
        <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-widest mb-4 text-center">
          YOUR DAILY TARGET
        </h3>
        <div className="flex items-center justify-center gap-6">
          <button 
            onClick={handleDecrement}
            className="w-11 h-11 rounded-full bg-muted text-foreground flex items-center justify-center active:scale-95 transition-transform duration-100"
          >
            <Minus size={20} />
          </button>
          
          {isEditingTarget ? (
            <input
              type="text"
              inputMode="numeric"
              pattern="[0-9]*"
              autoFocus
              value={editTargetString}
              onChange={handleTargetInputChange}
              onBlur={saveTargetValue}
              onKeyDown={handleTargetInputKeyDown}
              className="w-24 text-center text-4xl font-bold text-primary bg-transparent border-b-2 border-primary pb-1 outline-none focus:ring-0 focus:border-primary"
            />
          ) : (
            <div 
              onClick={startEditingTarget}
              className="min-w-[80px] text-center text-4xl font-bold text-primary border-b-2 border-primary pb-1 cursor-pointer hover:opacity-80 transition-opacity"
              title="Click to edit directly"
            >
              {targetValue}
            </div>
          )}

          <button 
            onClick={handleIncrement}
            className="w-11 h-11 rounded-full bg-muted text-foreground flex items-center justify-center active:scale-95 transition-transform duration-100"
          >
            <Plus size={20} />
          </button>
        </div>
        <p className="text-center mt-3 text-sm font-medium text-foreground">
          {manualMethod === 'maala' ? 'Malas per day' : 'Naam per day'}
        </p>
        <p className="text-xs text-muted-foreground text-center mt-1">
          Based on your practice level — adjust freely
        </p>
      </motion.div>
    );
  };

  return (
    <div className="h-full flex flex-col bg-background overflow-y-auto">
      <div className="px-6 pt-4 pb-2 flex items-center justify-between shrink-0">
        <span className="text-xs font-semibold text-muted-foreground uppercase tracking-widest">
          STEP 3 OF 3
        </span>
        <div />
      </div>

      <div className={`mx-6 mb-6 h-1.5 w-full max-w-[calc(100%-3rem)] rounded-full overflow-hidden shrink-0 ${
        theme === 'dark' ? 'bg-[#2E2A50]' : 'bg-[#E4D4C8]'
      }`}>
        <div className={`h-full rounded-full transition-all duration-500 ${
          theme === 'dark' ? 'bg-[#F7D7DD]' : 'bg-[#261F53]'
        }`} style={{ width: '100%' }} />
      </div>

      <div className="px-6 pt-2 mb-6 shrink-0">
        <h1 className="text-xl font-semibold text-foreground">
          How will you practice Naam Jap?
        </h1>
        <p className="text-sm text-muted-foreground mt-1">
          Choose how you'd like to track your daily chanting practice
        </p>
      </div>

      <div className="px-6 mb-4 flex flex-col gap-3 shrink-0">
        <div
          onClick={() => {
            setPracticeSource('manual');
            if (manualMethod === null) setManualMethod('maala');
            setIsEditingTarget(false);
          }}
          className={getCardClass(practiceSource === 'manual')}
        >
          <div className={getIconContainerClass(practiceSource === 'manual')}>
            <PenLine size={20} />
          </div>
          <div className="flex flex-col flex-1 pr-2">
            <span className={getTitleClass(practiceSource === 'manual')}>Track Manually</span>
            <span className={getSubtitleClass(practiceSource === 'manual')}>
              Log maala, count, or time after each chanting session
            </span>
          </div>
        </div>

        <div
          onClick={() => {
            setPracticeSource('inapp');
            setIsEditingTarget(false);
          }}
          className={getCardClass(practiceSource === 'inapp')}
        >
          <div className={getIconContainerClass(practiceSource === 'inapp')}>
            <Smartphone size={20} />
          </div>
          <div className="flex flex-col flex-1 pr-2">
            <span className={getTitleClass(practiceSource === 'inapp')}>Use In-App Naam Jap</span>
            <span className={getSubtitleClass(practiceSource === 'inapp')}>
              Chant using the built-in counter — tracked automatically
            </span>
          </div>
          <div className={`absolute top-3 right-3 px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wide transition-colors duration-[250ms] ${
            practiceSource === 'inapp'
              ? theme === 'dark' ? 'bg-[#261F53]/15 text-[#261F53]' : 'bg-white/20 text-white'
              : 'bg-primary/20 text-primary'
          }`}>
            AUTO-TRACKED
          </div>
        </div>
      </div>

      <AnimatePresence mode="wait">
        {practiceSource === 'manual' && (
          <motion.div
            key="manual-methods"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.3 }}
            className="px-6 mb-4 shrink-0"
          >
            <h3 className="text-sm font-semibold text-foreground mb-3">
              How will you count your Naam Jap?
            </h3>
            <div className="flex flex-col gap-3">
              {[
                { id: 'maala', icon: Circle, title: 'By Maala', sub: 'Count rounds of 108 chants' },
                { id: 'counter', icon: Hash, title: 'By Counter', sub: 'Count individual naam chants' },
                { id: 'timer', icon: Timer, title: 'By Timer', sub: 'Track time spent chanting' },
                { id: 'done', icon: CheckCircle, title: 'Just Mark Done', sub: 'Simply mark complete each day' }
              ].map((m) => {
                const isSelected = manualMethod === m.id;
                return (
                  <div
                    key={m.id}
                    onClick={() => {
                      setManualMethod(m.id as ManualMethod);
                      setIsEditingTarget(false);
                    }}
                    className={getCardClass(isSelected)}
                  >
                    <div className={getIconContainerClass(isSelected)}>
                      <m.icon size={20} />
                    </div>
                    <div className="flex flex-col flex-1 pr-2">
                      <span className={getTitleClass(isSelected)}>{m.title}</span>
                      <span className={getSubtitleClass(isSelected)}>{m.sub}</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </motion.div>
        )}

        {practiceSource === 'inapp' && (
          <motion.div
            key="inapp-note"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.3 }}
            className="mx-6 mb-4 p-4 rounded-2xl bg-primary/5 border border-primary/20 flex items-start gap-3 shrink-0"
          >
            <Smartphone size={16} className="text-primary shrink-0 mt-0.5" />
            <div className="flex flex-col">
              <span className="text-sm font-medium text-foreground">
                Your target will be tracked automatically inside the app.
              </span>
              <span className="text-xs text-muted-foreground mt-1">
                No manual logging needed — just open Naam Jap and start chanting.
              </span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence mode="wait">
        {(practiceSource === 'inapp' || (practiceSource === 'manual' && manualMethod !== null)) && (
          <motion.div
            key="target-setter"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="shrink-0"
          >
            {renderTargetSetter()}
          </motion.div>
        )}
      </AnimatePresence>

      <div className="mt-auto mx-6 mb-8 shrink-0 pb-4">
        <button
          onClick={handleContinue}
          disabled={!isEnabled}
          className={`w-full py-4 rounded-2xl font-semibold text-[15px] min-h-[56px] transition-all duration-200 flex items-center justify-center ${
            !isEnabled
              ? 'bg-primary/30 text-white/60 cursor-not-allowed pointer-events-none'
              : 'bg-primary text-white active:scale-[0.98] shadow-lg shadow-primary/20'
          }`}
        >
          Begin My Sadhana →
        </button>
      </div>
    </div>
  );
}
