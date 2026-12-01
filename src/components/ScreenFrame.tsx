import React from 'react';
import { Theme } from '../types';

interface ScreenFrameProps {
  theme: Theme;
  title: string;
  children: React.ReactNode;
}

export function ScreenFrame({ theme, title, children }: ScreenFrameProps) {
  return (
    <div className="flex flex-col items-center gap-4">
      <div className="text-sm font-semibold text-gray-500 uppercase tracking-wider">{title}</div>
      <div className={`${theme === 'dark' ? 'dark' : ''} w-[375px] h-[812px]`}>
        <div 
          className={`w-full h-full rounded-[40px] border-[8px] overflow-hidden relative shadow-2xl flex flex-col bg-background text-foreground ${
            theme === 'dark' ? 'border-[#3A3660]' : 'border-[#F7B6C2]'
          }`}
        >
          <div className="px-8 pt-4 pb-2 flex justify-between items-center text-[11px] font-semibold opacity-60">
            <span>9:41</span>
            <div className="flex gap-1 items-center">
              <div className="w-3 h-3 rounded-full bg-current" />
              <div className="w-3 h-3 rounded-full bg-current" />
            </div>
          </div>
          
          <div className="flex-1 overflow-y-auto overflow-x-hidden pb-8">
            {children}
          </div>
          
          <div className="h-1.5 w-32 bg-current opacity-20 rounded-full mx-auto mb-2 shrink-0" />
        </div>
      </div>
    </div>
  );
}
