import React, { useEffect } from 'react';
import { motion } from 'motion/react';
import { Theme } from '../types';

interface SplashScreenProps {
  theme: Theme;
  onComplete: () => void;
}

export function SplashScreen({ theme, onComplete }: SplashScreenProps) {
  useEffect(() => {
    const timer = setTimeout(() => {
      onComplete();
    }, 2000);
    return () => clearTimeout(timer);
  }, [onComplete]);

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="flex flex-col items-center justify-center h-full w-full relative bg-brand-surface"
    >
      <div className="flex flex-col items-center w-full max-w-[320px]">
        <div className="flex items-center justify-center w-[55%] max-w-[280px]">
          <img 
            src={theme === 'light' ? '/logos/logo-light.png' : '/logos/logo-dark.png'} 
            alt="Bhajan Tracker Splash" 
            className="w-full h-auto object-contain"
          />
        </div>

        <div className="flex flex-col items-center mt-6">
          <div className="flex flex-col items-start leading-[1.05]">
            <span className="text-[52px] font-bold tracking-tight text-brand-foreground">Bhajan</span>
            <span className="text-[48px] font-normal tracking-tight text-brand-foreground">Tracker</span>
          </div>
          <p className="text-[17px] text-accent font-medium mt-3">
            Track. Chant. Transform.
          </p>
        </div>
      </div>
    </motion.div>
  );
}
