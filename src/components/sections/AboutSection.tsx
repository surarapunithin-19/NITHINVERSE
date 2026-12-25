import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  GraduationCap,
  ImagePlus,
  Layers,
  MapPin,
  Sparkles,
  Trash2,
} from 'lucide-react';
import {
  ABOUT_INTERESTS,
  ABOUT_TRAITS,
  BRAND_INFO,
} from '../../data/nithinData';
import type { NavSection } from '../../types/universe';

const PROFILE_PHOTO_KEY = 'nithinverse_profile_photo_v1';

interface AboutSectionProps {
  onNavigate: (section: NavSection) => void;
}

export const AboutSection: React.FC<AboutSectionProps> = ({ onNavigate }) => {
  const [photoDataUrl, setPhotoDataUrl] = useState<string | null>(() => {
    try {
      return localStorage.getItem(PROFILE_PHOTO_KEY);
    } catch {
      return null;
    }
  });

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setPhotoDataUrl(reader.result);
        try {
          localStorage.setItem(PROFILE_PHOTO_KEY, reader.result);
        } catch {
          // Ignore quota errors on large images
        }
      }
    };
    reader.readAsDataURL(file);
  };

  const handleClearPhoto = () => {
    setPhotoDataUrl(null);
    try {
      localStorage.removeItem(PROFILE_PHOTO_KEY);
    } catch {
      // Ignore storage errors
    }
  };

  return (
    <motion.section
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 12 }}
      transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
      aria-labelledby="about-heading"
      className="mx-auto max-w-5xl px-3 sm:px-8 pt-20 sm:pt-24 pb-20 sm:pb-32"
    >
      <div className="cosmic-panel rounded-2xl p-5 sm:p-10 space-y-8 sm:space-y-10">
        {/* Hero Identity Header */}
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-6 border-b border-sky-300/10 pb-8">
          <div className="space-y-3.5 min-w-0 flex-1">
            <p className="text-xs font-mono-tabular tracking-[0.2em] uppercase text-sky-300/90">
              Cortex · Personal Identity
            </p>
            <h1
              id="about-heading"
              className="font-display text-3xl sm:text-5xl font-semibold tracking-tight text-slate-100 text-balance"
            >
              {BRAND_INFO.ownerName}
            </h1>
            <p className="text-base sm:text-lg font-medium text-sky-200">
              {BRAND_INFO.headline}
            </p>

            <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 text-sm text-slate-300 pt-0.5">
              <span className="inline-flex items-center gap-2 text-slate-200">
                <GraduationCap className="w-4 h-4 text-sky-400 shrink-0" aria-hidden="true" />
                <span>{BRAND_INFO.degree}</span>
              </span>
              <span aria-hidden="true" className="hidden sm:inline text-slate-600">
                ·
              </span>
              <span className="inline-flex items-center gap-1.5 text-slate-300">
                <MapPin className="w-3.5 h-3.5 text-indigo-400 shrink-0 sm:hidden" aria-hidden="true" />
                <span>{BRAND_INFO.college}</span>
              </span>
            </div>

            <p className="max-w-3xl text-sm sm:text-base leading-relaxed text-slate-300/90 pt-1">
              NITHINVERSE is my living digital universe—mapping how electronics engineering curiosity meets software development, generative AI exploration, and human-centered interface design.
            </p>

            {!photoDataUrl && (
              <div className="pt-1">
                <label className="inline-flex items-center gap-2 px-3 py-1.5 text-xs font-medium text-sky-200 bg-sky-500/10 border border-sky-400/25 rounded-lg hover:bg-sky-500/20 transition-colors cursor-pointer">
                  <ImagePlus className="w-3.5 h-3.5 text-sky-300" aria-hidden="true" />
                  <span>Add Photo (B&amp;W)</span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handlePhotoUpload}
                    className="sr-only"
                  />
                </label>
              </div>
            )}
          </div>

          {photoDataUrl && (
            <div className="relative shrink-0 self-start group">
              <img
                src={photoDataUrl}
                alt={BRAND_INFO.ownerName}
                className="w-28 h-28 sm:w-36 sm:h-36 rounded-2xl object-cover grayscale contrast-110 border border-sky-300/25 shadow-[0_12px_32px_rgba(0,0,0,0.5)]"
              />
              <button
                type="button"
                onClick={handleClearPhoto}
                aria-label="Remove profile photo"
                className="absolute top-2 right-2 p-1.5 rounded-lg bg-slate-950/80 text-slate-300 hover:text-white opacity-90 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          )}
        </div>

        {/* Personality & Working Style Storytelling */}
        <div className="space-y-5">
          <div className="flex items-center gap-2 text-sm font-medium text-slate-200">
            <Sparkles className="w-4 h-4 text-sky-400" aria-hidden="true" />
            <h2>Personality &amp; Working Style</h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {ABOUT_TRAITS.map((trait, index) => (
              <motion.div
                key={trait.title}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.06, duration: 0.3 }}
                className="rounded-xl border border-sky-300/12 bg-[#060b1a]/80 p-5"
              >
                <div className="text-xs font-mono-tabular text-sky-400/80 mb-1.5">
                  0{index + 1}
                </div>
                <h3 className="font-display text-base font-semibold text-slate-100">
                  {trait.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-400">
                  {trait.detail}
                </p>
              </motion.div>
            ))}
          </div>
        </div>

        {/* Core Interests */}
        <div className="space-y-4 border-t border-sky-300/10 pt-8">
          <div className="flex items-center gap-2 text-sm font-medium text-slate-200">
            <Layers className="w-4 h-4 text-indigo-400" aria-hidden="true" />
            <h2>Domains of Curiosity</h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {ABOUT_INTERESTS.map((interest) => (
              <div
                key={interest}
                className="rounded-xl border border-slate-800/90 bg-[#050916]/80 px-4 py-3 text-sm text-slate-200"
              >
                {interest}
              </div>
            ))}
          </div>
        </div>

        {/* Navigation Actions */}
        <div className="flex flex-wrap items-center gap-3 pt-2 border-t border-sky-300/10">
          <button
            type="button"
            onClick={() => onNavigate('projects')}
            className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium text-slate-950 bg-sky-300 hover:bg-sky-200 rounded-xl transition-colors cursor-pointer"
          >
            <span>Explore Project Universe</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={() => onNavigate('journey')}
            className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium text-sky-100 bg-sky-500/15 border border-sky-400/30 hover:bg-sky-500/25 rounded-xl transition-colors cursor-pointer"
          >
            <span>View Journey &amp; Tech Stack</span>
          </button>
        </div>
      </div>
    </motion.section>
  );
};
