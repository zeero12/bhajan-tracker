import React, { useState } from 'react';
import { CheckCircle } from 'lucide-react';
import { Theme } from '../types';

interface Onboarding2Props {
  theme: Theme;
  onNext: (level: string) => void;
  language: 'en' | 'hi';
}

export function Onboarding2({ theme, onNext, language }: Onboarding2Props) {
  const [naamJapFrequency, setNaamJapFrequency] = useState<string | null>(null);
  const [shastraFrequency, setShastraFrequency] = useState<string | null>(null);

  const handleContinue = () => {
    if (naamJapFrequency && shastraFrequency) {
      localStorage.setItem('bhakti_naam_jap_level', naamJapFrequency);
      localStorage.setItem('bhakti_shastra_level', shastraFrequency);
      onNext(naamJapFrequency);
    }
  };

  const isEnabled = naamJapFrequency && shastraFrequency;

  const getCardClass = (isSelected: boolean) => {
    const isDark = theme === 'dark';
    if (isSelected) {
      return isDark
        ? `w-full p-[22px] rounded-[24px] border-b-[6px] shadow-[0px_8px_22px_rgba(0,0,0,0.3),inset_0px_1px_1px_rgba(255,255,255,0.1)] flex items-center justify-between cursor-pointer transition-all duration-[250ms] ease-in-out active:translate-y-[4px] active:border-b-[2px] active:scale-[0.985] bg-[#F7D7DD] border-[#D9BDBF]`
        : `w-full p-[22px] rounded-[24px] border-b-[6px] shadow-[0px_8px_22px_rgba(30,27,58,0.08),inset_0px_1px_1px_rgba(255,255,255,0.8)] flex items-center justify-between cursor-pointer transition-all duration-[250ms] ease-in-out active:translate-y-[4px] active:border-b-[2px] active:scale-[0.985] bg-[#261F53] border-[#181335]`;
    } else {
      return isDark
        ? `w-full p-[22px] rounded-[24px] border-b-[6px] shadow-[0px_8px_22px_rgba(0,0,0,0.3),inset_0px_1px_1px_rgba(255,255,255,0.1)] flex items-center justify-between cursor-pointer transition-all duration-[250ms] ease-in-out active:translate-y-[4px] active:border-b-[2px] active:scale-[0.985] bg-card border-[#3D337A] active:border-[#F39C34]`
        : `w-full p-[22px] rounded-[24px] border-b-[6px] shadow-[0px_8px_22px_rgba(30,27,58,0.08),inset_0px_1px_1px_rgba(255,255,255,0.8)] flex items-center justify-between cursor-pointer transition-all duration-[250ms] ease-in-out active:translate-y-[4px] active:border-b-[2px] active:scale-[0.985] bg-card border-[#E4D4C8] active:border-[#F39C34]`;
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

  return (
    <div className="h-full flex flex-col bg-background">
      <div className="px-6 pt-4 pb-2 flex items-center justify-between">
        <span className="text-xs font-semibold text-muted-foreground uppercase tracking-widest">
          STEP 2 OF 3
        </span>
        <div />
      </div>

      <div className={`mx-6 mb-6 h-1.5 w-full max-w-[calc(100%-3rem)] rounded-full overflow-hidden ${
        theme === 'dark' ? 'bg-[#2E2A50]' : 'bg-[#E4D4C8]'
      }`}>
        <div className={`h-full rounded-full transition-all duration-500 ${
          theme === 'dark' ? 'bg-[#F7D7DD]' : 'bg-[#261F53]'
        }`} style={{ width: '66.66%' }} />
      </div>

      <div className="px-6 mb-8">
        <h1 className="text-2xl font-semibold text-foreground font-serif leading-tight">
          Your Current Practice
        </h1>
      </div>

      <div className="flex-1 overflow-y-auto pb-4">
        <h2 className="px-6 mb-3 text-base font-semibold text-foreground">
          Do you currently do Naam Jap?
        </h2>
        <div className="px-6 mb-8 flex flex-col gap-3">
          {[
            { label: 'Yes, regularly', value: 'regular' },
            { label: 'Sometimes', value: 'sometimes' },
            { label: 'I want to start', value: 'new' },
          ].map((opt) => {
            const isSelected = naamJapFrequency === opt.value;
            return (
              <div
                key={opt.value}
                onClick={() => setNaamJapFrequency(opt.value)}
                className={getCardClass(isSelected)}
              >
                <span className={getTitleClass(isSelected)}>{opt.label}</span>
                <CheckCircle
                  size={18}
                  className={`transition-colors duration-[250ms] ${
                    isSelected
                      ? theme === 'dark' ? 'text-[#261F53]' : 'text-white'
                      : 'invisible'
                  }`}
                />
              </div>
            );
          })}
        </div>

        <h2 className="px-6 mb-3 text-base font-semibold text-foreground">
          Do you read any Shastra?
        </h2>
        <div className="px-6 mb-8 flex flex-col gap-3">
          {[
            { label: 'Yes, daily', value: 'daily' },
            { label: 'Occasionally', value: 'occasionally' },
            { label: 'I want to start', value: 'new' },
          ].map((opt) => {
            const isSelected = shastraFrequency === opt.value;
            return (
              <div
                key={opt.value}
                onClick={() => setShastraFrequency(opt.value)}
                className={getCardClass(isSelected)}
              >
                <span className={getTitleClass(isSelected)}>{opt.label}</span>
                <CheckCircle
                  size={18}
                  className={`transition-colors duration-[250ms] ${
                    isSelected
                      ? theme === 'dark' ? 'text-[#261F53]' : 'text-white'
                      : 'invisible'
                  }`}
                />
              </div>
            );
          })}
        </div>
      </div>
      
      <div className="mt-auto mx-6 mb-8 shrink-0">
        <button
          onClick={handleContinue}
          disabled={!isEnabled}
          className={`w-full py-4 rounded-2xl font-semibold text-[15px] min-h-[56px] transition-all duration-200 uppercase tracking-wide flex items-center justify-center ${
            !isEnabled
              ? 'bg-muted text-muted-foreground cursor-not-allowed pointer-events-none'
              : 'bg-foreground text-background active:scale-[0.98] cursor-pointer'
          }`}
        >
          CONTINUE
        </button>
      </div>
    </div>
  );
}
