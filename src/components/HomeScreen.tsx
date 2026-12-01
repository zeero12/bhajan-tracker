import React, { useState, useEffect, useMemo, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Home, Book, CircleDot, Shield, Plus, Check, Clock, Flame, Calendar,
  BarChart2, MoreVertical, Archive, Trash2, Edit3, ChevronLeft, ChevronRight,
  Heart, Leaf, Sun, Moon, Sparkles, Droplets, Hand, Sliders, CheckCircle2
} from 'lucide-react';
import { Theme, ViewMode, CategoryState } from '../types';
import { YearlyGrid } from './YearGrid';

// Placeholder components
function NaamJapScreenPlaceholder({ theme, onSettingsClick }: any) {
  return (
    <div className="h-full bg-background flex items-center justify-center">
      <p className="text-muted-foreground text-sm">Naam Jap Screen</p>
      <button onClick={onSettingsClick} className="absolute top-4 right-4 text-primary text-sm font-semibold">Settings</button>
    </div>
  );
}

function SettingsScreenPlaceholder({ theme, onClose }: any) {
  return (
    <div className="absolute inset-0 bg-background z-50 flex flex-col items-center justify-center gap-4">
      <p className="text-muted-foreground text-sm">Settings</p>
      <button onClick={onClose} className="text-primary text-sm font-semibold">Close</button>
    </div>
  );
}

function AddPracticeFlowPlaceholder({ theme, onClose, onSave }: any) {
  return (
    <div className="absolute inset-0 bg-background z-50 flex flex-col items-center justify-center gap-4">
      <p className="text-muted-foreground text-sm">Add Practice</p>
      <button onClick={onClose} className="text-primary text-sm font-semibold">Close</button>
    </div>
  );
}

function CategoryStatisticsPlaceholder({ theme, category, onClose }: any) {
  return (
    <div className="absolute inset-0 bg-background z-50 flex flex-col items-center justify-center gap-4">
      <p className="text-muted-foreground text-sm">{category?.title} Stats</p>
      <button onClick={onClose} className="text-primary text-sm font-semibold">Close</button>
    </div>
  );
}

const RosaryIcon = ({ size = 24, className = "" }) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width={size} height={size}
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

const iconMap: Record<string, React.ComponentType<any>> = {
  CircleDot, Book, Shield, Clock, Heart, Leaf, Sun, Moon, Sparkles, Droplets, Hand
};

const generateFullHistoricalLogs = (catId: string, probability: number) => {
  const logs: Record<string, boolean> = {};
  const start = new Date(2026, 1, 1);
  const end = new Date();
  const current = new Date(start);
  while (current <= end) {
    const dateStr = current.toISOString().split('T')[0];
    const charSum = catId.split('').reduce((sum, char) => sum + char.charCodeAt(0), 0);
    const daySeed = (current.getDate() * 17 + current.getMonth() * 31 + charSum) % 100;
    if (daySeed < probability * 100) {
      logs[dateStr] = true;
    }
    current.setDate(current.getDate() + 1);
  }
  return logs;
};

const initialCategories: any[] = [
  {
    id: 'naam_jap',
    title: 'Naam Jap',
    type: 'Chanting',
    subtitle: 'Consistency deepens remembrance.',
    iconName: 'CircleDot',
    progress: '54 / 108 daily',
    streakCount: 24,
    percent: 78,
    color: 'var(--color-primary)',
    archived: false,
    weeklyProgress: [true, true, true, true, false, true, false],
    logs: generateFullHistoricalLogs('naam_jap', 0.78)
  },
  {
    id: 'vaani_path',
    title: 'Vaani Path',
    type: 'Scripture',
    subtitle: 'Nourish the mind with wisdom.',
    iconName: 'Book',
    progress: '1 / 2 chapters',
    streakCount: 42,
    percent: 92,
    color: 'var(--color-secondary)',
    archived: false,
    weeklyProgress: [true, true, true, true, true, true, true],
    logs: generateFullHistoricalLogs('vaani_path', 0.92)
  },
  {
    id: 'brahmacharya',
    title: 'Brahmacharya',
    type: 'Discipline',
    subtitle: 'Preserve your vital energy.',
    iconName: 'Shield',
    progress: 'Maintained today',
    streakCount: 15,
    percent: 42,
    color: '#E11D48',
    archived: false,
    weeklyProgress: [false, true, false, true, false, true, true],
    logs: generateFullHistoricalLogs('brahmacharya', 0.42)
  },
  {
    id: 'brahma_muhurata',
    title: 'Wake Up',
    type: 'Routine',
    subtitle: 'Sacred hours of creators.',
    iconName: 'Clock',
    progress: '4:00 AM',
    streakCount: 38,
    percent: 85,
    color: '#3B82F6',
    archived: false,
    weeklyProgress: [true, true, true, false, true, true, true],
    logs: generateFullHistoricalLogs('brahma_muhurata', 0.85)
  }
];

