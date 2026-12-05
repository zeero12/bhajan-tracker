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
    const base =
      'w-full p-[22px] rounded-[24px] border-b-[6px] shadow-card-3d flex items-center gap-4 cursor-pointer transition-all duration-[250ms] ease-in-out active:translate-y-[4px] active:border-b-[2px] active:scale-[0.985]';
    return isSelected
      ? `${base} bg-surface-selected border-border-selected`
      : `${base} bg-card border-border-3d active:border-accent`;
  };

  const getTitleClass = (isSelected: boolean) =>
    `text-sm font-semibold transition-colors duration-[250ms] ${
      isSelected ? 'text-surface-selected-foreground' : 'text-foreground'
    }`;

  const getSubtitleClass = (isSelected: boolean) =>
    `text-xs transition-colors duration-[250ms] mt-0.5 ${
      isSelected ? 'text-surface-selected-foreground/80' : 'text-muted-foreground'
    }`;

  const getAvatarClass = (isSelected: boolean) =>
    `w-11 h-11 rounded-full flex items-center justify-center shrink-0 overflow-hidden transition-colors duration-[250ms] ${
      isSelected
        ? 'bg-surface-selected-chip text-surface-selected-foreground'
        : 'bg-muted text-muted-foreground'
    }`;

  const getIconColorClass = (isSelected: boolean) =>
    isSelected ? 'text-surface-selected-foreground' : 'text-muted-foreground';

  return (
    <div className="h-full flex flex-col bg-background">
      <div className="px-6 pt-4 pb-2 flex items-center justify-between">
        <span className="text-xs font-semibold text-muted-foreground uppercase tracking-widest">
          STEP 1 OF 3
        </span>
        <div />
      </div>

      <div className="mx-6 mb-6 h-1.5 w-full max-w-[calc(100%-3rem)] rounded-full overflow-hidden bg-progress-track">
        <div className="h-full rounded-full transition-all duration-500 bg-surface-selected" style={{ width: '33.33%' }} />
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
                className={`transition-colors duration-[250ms] ${isSelected ? 'text-surface-selected-foreground' : 'invisible'}`}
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
            className={`transition-colors duration-[250ms] ${selectedGuru === 'other' ? 'text-surface-selected-foreground' : 'invisible'}`}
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
                      ? 'border-destructive/80 focus:border-destructive'
                      : 'border-border-3d focus:border-surface-selected'
                  }`}
                />
                {customGuruName.trim() === '' && customGuruTouched && (
                  <p className="text-xs text-destructive mt-1.5 ml-3 font-medium">
                    * Please enter the Guru's name to continue
                  </p>
                )}
              </div>

              <input
                type="text"
                placeholder="Sampradaya (Optional)"
                value={customSampradaya}
                onChange={(e) => setCustomSampradaya(e.target.value)}
                className="w-full px-5 py-4 rounded-[20px] bg-card border-2 text-sm text-foreground placeholder:text-muted-foreground outline-none transition-all duration-200 border-border-3d focus:border-surface-selected"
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
            className={`transition-colors duration-[250ms] ${selectedGuru === 'not-initiated' ? 'text-surface-selected-foreground' : 'invisible'}`}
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
