import React, { useState, useMemo } from 'react';
import { Search, CheckCircle, Sparkles, HelpCircle } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { Theme } from '../types';

interface Onboarding1Props {
  theme: Theme;
  onNext: () => void;
  language: 'en' | 'hi';
}

const GURUS = [
  { id: 'premanand', name: 'Premanand Ji Maharaj', location: 'Radha Keli Kunj, Vrindavan', image: '/gurus/premanand-ji-maharaj.webp' },
  { id: 'vinod-bihari', name: 'Vinod Bihari Das Ji Maharaj', location: 'Priya Kunj Ashram, Barsana', image: '/gurus/vinod-bihari-das-ji-maharaj.jpg' },
  { id: 'rajendra-das', name: 'Rajendra Das Ji Maharaj', location: 'Malook Peeth, Vrindavan', image: '/gurus/rajendra-das-ji-maharaj.jpg' },
  { id: 'pran-krishna', name: 'Pran Krishna Das Ji Maharaj', location: 'Radha Kund, Goverdhan', image: '/gurus/pran-krishna-das-ji-maharaj.webp' },
  { id: 'sharananand', name: 'Sharananand Ji Maharaj', location: 'Raman Reti, Gokul', image: '/gurus/sharnanand-ji-maharaj.webp' },
  { id: 'radha-bihari', name: 'Radha Bihari Das Ji Maharaj', location: 'Tatiya Sthan, Vrindavan', image: '/gurus/radha-bihari-das-ji-maharaj.jpg' },
];