export function HomeScreen({ theme }: { theme: Theme }) {
  const isDark = theme === 'dark';
  const [activeMainTab, setActiveMainTab] = useState<'home' | 'naam_jap'>('home');
  const [viewMode, setViewMode] = useState<ViewMode>('today');
  const [categories, setCategories] = useState<any[]>(initialCategories);
  const [selectedCategory, setSelectedCategory] = useState<any | null>(null);
  const [activeTab, setActiveTab] = useState<'calendar' | 'stats' | 'edit'>('calendar');
  const [showOptionsId, setShowOptionsId] = useState<string | null>(null);
  const [addPracticeStep, setAddPracticeStep] = useState<'closed'|'select'|'form'>('closed');
  const [draggingId, setDraggingId] = useState<string | null>(null);
  const [showSettings, setShowSettings] = useState(false);
  const [showSoftGate, setShowSoftGate] = useState(false);
  const [showNaamJapTooltip, setShowNaamJapTooltip] = useState(false);
  const [isTooltipPulsing, setIsTooltipPulsing] = useState(false);
  const [currentNamJapCount, setCurrentNamJapCount] = useState(0);
  const [selectedDayStr, setSelectedDayStr] = useState<string>(new Date().toISOString().split('T')[0]);
  const [currentCalendarDate, setCurrentCalendarDate] = useState<Date>(new Date());
  const dateScrollRef = useRef<HTMLDivElement>(null);

  const [formName, setFormName] = useState('');
  const [formType, setFormType] = useState('');
  const [formSubtitle, setFormSubtitle] = useState('');
  const [formIcon, setFormIcon] = useState('CircleDot');
  const [formColor, setFormColor] = useState('var(--color-primary)');
  const [formProgress, setFormProgress] = useState('');

  const pointerTimerRef = useRef<any>(null);
  const pointerStartPosRef = useRef<{x: number, y: number} | null>(null);

  useEffect(() => {
    const savedCategories = localStorage.getItem('bhajan_all_categories');
    if (savedCategories) {
      try {
        setCategories(JSON.parse(savedCategories));
      } catch(e) {}
    }
    const savedOrder = localStorage.getItem('bhajan_category_order');
    if (savedOrder && savedCategories) {
      try {
        const orderArr = JSON.parse(savedOrder);
        setCategories(prev => {
          const sorted = [...prev].sort((a, b) => {
            const indexA = orderArr.indexOf(a.id);
            const indexB = orderArr.indexOf(b.id);
            if (indexA === -1) return 1;
            if (indexB === -1) return -1;
            return indexA - indexB;
          });
          return sorted;
        });
      } catch(e) {}
    }
    
    const savedMantra = localStorage.getItem('bhakti_namjap_mantras');
    if (savedMantra) {
      setCurrentNamJapCount(parseInt(savedMantra, 10) || 0);
    }
    
    const onboardingPractice = localStorage.getItem('bhakti_onboarding_practice');
    const tooltipShown = localStorage.getItem('bhakti_naamjap_tooltip_shown');
    if (onboardingPractice === 'inapp' && !tooltipShown) {
      setShowNaamJapTooltip(true);
      setIsTooltipPulsing(true);
    }
    
    const isGuest = localStorage.getItem('bhakti_is_guest') === 'true';
    const guestPromptShown = localStorage.getItem('bhakti_guest_prompt_shown') === 'true';
    const interval = setInterval(() => {
       const malas = parseInt(localStorage.getItem('bhakti_namjap_mantras') || '0', 10);
       if (isGuest && !guestPromptShown && malas >= 1) {
         setShowSoftGate(true);
         localStorage.setItem('bhakti_guest_prompt_shown', 'true');
       }
    }, 2000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    localStorage.setItem('bhajan_all_categories', JSON.stringify(categories));
    localStorage.setItem('bhajan_category_order', JSON.stringify(categories.map(c => c.id)));
  }, [categories]);

  const generateDays = () => {
    const days = [];
    for (let i = -30; i <= 30; i++) {
      const d = new Date();
      d.setDate(d.getDate() + i);
      days.push({
        dateObj: d,
        label: d.toLocaleDateString('en-US', { weekday: 'short' }),
        date: d.getDate(),
        dateStr: d.toISOString().split('T')[0],
        isToday: i === 0
      });
    }
    return days;
  };

  const getIconContainerClass = (catId: string, sizeClass: string) => {
    if (isDark) {
      return `${sizeClass} rounded-2xl bg-background border border-border flex items-center justify-center`;
    }
    let bgClass = 'bg-secondary/20';
    if (catId === 'naam_jap') bgClass = 'bg-[#F7B6C2]/40';
    else if (catId === 'vaani_path') bgClass = 'bg-[#FDE68A]/40';
    else if (catId === 'brahmacharya') bgClass = 'bg-[#FECDD3]/40';
    else if (catId === 'brahma_muhurata') bgClass = 'bg-[#BFDBFE]/40';
    return `${sizeClass} rounded-full ${bgClass} flex items-center justify-center`;
  };

  useEffect(() => {
    if (viewMode === 'today' && dateScrollRef.current) {
      // Use requestAnimationFrame to ensure rendering is complete before scrolling
      requestAnimationFrame(() => {
        if (dateScrollRef.current) {
          const activeEl = dateScrollRef.current.querySelector('[data-selected="true"]') as HTMLElement;
          if (activeEl) {
            activeEl.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' });
          }
        }
      });
    }
  }, [selectedDayStr, viewMode]);

  const toggleLogDay = (catId: string, dateStr: string) => {
    setCategories(prev => prev.map(cat => {
      if (cat.id === catId) {
        const newLogs = { ...cat.logs, [dateStr]: !cat.logs[dateStr] };
        return { ...cat, logs: newLogs };
      }
      return cat;
    }));
  };

  const handleOpenDetail = (cat: any, tab: 'calendar'|'stats'|'edit', date?: string) => {
    setSelectedCategory(cat);
    setActiveTab(tab);
    setFormName(cat.title);
    setFormType(cat.type);
    setFormSubtitle(cat.subtitle);
    setFormIcon(cat.iconName);
    setFormColor(cat.color);
    setFormProgress(cat.progress);
    if (date) {
      setCurrentCalendarDate(new Date(date));
    } else {
      setCurrentCalendarDate(new Date());
    }
  };

  const handleSaveEdit = () => {
    if (!selectedCategory) return;
    setCategories(prev => prev.map(c => c.id === selectedCategory.id ? {
      ...c,
      title: formName,
      type: formType,
      subtitle: formSubtitle,
      iconName: formIcon,
      color: formColor,
      progress: formProgress
    } : c));
    setSelectedCategory(null);
  };

  const handleDelete = (id: string) => {
    setCategories(prev => prev.filter(c => c.id !== id));
    setSelectedCategory(null);
  };

  const handleArchive = (id: string) => {
    setCategories(prev => prev.map(c => c.id === id ? { ...c, archived: !c.archived } : c));
  };

  const handlePointerDown = (e: React.PointerEvent, id: string) => {
    pointerStartPosRef.current = { x: e.clientX, y: e.clientY };
    pointerTimerRef.current = setTimeout(() => {
      if (navigator.vibrate) navigator.vibrate(40);
      setDraggingId(id);
    }, 350);
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    if (pointerStartPosRef.current && !draggingId) {
      const dx = e.clientX - pointerStartPosRef.current.x;
      const dy = e.clientY - pointerStartPosRef.current.y;
      if (Math.sqrt(dx * dx + dy * dy) > 8) {
        clearTimeout(pointerTimerRef.current);
      }
    }
    if (draggingId) {
      const elements = document.elementsFromPoint(e.clientX, e.clientY);
      const target = elements.find(el => el.getAttribute('data-drag-id') && el.getAttribute('data-drag-id') !== draggingId);
      if (target) {
        const targetId = target.getAttribute('data-drag-id');
        setCategories(prev => {
          const arr = [...prev];
          const dragIdx = arr.findIndex(c => c.id === draggingId);
          const targetIdx = arr.findIndex(c => c.id === targetId);
          if (dragIdx > -1 && targetIdx > -1) {
             [arr[dragIdx], arr[targetIdx]] = [arr[targetIdx], arr[dragIdx]];
          }
          return arr;
        });
      }
    }
  };

  const handlePointerUp = () => {
    clearTimeout(pointerTimerRef.current);
    setDraggingId(null);
  };

  useEffect(() => {
    if (draggingId) {
      const handleMove = (e: PointerEvent) => handlePointerMove(e as any);
      const handleUp = () => handlePointerUp();
      const preventTouch = (e: TouchEvent) => e.preventDefault();
      
      window.addEventListener('pointermove', handleMove);
      window.addEventListener('pointerup', handleUp);
      window.addEventListener('pointercancel', handleUp);
      window.addEventListener('touchmove', preventTouch, { passive: false });
      return () => {
        window.removeEventListener('pointermove', handleMove);
        window.removeEventListener('pointerup', handleUp);
        window.removeEventListener('pointercancel', handleUp);
        window.removeEventListener('touchmove', preventTouch);
      };
    }
  }, [draggingId]);

  // Calendar render helper
  const renderCalendar = () => {
    // Generate simple month grid logic
    const firstDay = new Date(currentCalendarDate.getFullYear(), currentCalendarDate.getMonth(), 1);
    const lastDay = new Date(currentCalendarDate.getFullYear(), currentCalendarDate.getMonth() + 1, 0);
    const startOffset = firstDay.getDay();
    const daysInMonth = lastDay.getDate();
    
    const cells = [];
    for (let i = 0; i < startOffset; i++) cells.push(<div key={`empty-${i}`} className="h-10" />);
    
    const todayStr = new Date().toISOString().split('T')[0];
    
    for (let i = 1; i <= daysInMonth; i++) {
      const d = new Date(currentCalendarDate.getFullYear(), currentCalendarDate.getMonth(), i);
      const dStr = d.toISOString().split('T')[0];
      const isDone = selectedCategory?.logs?.[dStr];
      const isToday = dStr === todayStr;
      
      cells.push(
        <div key={dStr} className="flex items-center justify-center h-10">
          <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-medium
            ${isDone ? 'bg-primary text-white' : isToday ? 'border-2 border-primary text-primary' : 'bg-card border border-border text-muted-foreground'}
          `}>
            {i}
          </div>
        </div>
      );
    }

    return (
      <div className="p-6">
        <div className="flex items-center justify-between mb-6">
          <button onClick={() => {
            const d = new Date(currentCalendarDate); d.setMonth(d.getMonth() - 1); setCurrentCalendarDate(d);
          }} className="p-2"><ChevronLeft size={20}/></button>
          <div className="font-bold text-foreground">
            {currentCalendarDate.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
          </div>
          <button onClick={() => {
            const d = new Date(currentCalendarDate); d.setMonth(d.getMonth() + 1); setCurrentCalendarDate(d);
          }} className="p-2"><ChevronRight size={20}/></button>
        </div>
        
        <div className="grid grid-cols-7 gap-y-4 mb-2 text-center text-[10px] font-bold text-muted-foreground uppercase">
          {['Su','Mo','Tu','We','Th','Fr','Sa'].map(d => <div key={d}>{d}</div>)}
        </div>
        <div className="grid grid-cols-7 gap-y-2">
          {cells}
        </div>
        
        <div className="mt-8 p-4 rounded-[24px] bg-primary/10 border border-primary/20 flex flex-col gap-2">
          <div className="text-[10px] font-bold uppercase tracking-widest text-primary">Spiritual Insight</div>
          <p className="text-sm italic text-foreground">"Steady practice is the light that reveals the self."</p>
        </div>
        
        <div className="flex gap-4 mt-4">
          <div className="flex-1 p-4 rounded-[24px] border border-border bg-card flex flex-col gap-1">
            <div className="text-[10px] text-muted-foreground uppercase font-bold">Current Streak</div>
            <div className="text-xl font-bold text-foreground">{selectedCategory?.streakCount || 0}</div>
          </div>
          <div className="flex-1 p-4 rounded-[24px] border border-border bg-card flex flex-col gap-1">
            <div className="text-[10px] text-muted-foreground uppercase font-bold">Monthly</div>
            <div className="text-xl font-bold text-foreground">{selectedCategory?.percent || 0}%</div>
          </div>
        </div>
      </div>
    );
  };

  const renderEditTab = () => {
    const iconKeys = Object.keys(iconMap);
    const colorOptions = ['var(--color-primary)', 'var(--color-secondary)', '#E11D48', '#3B82F6', '#10B981'];
    return (
      <div className="p-6 flex flex-col gap-6">
        <div>
          <label className="text-[10px] font-bold uppercase text-muted-foreground mb-2 block">Category Name</label>
          <input value={formName} onChange={e => setFormName(e.target.value)} className="w-full bg-card border border-border rounded-xl p-3 text-sm text-foreground focus:outline-none focus:border-primary" />
        </div>
        <div>
          <label className="text-[10px] font-bold uppercase text-muted-foreground mb-2 block">Reflective Prompt / Goal</label>
          <input value={formSubtitle} onChange={e => setFormSubtitle(e.target.value)} className="w-full bg-card border border-border rounded-xl p-3 text-sm text-foreground focus:outline-none focus:border-primary" />
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="text-[10px] font-bold uppercase text-muted-foreground mb-2 block">Daily Goal Action</label>
            <input value={formProgress} onChange={e => setFormProgress(e.target.value)} className="w-full bg-card border border-border rounded-xl p-3 text-sm text-foreground focus:outline-none focus:border-primary" />
          </div>
          <div>
            <label className="text-[10px] font-bold uppercase text-muted-foreground mb-2 block">Label Type</label>
            <input value={formType} onChange={e => setFormType(e.target.value)} className="w-full bg-card border border-border rounded-xl p-3 text-sm text-foreground focus:outline-none focus:border-primary" />
          </div>
        </div>
        
        <div>
          <label className="text-[10px] font-bold uppercase text-muted-foreground mb-2 block">Icon</label>
          <div className="grid grid-cols-5 gap-3">
            {iconKeys.slice(0, 10).map(ik => {
              const IconComp = iconMap[ik];
              const isSel = formIcon === ik;
              return (
                <button key={ik} onClick={() => setFormIcon(ik)} className={`aspect-square rounded-xl flex items-center justify-center transition-colors ${isSel ? 'bg-primary/10 border-primary text-primary border' : 'bg-card border border-border text-muted-foreground'}`}>
                  <IconComp size={20} />
                </button>
              );
            })}
          </div>
        </div>

        <div>
          <label className="text-[10px] font-bold uppercase text-muted-foreground mb-2 block">Color</label>
          <div className="flex gap-4">
            {colorOptions.map(c => (
              <button key={c} onClick={() => setFormColor(c)} className={`w-8 h-8 rounded-full border-2 ${formColor === c ? 'border-foreground' : 'border-transparent'}`} style={{ backgroundColor: c }} />
            ))}
          </div>
        </div>

        <div className="mt-4 flex flex-col gap-3">
          <button onClick={handleSaveEdit} className="w-full py-4 rounded-xl font-bold bg-primary text-white text-sm">Save Changes</button>
          <div className="flex gap-3">
            <button onClick={() => { handleArchive(selectedCategory?.id); setSelectedCategory(null); }} className="flex-1 py-3 rounded-xl font-bold bg-card border border-border text-foreground text-sm">Archive</button>
            <button onClick={() => handleDelete(selectedCategory?.id)} className="flex-1 py-3 rounded-xl font-bold bg-destructive/10 text-destructive text-sm">Delete</button>
          </div>
        </div>
      </div>
    );
  };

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
            <NaamJapScreenPlaceholder theme={theme} onSettingsClick={() => setShowSettings(true)} />
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {showSettings && (
          <SettingsScreenPlaceholder theme={theme} onClose={() => setShowSettings(false)} categories={categories} setCategories={setCategories} />
        )}
      </AnimatePresence>

      <AnimatePresence mode="wait">
        {selectedCategory && activeTab === 'stats' && (
          <CategoryStatisticsPlaceholder theme={theme} category={selectedCategory} onClose={() => setActiveTab('calendar')} />
        )}
        {selectedCategory && activeTab !== 'stats' && (
          <motion.div
            initial={{ x: 375, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: 375, opacity: 0 }}
            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
            className="absolute inset-0 z-50 bg-background text-foreground flex flex-col h-full"
          >
            <div className="flex items-center justify-between p-6 pb-2 shrink-0 border-b border-border">
              <button onClick={() => setSelectedCategory(null)} className="p-2 -ml-2 rounded-xl text-muted-foreground hover:text-foreground">
                <ChevronLeft size={24} />
              </button>
              <div className="text-center">
                <div className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">Practice Space</div>
                <div className="font-bold">{selectedCategory.title}</div>
              </div>
              <button onClick={() => setActiveTab('edit')} className="p-2 -mr-2 rounded-xl text-muted-foreground hover:text-foreground">
                <Edit3 size={20} />
              </button>
            </div>
            
            <div className="p-6 pb-0 shrink-0">
              <div className="flex p-1 rounded-2xl bg-card border border-border/50">
                <button onClick={() => setActiveTab('calendar')} className={`flex-1 py-2 rounded-xl text-xs font-bold relative ${activeTab === 'calendar' ? (isDark ? 'text-foreground' : 'text-white') : 'text-muted-foreground'}`}>
                  {activeTab === 'calendar' && <motion.div layoutId="activeSubView" className={`absolute inset-0 rounded-xl shadow-sm ${isDark ? 'bg-background' : 'bg-primary'}`} />}
                  <span className="relative z-10">Calendar</span>
                </button>
                <button onClick={() => setActiveTab('edit')} className={`flex-1 py-2 rounded-xl text-xs font-bold relative ${activeTab === 'edit' ? (isDark ? 'text-foreground' : 'text-white') : 'text-muted-foreground'}`}>
                  {activeTab === 'edit' && <motion.div layoutId="activeSubView" className={`absolute inset-0 rounded-xl shadow-sm ${isDark ? 'bg-background' : 'bg-primary'}`} />}
                  <span className="relative z-10">Edit</span>
                </button>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto">
              {activeTab === 'calendar' ? renderCalendar() : renderEditTab()}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {addPracticeStep !== 'closed' && (
          <AddPracticeFlowPlaceholder theme={theme} onClose={() => setAddPracticeStep('closed')} onSave={(fresh: any) => { setCategories(prev => [...prev, fresh]); setAddPracticeStep('closed'); }} />
        )}
      </AnimatePresence>

      <div className={`absolute inset-0 z-0 flex flex-col h-full bg-background overflow-y-auto ${activeMainTab !== 'home' ? 'pointer-events-none' : ''}`}>
        <div className="px-6 pt-6 pb-4 shrink-0 z-30">
          <div className="flex items-center justify-between h-12 mb-4 mt-1 relative">
            <button onClick={() => setShowSettings(true)} className="p-2 rounded-xl text-muted-foreground hover:text-foreground">
              <Sliders size={20} className="rotate-90" />
            </button>
            <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 flex items-center gap-2">
              <div className={`w-8 h-8 rounded-full border-2 flex items-center justify-center ${isDark ? 'border-secondary/80' : 'border-[#F7B6C2] bg-[#F7B6C2]/20'}`}>
                <Flame size={14} className={isDark ? 'text-[#F472B6] fill-[#F472B6]' : 'text-[#F39C34] fill-[#F39C34]'} />
              </div>
              <div className="flex items-baseline">
                <span className="text-base font-bold tracking-tight text-foreground">Bhajan</span>
                <span className="text-base font-light tracking-wide ml-1 text-foreground/75">Tracker</span>
              </div>
            </div>
            <div className="w-9 h-9" />
          </div>

          <div className="flex p-1 rounded-2xl bg-card border border-border/50 relative">
            {['today', 'week', 'year'].map(mode => (
              <button key={mode} onClick={() => setViewMode(mode as ViewMode)} className={`flex-1 py-2.5 text-[10px] font-bold uppercase tracking-widest rounded-xl relative ${viewMode === mode ? 'text-white' : 'text-muted-foreground opacity-60'} transition-colors duration-200`}>
                {viewMode === mode && <motion.div layoutId="activeView" className="absolute inset-0 rounded-xl shadow-sm bg-primary" transition={{ type: 'spring', stiffness: 400, damping: 30 }} />}
                <span className="relative z-10">{mode}</span>
              </button>
            ))}
          </div>
        </div>

        <div className="flex-1 px-6 pb-24 relative z-10">
          <AnimatePresence mode="wait">
            <motion.div
              key={viewMode}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.25, ease: [0.25, 0.1, 0.25, 1] }}
              className="h-full flex flex-col"
            >
              {categories.filter(c => !c.archived).length === 0 ? (
                 <div className="flex flex-col items-center justify-center text-center mt-12">
                   <div className="w-20 h-20 rounded-full bg-card border border-border border-b-[4px] flex items-center justify-center mb-4 opacity-80 shadow-sm">
                     <Leaf size={32} className="text-primary" />
                   </div>
                   <h3 className="text-lg font-bold text-foreground mb-2">Begin Your Sadhana</h3>
                   <p className="text-xs text-muted-foreground max-w-[200px] mb-8">Add your first practice to start tracking</p>
                   <button onClick={() => setAddPracticeStep('select')} className="bg-primary text-white py-4 px-6 rounded-2xl font-bold shadow-[0px_6px_16px_rgba(0,0,0,0.15)] flex items-center gap-2 text-xs uppercase tracking-widest active:scale-95 transition-transform duration-150">
                     <Plus size={16} /> Add Practice
                   </button>
                 </div>
              ) : viewMode === 'today' ? (
                 <>
                   <div className="text-[13px] italic font-serif text-muted-foreground px-1 mb-2">"Your sadhana shapes your soul."</div>
                   <div ref={dateScrollRef} className="flex gap-3 overflow-x-auto py-4 -mx-6 px-6 no-scrollbar snap-x snap-mandatory" style={{ scrollbarWidth: 'none', msOverflowStyle: 'none', scrollBehavior: 'smooth' }}>
                     {generateDays().map(d => (
                       <div key={d.dateStr} data-selected={selectedDayStr === d.dateStr} onClick={() => setSelectedDayStr(d.dateStr)} className={`shrink-0 snap-center flex flex-col items-center justify-center transition-all duration-[180ms] ease-out cursor-pointer active:scale-95 ${selectedDayStr === d.dateStr ? 'min-w-[68px] py-5 rounded-[32px] bg-primary text-white shadow-[0px_6px_16px_rgba(0,0,0,0.15)] scale-[1.02] border-b-[4px] border-primary/20' : `min-w-[58px] py-4 rounded-[28px] bg-card border border-border border-b-[4px] ${isDark ? 'border-b-border' : 'border-b-[#E5D9D0]'} text-muted-foreground shadow-sm`}`}>
                         <div className="text-[10px] uppercase font-bold opacity-60 mb-1">{d.label}</div>
                         <div className="text-lg font-bold leading-none">{d.date}</div>
                         {d.isToday && <div className={`w-1 h-1 rounded-full mt-1.5 ${selectedDayStr === d.dateStr ? 'bg-white' : 'bg-primary'}`} />}
                       </div>
                     ))}
                   </div>
                   <div className="space-y-3.5 mt-4">
                     {categories.filter(c => !c.archived).map(cat => {
                       const IconC = iconMap[cat.iconName] || CircleDot;
                       const isDone = cat.logs?.[selectedDayStr];
                       const isDragging = draggingId === cat.id;
                       return (
                         <div key={cat.id} data-drag-id={cat.id} onPointerDown={e => handlePointerDown(e, cat.id)} className={`flex items-center gap-4 p-4 rounded-[24px] border border-border border-b-[6px] ${isDark ? 'border-b-border' : 'border-b-[#E5D9D0]'} shadow-md transition-all duration-[180ms] ease-out active:translate-y-[4px] active:border-b-[2px] active:scale-[0.985] relative ${isDragging ? 'bg-card/80 border-primary scale-[1.03] shadow-xl z-40' : isDark ? 'bg-card' : 'bg-card shadow-sm shadow-black/5'}`}>
                           <div className={getIconContainerClass(cat.id, 'w-11 h-11')} style={{ color: cat.color }}>
                             <IconC size={20} />
                           </div>
                           <div className="flex-1 cursor-pointer" onClick={() => handleOpenDetail(cat, 'calendar')}>
                             <div className="text-sm font-bold text-foreground">{cat.title}</div>
                             <div className="text-[9px] uppercase tracking-wider text-muted-foreground mt-0.5">{cat.type}</div>
                           </div>
                           <button onClick={() => toggleLogDay(cat.id, selectedDayStr)} className={`w-10 h-10 rounded-2xl border flex items-center justify-center transition-all duration-[180ms] active:scale-90 ${isDone ? 'bg-primary border-transparent text-white shadow-sm' : 'border-border bg-background text-muted-foreground'}`}>
                             <Check size={18} />
                           </button>
                         </div>
                       );
                     })}
                   </div>
                 </>
              ) : viewMode === 'week' ? (
						<div className="space-y-5">
                   {categories.filter(c => !c.archived).map(cat => {
                     const IconC = iconMap[cat.iconName] || CircleDot;
                     return (
                       <div key={cat.id} className={`p-5 rounded-[32px] border border-border border-b-[6px] ${isDark ? 'border-b-border' : 'border-b-[#E5D9D0]'} transition-all duration-[180ms] ease-out active:translate-y-[4px] active:border-b-[2px] active:scale-[0.985] relative ${isDark ? 'bg-card shadow-md' : 'bg-card shadow-sm shadow-black/5'}`}>
                         <div className="flex items-start justify-between mb-4">
                           <div className="flex gap-3 items-center">
                             <div className={getIconContainerClass(cat.id, 'w-10 h-10')} style={{ color: cat.color }}>
                               <IconC size={18} />
                             </div>
                             <div>
                               <div className="text-sm font-bold text-foreground">{cat.title}</div>
                               <div className="text-[10px] text-muted-foreground mt-0.5">Every Day</div>
                             </div>
                           </div>
                           <div className="bg-background border border-border text-[9px] text-muted-foreground px-2 py-0.5 rounded-full">
                             {cat.progress}
                           </div>
                         </div>
                         
                         <div className="flex justify-between items-center mb-5 px-1">
                           {[6,5,4,3,2,1,0].map(diff => {
                             const d = new Date(); d.setDate(d.getDate() - diff);
                             const dStr = d.toISOString().split('T')[0];
                             const isDone = cat.logs?.[dStr];
                             const isToday = diff === 0;
                             return (
                               <div key={diff} className="flex flex-col items-center gap-1.5">
                                 <div className={`w-9 h-9 rounded-full flex items-center justify-center text-xs font-bold transition-colors ${isDone ? 'bg-primary text-white shadow-sm' : isToday ? 'border-2 border-primary/40 bg-background text-foreground' : 'bg-card border border-border text-muted-foreground'}`}>
                                   {d.getDate()}
                                 </div>
                                 <div className="text-[8px] font-bold text-muted-foreground uppercase">{d.toLocaleDateString('en-US', { weekday: 'short' }).charAt(0)}</div>
                               </div>
                             );
                           })}
                         </div>
                         
                         <div className="border-t border-border pt-4 flex items-center justify-between">
                           <div className="flex gap-2">
                             <div className="bg-background text-primary px-2.5 py-1 rounded-full text-[10px] font-bold flex items-center gap-1 border border-border/50"><Flame size={12}/>{cat.streakCount}</div>
                             <div className="bg-background text-secondary px-2.5 py-1 rounded-full text-[10px] font-bold flex items-center gap-1 border border-border/50"><CheckCircle2 size={12}/>{cat.percent}%</div>
                           </div>
                           <div className="flex gap-2 relative">
                             <button onClick={() => handleOpenDetail(cat, 'calendar')} className="w-8 h-8 rounded-lg bg-background border border-border text-muted-foreground hover:text-foreground flex items-center justify-center active:scale-90 transition-transform"><Calendar size={14}/></button>
                             <button onClick={() => handleOpenDetail(cat, 'stats')} className="w-8 h-8 rounded-lg bg-background border border-border text-muted-foreground hover:text-foreground flex items-center justify-center active:scale-90 transition-transform"><BarChart2 size={14}/></button>
                             <button onClick={() => setShowOptionsId(showOptionsId === cat.id ? null : cat.id)} className="w-8 h-8 rounded-lg bg-background border border-border text-muted-foreground hover:text-foreground flex items-center justify-center active:scale-90 transition-transform"><MoreVertical size={14}/></button>
                             <AnimatePresence>
                               {showOptionsId === cat.id && (
                                 <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }} transition={{ duration: 0.15 }} className="absolute right-0 bottom-10 w-44 rounded-2xl p-2 bg-card border border-border shadow-xl z-30 flex flex-col gap-1">
                                   <button onClick={() => { handleOpenDetail(cat, 'calendar'); setShowOptionsId(null); }} className="text-left px-3 py-2 text-sm text-foreground hover:bg-background rounded-xl transition-colors">Calendar</button>
                                   <button onClick={() => { handleOpenDetail(cat, 'stats'); setShowOptionsId(null); }} className="text-left px-3 py-2 text-sm text-foreground hover:bg-background rounded-xl transition-colors">Statistics</button>
                                   <button onClick={() => { handleOpenDetail(cat, 'edit'); setShowOptionsId(null); }} className="text-left px-3 py-2 text-sm text-foreground hover:bg-background rounded-xl transition-colors">Edit Practice</button>
                                   <button onClick={() => { handleArchive(cat.id); setShowOptionsId(null); }} className="text-left px-3 py-2 text-sm text-foreground hover:bg-background rounded-xl transition-colors">Archive</button>
                                   <button onClick={() => { handleDelete(cat.id); setShowOptionsId(null); }} className="text-left px-3 py-2 text-sm text-destructive hover:bg-destructive/10 rounded-xl transition-colors">Delete</button>
                                 </motion.div>
                               )}
                             </AnimatePresence>
                           </div>
                         </div>
                       </div>
                     );
                   })}
                 </div>
              ) : (
                 <div className="space-y-5">
                   {categories.filter(c => !c.archived).map(cat => {
                     const IconC = iconMap[cat.iconName] || CircleDot;
                     return (
                       <div key={cat.id} className={`p-5 rounded-[32px] border border-border border-b-[6px] ${isDark ? 'border-b-border shadow-md' : 'border-b-[#E5D9D0] shadow-sm shadow-black/5'} transition-all duration-[180ms] ease-out active:translate-y-[4px] active:border-b-[2px] active:scale-[0.985] relative bg-card`}>
                         <div className="flex gap-3 items-center mb-4">
                           <div className="w-10 h-10 rounded-2xl bg-background border border-border flex items-center justify-center" style={{ color: cat.color }}>
                             <IconC size={18} />
                           </div>
                           <div>
                             <div className="text-sm font-bold text-foreground">{cat.title}</div>
                             <div className="text-[10px] text-muted-foreground mt-0.5">365 Day Sadhana Space</div>
                           </div>
                         </div>
                         <YearlyGrid theme={theme} categoryTitle={cat.title} categoryColor={cat.color} logs={cat.logs} onOpenCalendar={() => handleOpenDetail(cat, 'calendar')} />
                         <div className="border-t border-border mt-4 pt-4 flex items-center justify-between">
                           <div className="flex gap-2">
                             <div className="bg-background text-primary px-2.5 py-1 rounded-full text-[10px] font-bold flex items-center gap-1 border border-border/50"><Flame size={12}/>{cat.streakCount}</div>
                             <div className="bg-background text-secondary px-2.5 py-1 rounded-full text-[10px] font-bold flex items-center gap-1 border border-border/50"><CheckCircle2 size={12}/>{cat.percent}%</div>
                           </div>
                           <div className="flex gap-2">
                             <button onClick={() => handleOpenDetail(cat, 'stats')} className="text-primary bg-primary/10 text-[9px] uppercase tracking-widest px-3 py-1.5 rounded-lg font-bold active:scale-95 transition-transform duration-150">Insights</button>
                             <button onClick={() => handleOpenDetail(cat, 'edit')} className="w-7 h-7 rounded-lg bg-background border border-border text-muted-foreground flex items-center justify-center active:scale-90 transition-transform duration-150"><Edit3 size={12}/></button>
                           </div>
                         </div>
                       </div>
                     );
                   })}
                 </div>
              )}
            </motion.div>
          </AnimatePresence>
        </div>
      </div>

      <button onClick={() => setAddPracticeStep('select')} className={`absolute bottom-[88px] right-6 w-14 h-14 rounded-full text-white shadow-xl flex items-center justify-center active:scale-90 transition-transform z-50 ${isDark ? 'bg-primary shadow-primary/30' : 'bg-[#F472B6] shadow-[#F472B6]/30'}`}>
        <Plus size={24} className="text-white" />
      </button>

      <div className="absolute bottom-0 left-0 right-0 h-16 border-t border-border/30 bg-background/80 backdrop-blur-md flex z-40">
        <div onClick={() => setActiveMainTab('home')} className={`flex-1 flex flex-col items-center justify-center gap-1 h-full border-t-2 cursor-pointer transition-colors ${activeMainTab === 'home' ? 'border-primary text-primary' : 'border-transparent text-muted-foreground opacity-50'}`}>
          <Home size={20} />
          <span className="text-xs font-bold uppercase tracking-tighter">HOME</span>
        </div>
        <div onClick={() => setActiveMainTab('naam_jap')} className={`flex-1 flex flex-col items-center justify-center gap-1 h-full border-t-2 cursor-pointer transition-colors relative ${activeMainTab === 'naam_jap' ? 'border-primary text-primary' : 'border-transparent text-muted-foreground opacity-50'}`}>
          <AnimatePresence>
            {showNaamJapTooltip && (
              <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 10 }} className="absolute bottom-full mb-3 bg-primary text-white rounded-xl px-3 py-2 text-xs font-medium shadow-lg whitespace-nowrap z-50">
                Tap to start Naam Jap
                <div className="absolute top-full left-1/2 -translate-x-1/2 border-4 border-transparent border-t-primary" />
              </motion.div>
            )}
          </AnimatePresence>
          <motion.div animate={isTooltipPulsing ? { scale: [1, 1.2, 1], opacity: [1, 0.8, 1] } : {}} transition={{ repeat: 3, duration: 1 }}>
            <RosaryIcon size={20} />
          </motion.div>
          <span className="text-xs font-bold uppercase tracking-tighter">NAAM JAP</span>
        </div>
      </div>

      <AnimatePresence>
        {showSoftGate && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="absolute inset-0 z-[100] bg-black/60 backdrop-blur-sm flex flex-col justify-end">
            <motion.div initial={{ y: '100%' }} animate={{ y: 0 }} exit={{ y: '100%' }} transition={{ type: 'spring', damping: 25, stiffness: 200 }} className="bg-card rounded-t-[32px] p-8 pb-12 flex flex-col gap-4">
              <h2 className="text-2xl font-semibold text-foreground">Save your sadhana progress</h2>
              <p className="text-muted-foreground text-sm">Create an account to keep your history and streaks safe.</p>
              <button onClick={() => { setShowSoftGate(false); window.location.reload(); /* Mock Auth routing */ }} className="bg-primary text-white py-4 rounded-xl font-bold mt-4">Create Account</button>
              <button onClick={() => setShowSoftGate(false)} className="bg-muted text-foreground py-4 rounded-xl font-bold">Maybe Later</button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
