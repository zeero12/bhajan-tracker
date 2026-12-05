import React, { useState } from 'react';
import { ChevronRight, Sun, Moon } from 'lucide-react';
import { Theme } from '../types';

interface LanguageScreenProps {
  theme: Theme;
  onNext: () => void;
  currentTheme: Theme;
  onThemeToggle: () => void;
}

export function LanguageScreen({
  theme,
  onNext,
  currentTheme,
  onThemeToggle,
}: LanguageScreenProps) {
  const [selectedLang, setSelectedLang] = useState<'en' | 'hi' | null>(null);

  const handleSelectLanguage = (lang: 'en' | 'hi') => {
    setSelectedLang(lang);
    setTimeout(() => {
      localStorage.setItem('bhakti_language', lang);
      onNext();
    }, 250);
  };

  const getCardClass = (lang: 'en' | 'hi') => {
    const isSelected = selectedLang === lang;
    const base =
      'w-full p-[22px] rounded-[24px] border-b-[6px] shadow-card-3d flex items-center gap-4 cursor-pointer transition-all duration-[250ms] ease-in-out active:translate-y-[4px] active:border-b-[2px] active:scale-[0.985]';
    return isSelected
      ? `${base} bg-surface-selected border-border-selected`
      : `${base} bg-card border-border-3d active:border-accent`;
  };

  const getIconBoxClass = (lang: 'en' | 'hi') => {
    const isSelected = selectedLang === lang;
    const base =
      'w-[52px] h-[52px] rounded-[18px] flex items-center justify-center shrink-0 shadow-icon-box transition-colors duration-[250ms]';
    return isSelected
      ? `${base} bg-surface-selected-foreground/10`
      : `${base} bg-icon-tile`;
  };

  const getIconTextClass = (lang: 'en' | 'hi') => {
    const isSelected = selectedLang === lang;
    return `text-lg font-bold transition-colors duration-[250ms] ${
      isSelected ? 'text-surface-selected-foreground' : 'text-foreground'
    }`;
  };

  const getTitleClass = (lang: 'en' | 'hi') => {
    const isSelected = selectedLang === lang;
    return `text-base font-semibold transition-colors duration-[250ms] ${
      isSelected ? 'text-surface-selected-foreground' : 'text-foreground'
    }`;
  };

  const getSubtitleClass = (lang: 'en' | 'hi') => {
    const isSelected = selectedLang === lang;
    return `text-sm mt-0.5 transition-colors duration-[250ms] ${
      isSelected ? 'text-surface-selected-foreground/80' : 'text-muted-foreground'
    }`;
  };

  const getChevronClass = (lang: 'en' | 'hi') => {
    const isSelected = selectedLang === lang;
    return `ml-auto transition-colors duration-[250ms] ${
      isSelected ? 'text-surface-selected-subtle' : 'text-chevron-muted'
    }`;
  };

  return (
    <div className="h-full flex flex-col items-center justify-center bg-background p-8 gap-10 relative">
      <div className="absolute top-4 right-4 flex items-center bg-card border border-border rounded-full p-1 gap-1 z-10">
        <button
          onClick={onThemeToggle}
          className={`w-8 h-8 rounded-full flex items-center justify-center transition-all duration-200 ${
            currentTheme === 'light' ? 'bg-background shadow-sm' : 'bg-transparent'
          }`}
        >
          <Sun
            size={14}
            className={currentTheme === 'light' ? 'text-primary' : 'text-muted-foreground'}
          />
        </button>

        <button
          onClick={onThemeToggle}
          className={`w-8 h-8 rounded-full flex items-center justify-center transition-all duration-200 ${
            currentTheme === 'dark' ? 'bg-background shadow-sm' : 'bg-transparent'
          }`}
        >
          <Moon
            size={14}
            className={currentTheme === 'dark' ? 'text-primary' : 'text-muted-foreground'}
          />
        </button>
      </div>

      <div className="flex flex-col items-center w-full max-w-[320px]">
        <div className="w-[158px] h-[158px] flex items-center justify-center">
          <img 
            src={theme === 'light' ? "/logos/language-bubble-light.png" : "/logos/language-bubble-dark.png"} 
            alt="Language" 
            className="w-full h-full object-contain" 
          />
        </div>

        <h2 className="text-2xl font-semibold text-foreground text-center mt-5">
          Choose Your Language
        </h2>
        <p className="text-sm text-muted-foreground text-center mt-1">
          You can change this anytime in Settings
        </p>

        <div className="flex flex-col gap-[20px] w-full mt-8">
          <div
            onClick={() => handleSelectLanguage('en')}
            className={getCardClass('en')}
          >
            <div className={getIconBoxClass('en')}>
              <span className={getIconTextClass('en')}>EN</span>
            </div>
            <div className="flex flex-col">
              <span className={getTitleClass('en')}>English</span>
              <span className={getSubtitleClass('en')}>Continue in English</span>
            </div>
            <ChevronRight size={20} className={getChevronClass('en')} />
          </div>

          <div
            onClick={() => handleSelectLanguage('hi')}
            className={getCardClass('hi')}
          >
            <div className={getIconBoxClass('hi')}>
              <span className={getIconTextClass('hi')}>हि</span>
            </div>
            <div className="flex flex-col">
              <span className={getTitleClass('hi')}>हिंदी</span>
              <span className={getSubtitleClass('hi')}>हिंदी में जारी रखें</span>
            </div>
            <ChevronRight size={20} className={getChevronClass('hi')} />
          </div>
        </div>
      </div>

      <div className="absolute bottom-8 left-0 right-0 text-center">
        <span className="text-xs text-muted-foreground/50 font-medium tracking-wide">
          Bhajan Tracker
        </span>
      </div>
    </div>
  );
}