export function Onboarding1({ theme, onNext, language }: Onboarding1Props) {
  const [selectedGuru, setSelectedGuru] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [customGuruName, setCustomGuruName] = useState('');
  const [customSampradaya, setCustomSampradaya] = useState('');
  const [customGuruTouched, setCustomGuruTouched] = useState(false);

  const filteredGurus = useMemo(() => {
    if (!searchQuery.trim()) return GURUS;
    const lowerQuery = searchQuery.toLowerCase();
    return GURUS.filter((g) => g.name.toLowerCase().includes(lowerQuery));
  }, [searchQuery]);

  const handleContinue = () => {
    if (selectedGuru) {
      localStorage.setItem('bhakti_selected_guru', selectedGuru);
      if (selectedGuru === 'other') {
        localStorage.setItem('bhakti_custom_guru_name', customGuruName.trim());
        localStorage.setItem('bhakti_custom_sampradaya', customSampradaya.trim());
      }
      onNext();
    }
  };

  const getCardClass = (isSelected: boolean) => {
    const isDark = theme === 'dark';
    if (isSelected) {
      return isDark
        ? `w-full p-[22px] rounded-[24px] border-b-[6px] shadow-[0px_8px_22px_rgba(0,0,0,0.3),inset_0px_1px_1px_rgba(255,255,255,0.1)] flex items-center gap-4 cursor-pointer transition-all duration-[250ms] ease-in-out active:translate-y-[4px] active:border-b-[2px] active:scale-[0.985] bg-[#F7D7DD] border-[#D9BDBF]`
        : `w-full p-[22px] rounded-[24px] border-b-[6px] shadow-[0px_8px_22px_rgba(30,27,58,0.08),inset_0px_1px_1px_rgba(255,255,255,0.8)] flex items-center gap-4 cursor-pointer transition-all duration-[250ms] ease-in-out active:translate-y-[4px] active:border-b-[2px] active:scale-[0.985] bg-[#261F53] border-[#181335]`;
    } else {
      return isDark
        ? `w-full p-[22px] rounded-[24px] border-b-[6px] shadow-[0px_8px_22px_rgba(0,0,0,0.3),inset_0px_1px_1px_rgba(255,255,255,0.1)] flex items-center gap-4 cursor-pointer transition-all duration-[250ms] ease-in-out active:translate-y-[4px] active:border-b-[2px] active:scale-[0.985] bg-card border-[#3D337A] active:border-[#F39C34]`
        : `w-full p-[22px] rounded-[24px] border-b-[6px] shadow-[0px_8px_22px_rgba(30,27,58,0.08),inset_0px_1px_1px_rgba(255,255,255,0.8)] flex items-center gap-4 cursor-pointer transition-all duration-[250ms] ease-in-out active:translate-y-[4px] active:border-b-[2px] active:scale-[0.985] bg-card border-[#E4D4C8] active:border-[#F39C34]`;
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

  const getAvatarClass = (isSelected: boolean) => {
    const isDark = theme === 'dark';
    if (isSelected) {
      return isDark
        ? `w-11 h-11 rounded-full flex items-center justify-center shrink-0 overflow-hidden transition-colors duration-[250ms] bg-[#261F53]/10 text-[#261F53]`
        : `w-11 h-11 rounded-full flex items-center justify-center shrink-0 overflow-hidden transition-colors duration-[250ms] bg-white/15 text-white`;
    } else {
      return `w-11 h-11 rounded-full flex items-center justify-center shrink-0 overflow-hidden transition-colors duration-[250ms] bg-muted text-muted-foreground`;
    }
  };

  const getIconColorClass = (isSelected: boolean) => {
    const isDark = theme === 'dark';
    if (isSelected) {
      return isDark ? 'text-[#261F53]' : 'text-white';
    } else {
      return 'text-muted-foreground';
    }
  };

  return (
    <div className="h-full flex flex-col bg-background">
      <div className="px-6 pt-4 pb-2 flex items-center justify-between">
        <span className="text-xs font-semibold text-muted-foreground uppercase tracking-widest">
          STEP 1 OF 3
        </span>
        <div />
      </div>

      <div className={`mx-6 mb-6 h-1.5 w-full max-w-[calc(100%-3rem)] rounded-full overflow-hidden ${
        theme === 'dark' ? 'bg-[#2E2A50]' : 'bg-[#E4D4C8]'
      }`}>
        <div className={`h-full rounded-full transition-all duration-500 ${
          theme === 'dark' ? 'bg-[#F7D7DD]' : 'bg-[#261F53]'
        }`} style={{ width: '33.33%' }} />
      </div>

      <div className="px-6 mb-6">
        <h1 className="text-2xl font-semibold text-foreground font-serif leading-tight">
          Welcome to Bhajan Tracker
        </h1>
        <p className="text-sm text-muted-foreground mt-2 leading-relaxed">
          {"Let's personalize your daily sadhana and chanting journey"}
        </p>
      </div>

      <h2 className="px-6 mb-3 text-base font-semibold text-foreground">
        Are you initiated by a Guru?
      </h2>

      <div className="mx-6 mb-4 flex items-center gap-2 bg-card border border-border rounded-xl px-4 py-3">
        <Search size={16} className="text-muted-foreground shrink-0" />
        <input
          type="text"
          placeholder="Search Gurudev..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="flex-1 bg-transparent outline-none text-sm text-foreground placeholder:text-muted-foreground"
        />
      </div>

      <div className="flex-1 overflow-y-auto px-6 flex flex-col gap-3 pb-4">
        {filteredGurus.map((guru) => {
          const isSelected = selectedGuru === guru.id;
          return (
            <div
              key={guru.id}
              onClick={() => setSelectedGuru(guru.id)}
              className={getCardClass(isSelected)}
            >
              <div className={getAvatarClass(isSelected)}>
                {guru.image ? (
                  <img src={guru.image} alt={guru.name} className="w-full h-full object-cover" />
                ) : (
                  <span className="text-sm font-bold">
                    {guru.name.charAt(0)}
                  </span>
                )}
              </div>
              <div className="flex-1 min-w-0">
                <p className={getTitleClass(isSelected)}>{guru.name}</p>
                <p className={getSubtitleClass(isSelected)}>{guru.location}</p>
              </div>
              <CheckCircle
                size={16}
                className={`transition-colors duration-[250ms] ${isSelected ? (theme === 'dark' ? 'text-[#261F53]' : 'text-white') : 'invisible'}`}
              />
            </div>
          );
        })}

        <div
          onClick={() => setSelectedGuru('other')}
          className={getCardClass(selectedGuru === 'other')}
        >
          <div className={getAvatarClass(selectedGuru === 'other')}>
            <Sparkles size={20} className={getIconColorClass(selectedGuru === 'other')} />
          </div>
          <div className="flex-1 min-w-0">
            <p className={getTitleClass(selectedGuru === 'other')}>Other Gurudev</p>
            <p className={getSubtitleClass(selectedGuru === 'other')}>{"Custom spiritual master"}</p>
          </div>
          <CheckCircle
            size={16}
            className={`transition-colors duration-[250ms] ${selectedGuru === 'other' ? (theme === 'dark' ? 'text-[#261F53]' : 'text-white') : 'invisible'}`}
          />
        </div>

        <AnimatePresence initial={false}>
          {selectedGuru === 'other' && (
            <motion.div
              initial={{ opacity: 0, height: 0, marginTop: 0 }}
              animate={{ opacity: 1, height: 'auto', marginTop: 4, marginBottom: 8 }}
              exit={{ opacity: 0, height: 0, marginTop: 0, marginBottom: 0 }}
              transition={{ duration: 0.2, ease: 'easeInOut' }}
              className="flex flex-col gap-3 overflow-hidden px-1 shrink-0"
            >
              <div>
                <input
                  type="text"
                  placeholder="Enter your Guru's name"
                  value={customGuruName}
                  onChange={(e) => {
                    setCustomGuruName(e.target.value);
                    setCustomGuruTouched(true);
                  }}
                  onBlur={() => setCustomGuruTouched(true)}
                  className={`w-full px-5 py-4 rounded-[20px] bg-card border-2 text-sm text-foreground placeholder:text-muted-foreground outline-none transition-all duration-200 ${
                    customGuruName.trim() === '' && customGuruTouched
                      ? 'border-red-500/80 focus:border-red-500'
                      : theme === 'dark'
                        ? 'border-[#3D337A] focus:border-[#F7D7DD]'
                        : 'border-[#E4D4C8] focus:border-[#261F53]'
                  }`}
                />
                {customGuruName.trim() === '' && customGuruTouched && (
                  <p className="text-xs text-red-500 mt-1.5 ml-3 font-medium">
                    * Please enter the Guru's name to continue
                  </p>
                )}
              </div>

              <input
                type="text"
                placeholder="Sampradaya (Optional)"
                value={customSampradaya}
                onChange={(e) => setCustomSampradaya(e.target.value)}
                className={`w-full px-5 py-4 rounded-[20px] bg-card border-2 text-sm text-foreground placeholder:text-muted-foreground outline-none transition-all duration-200 ${
                  theme === 'dark'
                    ? 'border-[#3D337A] focus:border-[#F7D7DD]'
                    : 'border-[#E4D4C8] focus:border-[#261F53]'
                }`}
              />
            </motion.div>
          )}
        </AnimatePresence>

        <div
          onClick={() => setSelectedGuru('not-initiated')}
          className={getCardClass(selectedGuru === 'not-initiated')}
        >
          <div className={getAvatarClass(selectedGuru === 'not-initiated')}>
            <HelpCircle size={20} className={getIconColorClass(selectedGuru === 'not-initiated')} />
          </div>
          <div className="flex-1 min-w-0">
            <p className={getTitleClass(selectedGuru === 'not-initiated')}>Not yet initiated</p>
            <p className={getSubtitleClass(selectedGuru === 'not-initiated')}>{"I'm exploring my path"}</p>
          </div>
          <CheckCircle
            size={16}
            className={`transition-colors duration-[250ms] ${selectedGuru === 'not-initiated' ? (theme === 'dark' ? 'text-[#261F53]' : 'text-white') : 'invisible'}`}
          />
        </div>
      </div>

      <div className="mx-6 mb-8 shrink-0 mt-auto">
        <button
          onClick={handleContinue}
          disabled={!selectedGuru || (selectedGuru === 'other' && !customGuruName.trim())}
          className={`w-full py-4 rounded-2xl font-semibold text-[15px] min-h-[56px] transition-all duration-200 uppercase tracking-wide flex items-center justify-center ${
            (!selectedGuru || (selectedGuru === 'other' && !customGuruName.trim()))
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
