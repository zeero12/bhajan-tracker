import React, { useState, useEffect } from 'react';
import { Theme } from './types';
import { ScreenFrame } from './components/ScreenFrame';
import { SplashScreen } from './components/SplashScreen';
import { AuthScreen } from './components/AuthScreen';
import { LanguageScreen } from './components/LanguageScreen';
import { Onboarding1 } from './components/Onboarding1';
import { Onboarding2 } from './components/Onboarding2';
import { Onboarding3 } from './components/Onboarding3';
import { HomeScreen } from './components/HomeScreen';

type AppStep = 'splash' | 'auth' | 'onboarding1' | 'onboarding2' | 'onboarding3' | 'home';
type PracticeLevel = 'regular' | 'sometimes' | 'new';
type Tab = 'splash' | 'auth' | 'language' | 'onboarding1' | 'onboarding2' | 'onboarding3' | 'home';

export default function App() {
  const [currentStep, setCurrentStep] = useState<AppStep>('home');
  const [theme, setTheme] = useState<Theme>('dark');
  const [practiceLevel, setPracticeLevel] = useState<PracticeLevel>(() => {
    const saved = localStorage.getItem('bhakti_naam_jap_level');
    if (saved === 'regular' || saved === 'sometimes' || saved === 'new') {
      return saved;
    }
    return 'new';
  });
  const [activeTab, setActiveTab] = useState<Tab>('splash');

  useEffect(() => {
    const saved = localStorage.getItem('bhakti_theme');
    if (saved === 'light' || saved === 'dark') {
      setTheme(saved);
    }
  }, []);

  const handleThemeToggle = () => {
    setTheme(prev => {
      const next = prev === 'dark' ? 'light' : 'dark';
      localStorage.setItem('bhakti_theme', next);
      return next;
    });
  };

  return (
    <div className="min-h-screen bg-[#F0F0F0] p-12 font-sans">
      <div className="max-w-6xl mx-auto mb-16 flex flex-col md:flex-row items-center justify-between gap-8 border-b border-black/5 pb-8">
        <h1 className="text-2xl font-bold tracking-tight text-black">BHAJAN TRACKER</h1>
        <div className="flex gap-2 flex-wrap">
          {(['splash', 'auth', 'language', 'onboarding1', 'onboarding2', 'onboarding3', 'home'] as Tab[]).map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                activeTab === tab ? 'bg-primary text-white' : 'text-gray-400 hover:bg-gray-100'
              }`}
            >
              {tab === 'onboarding1' ? 'OS1' : tab === 'onboarding2' ? 'OS2' : tab === 'onboarding3' ? 'OS3' : tab.charAt(0).toUpperCase() + tab.slice(1)}
            </button>
          ))}
        </div>
      </div>

      <div className="max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-16 items-start pb-24">
        {activeTab === 'splash' && (
          <>
            <ScreenFrame theme="light" title="Splash">
              <SplashScreen theme="light" onComplete={() => {}} />
            </ScreenFrame>
            <ScreenFrame theme="dark" title="Splash">
              <SplashScreen theme="dark" onComplete={() => {}} />
            </ScreenFrame>
          </>
        )}

        {activeTab === 'auth' && (
          <>
            <ScreenFrame theme="light" title="Auth">
              <AuthScreen theme="light" onAuthComplete={() => {}} />
            </ScreenFrame>
            <ScreenFrame theme="dark" title="Auth">
              <AuthScreen theme="dark" onAuthComplete={() => {}} />
            </ScreenFrame>
          </>
        )}

        {activeTab === 'language' && (
          <>
            <ScreenFrame theme="light" title="Language">
              <LanguageScreen
                theme="light"
                onNext={() => {}}
                currentTheme={theme}
                onThemeToggle={handleThemeToggle}
              />
            </ScreenFrame>
            <ScreenFrame theme="dark" title="Language">
              <LanguageScreen
                theme="dark"
                onNext={() => {}}
                currentTheme={theme}
                onThemeToggle={handleThemeToggle}
              />
            </ScreenFrame>
          </>
        )}

        {activeTab === 'onboarding1' && (
          <>
            <ScreenFrame theme="light" title="OS1">
              <Onboarding1 theme="light" onNext={() => setActiveTab('onboarding2')} language="en" />
            </ScreenFrame>
            <ScreenFrame theme="dark" title="OS1">
              <Onboarding1 theme="dark" onNext={() => setActiveTab('onboarding2')} language="en" />
            </ScreenFrame>
          </>
        )}

        {activeTab === 'onboarding2' && (
          <>
            <ScreenFrame theme="light" title="OS2">
              <Onboarding2
                theme="light"
                onNext={(level) => {
                  setPracticeLevel(level as PracticeLevel);
                  setActiveTab('onboarding3');
                }}
                language="en"
              />
            </ScreenFrame>
            <ScreenFrame theme="dark" title="OS2">
              <Onboarding2
                theme="dark"
                onNext={(level) => {
                  setPracticeLevel(level as PracticeLevel);
                  setActiveTab('onboarding3');
                }}
                language="en"
              />
            </ScreenFrame>
          </>
        )}

        {activeTab === 'onboarding3' && (
          <>
            <ScreenFrame theme="light" title="OS3">
              <Onboarding3
                theme="light"
                onNext={() => setActiveTab('home')}
                practiceLevel={practiceLevel}
                language="en"
              />
            </ScreenFrame>
            <ScreenFrame theme="dark" title="OS3">
              <Onboarding3
                theme="dark"
                onNext={() => setActiveTab('home')}
                practiceLevel={practiceLevel}
                language="en"
              />
            </ScreenFrame>
          </>
        )}

        {activeTab === 'home' && (
          <>
            <ScreenFrame theme="light" title="Home">
              <HomeScreen theme="light" />
            </ScreenFrame>
            <ScreenFrame theme="dark" title="Home">
              <HomeScreen theme="dark" />
            </ScreenFrame>
          </>
        )}
      </div>
    </div>
  );
}
