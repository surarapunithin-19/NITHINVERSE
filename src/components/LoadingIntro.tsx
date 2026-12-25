import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { BRAND_INFO } from '../data/nithinData';

interface LoadingIntroProps {
  visible: boolean;
  onEnter: () => void;
}

export const LoadingIntro: React.FC<LoadingIntroProps> = ({ visible, onEnter }) => {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    if (!visible) return;
    const start = performance.now();
    const duration = 1200;
    let raf = 0;

    const step = (now: number) => {
      const elapsed = now - start;
      const pct = Math.min(100, Math.round((elapsed / duration) * 100));
      setProgress(pct);
      if (elapsed < duration) {
        raf = requestAnimationFrame(step);
      }
    };

    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [visible]);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, transition: { duration: 0.55, ease: [0.16, 1, 0.3, 1] } }}
          className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#02040a] px-6 text-center"
          role="dialog"
          aria-modal="true"
          aria-label="Enter NITHINVERSE"
        >
          <div className="relative max-w-md w-full flex flex-col items-center">
            <div className="w-16 h-16 rounded-full border border-sky-400/30 flex items-center justify-center mb-7 relative">
              <div className="w-10 h-10 rounded-full border border-indigo-400/40 flex items-center justify-center">
                <div className="w-2.5 h-2.5 rounded-full bg-sky-300 shadow-[0_0_20px_rgba(56,189,248,0.9)]" />
              </div>
            </div>

            <h1 className="font-display text-2xl sm:text-4xl font-semibold tracking-[0.2em] sm:tracking-[0.22em] text-slate-100">
              {BRAND_INFO.name}
            </h1>
            <p className="mt-3 text-xs sm:text-sm tracking-[0.22em] sm:tracking-[0.28em] text-sky-300/80 uppercase">
              {BRAND_INFO.tagline}
            </p>

            <div className="mt-8 w-56 sm:w-64 h-[2px] bg-slate-800/90 overflow-hidden rounded-full">
              <div
                className="h-full bg-gradient-to-r from-sky-400 via-blue-400 to-indigo-400 transition-[width] duration-75"
                style={{ width: `${progress}%` }}
              />
            </div>

            <div className="mt-3.5 flex items-center justify-between w-56 sm:w-64 text-xs font-mono-tabular text-slate-400">
              <span>{progress < 100 ? 'Initializing neural field' : 'Neural field ready'}</span>
              <span>{progress}%</span>
            </div>

            <button
              type="button"
              onClick={onEnter}
              className="mt-8 min-h-[44px] px-8 py-2.5 text-sm font-medium tracking-[0.18em] uppercase text-slate-950 bg-sky-300 hover:bg-sky-200 rounded-xl shadow-[0_0_28px_rgba(56,189,248,0.35)] transition-all cursor-pointer"
            >
              Enter
            </button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
