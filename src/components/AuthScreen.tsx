import React from 'react';
import { motion } from 'motion/react';
import { Apple, Mail } from 'lucide-react';
import { Theme } from '../types';

interface AuthScreenProps {
  theme: Theme;
  onAuthComplete: () => void;
}

export function AuthScreen({ theme, onAuthComplete }: AuthScreenProps) {
  const isDark = theme === 'dark';

  const getGoogleButtonClass = () => {
    return isDark
      ? `w-full py-4 rounded-[24px] bg-card text-foreground border-b-[6px] border-[#3D337A] shadow-[0px_8px_22px_rgba(0,0,0,0.3),inset_0px_1px_1px_rgba(255,255,255,0.1)] font-semibold text-[15px] flex items-center justify-center gap-3 min-h-[56px] transition-all duration-[250ms] ease-in-out active:translate-y-[4px] active:border-b-[2px] active:scale-[0.985] cursor-pointer`
      : `w-full py-4 rounded-[24px] bg-white text-foreground border-b-[6px] border-[#E4D4C8] shadow-[0px_8px_22px_rgba(30,27,58,0.08),inset_0px_1px_1px_rgba(255,255,255,0.8)] font-semibold text-[15px] flex items-center justify-center gap-3 min-h-[56px] transition-all duration-[250ms] ease-in-out active:translate-y-[4px] active:border-b-[2px] active:scale-[0.985] cursor-pointer`;
  };

  const getAppleButtonClass = () => {
    return isDark
      ? `w-full py-4 rounded-[24px] bg-foreground text-background border-b-[6px] border-[#D9BDBF] shadow-[0px_8px_22px_rgba(0,0,0,0.3),inset_0px_1px_1px_rgba(255,255,255,0.1)] font-semibold text-[15px] flex items-center justify-center gap-3 min-h-[56px] transition-all duration-[250ms] ease-in-out active:translate-y-[4px] active:border-b-[2px] active:scale-[0.985] cursor-pointer`
      : `w-full py-4 rounded-[24px] bg-foreground text-background border-b-[6px] border-[#181335] shadow-[0px_8px_22px_rgba(30,27,58,0.08),inset_0px_1px_1px_rgba(255,255,255,0.8)] font-semibold text-[15px] flex items-center justify-center gap-3 min-h-[56px] transition-all duration-[250ms] ease-in-out active:translate-y-[4px] active:border-b-[2px] active:scale-[0.985] cursor-pointer`;
  };

  const getEmailButtonClass = () => {
    return isDark
      ? `w-full py-4 rounded-[24px] bg-foreground/[0.06] text-foreground border-b-[6px] border-[#3D337A] shadow-[0px_8px_22px_rgba(0,0,0,0.3),inset_0px_1px_1px_rgba(255,255,255,0.1)] font-semibold text-[15px] flex items-center justify-center gap-3 min-h-[56px] transition-all duration-[250ms] ease-in-out active:translate-y-[4px] active:border-b-[2px] active:scale-[0.985] cursor-pointer`
      : `w-full py-4 rounded-[24px] bg-foreground/[0.06] text-foreground border-b-[6px] border-[#E4D4C8] shadow-[0px_8px_22px_rgba(30,27,58,0.08),inset_0px_1px_1px_rgba(255,255,255,0.8)] font-semibold text-[15px] flex items-center justify-center gap-3 min-h-[56px] transition-all duration-[250ms] ease-in-out active:translate-y-[4px] active:border-b-[2px] active:scale-[0.985] cursor-pointer`;
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="h-full flex flex-col bg-background w-full px-6"
    >
      <div className="flex-1 flex flex-col items-center justify-center pt-8 pb-4">
        <div className="flex items-center justify-center w-32 h-32 mb-6">
          <img 
            src={theme === 'light' ? '/logos/logo-light.png' : '/logos/logo-dark.png'} 
            alt="Bhajan Tracker" 
            className="w-full h-full object-contain"
          />
        </div>

        <div className="flex flex-col items-center gap-1.5">
          <h1 className="text-[32px] font-semibold text-foreground text-center tracking-tight leading-none">
            Bhajan Tracker
          </h1>
          <p className="text-[15px] text-muted-foreground text-center italic">
            Your sadhana. Tracked with devotion.
          </p>
        </div>
      </div>

      <div className="pb-10 flex flex-col gap-4">
        <motion.button
          onClick={onAuthComplete}
          className={getGoogleButtonClass()}
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M22.56 12.25C22.56 11.47 22.49 10.72 22.36 10H12V14.26H17.92C17.67 15.63 16.89 16.79 15.72 17.57V20.34H19.29C21.37 18.42 22.56 15.6 22.56 12.25Z" fill="#4285F4"/>
            <path d="M12 23C14.97 23 17.46 22.02 19.29 20.34L15.72 17.57C14.73 18.23 13.48 18.63 12 18.63C9.13 18.63 6.7 16.69 5.82 14.1H2.13V16.96C3.96 20.6 7.68 23 12 23Z" fill="#34A853"/>
            <path d="M5.82 14.1C5.6 13.43 5.47 12.73 5.47 12C5.47 11.27 5.6 10.57 5.82 9.9V7.04H2.13C1.38 8.54 0.95 10.22 0.95 12C0.95 13.78 1.38 15.46 2.13 16.96L5.82 14.1Z" fill="#FBBC05"/>
            <path d="M12 5.38C13.62 5.38 15.06 5.94 16.21 7.03L19.38 3.86C17.45 2.06 14.97 1 12 1C7.68 1 3.96 3.4 2.13 7.04L5.82 9.9C6.7 7.31 9.13 5.38 12 5.38Z" fill="#EA4335"/>
          </svg>
          Continue with Google
        </motion.button>

        <motion.button
          onClick={onAuthComplete}
          className={getAppleButtonClass()}
        >
          <Apple size={20} className="text-background" fill="currentColor" />
          Continue with Apple
        </motion.button>

        <motion.button
          onClick={onAuthComplete}
          className={getEmailButtonClass()}
        >
          <Mail size={20} className="text-foreground" />
          Continue with Email
        </motion.button>

        <div className="flex items-center gap-4 my-2">
          <div className="flex-1 h-px bg-foreground/10" />
          <span className="text-sm text-muted-foreground font-medium">or</span>
          <div className="flex-1 h-px bg-foreground/10" />
        </div>

        <div className="flex flex-col items-center gap-1.5 mt-1">
          <motion.button
            whileTap={{ scale: 0.98 }}
            onClick={onAuthComplete}
            className="text-foreground font-semibold text-base transition-opacity duration-100"
          >
            Continue as Guest
          </motion.button>
          <p className="text-[13px] text-muted-foreground">
            Progress won't be saved across devices
          </p>
        </div>

        <p className="text-center mt-6 text-[12px] text-muted-foreground max-w-[280px] mx-auto leading-relaxed">
          By continuing, you agree to our Terms and Privacy Policy
        </p>
      </div>
    </motion.div>
  );
}
