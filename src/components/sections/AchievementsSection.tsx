import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Award, Compass, FileUp, Sparkles } from 'lucide-react';
import { ORACLE_AMBITIONS, VERIFIED_BASE_STATS } from '../../data/nithinData';

export const AchievementsSection: React.FC = () => {
  const [certificateName, setCertificateName] = useState<string | null>(null);

  const handleCertSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setCertificateName(file.name);
    }
  };

  return (
    <motion.section
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 12 }}
      transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
      aria-labelledby="achievements-heading"
      className="mx-auto max-w-6xl px-3 sm:px-8 pt-20 sm:pt-24 pb-20 sm:pb-32 space-y-6 sm:space-y-8"
    >
      {/* Verified Hackathons & Certificates Slot */}
      <div className="cosmic-panel rounded-2xl p-5 sm:p-10 space-y-6">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-sky-300/10 pb-6">
          <div>
            <p className="text-xs font-mono-tabular tracking-[0.2em] uppercase text-sky-300/90">
              Verified Arena Record
            </p>
            <h1
              id="achievements-heading"
              className="mt-2 font-display text-2xl sm:text-4xl font-semibold tracking-tight text-slate-100"
            >
              Achievements &amp; Oracle Horizon
            </h1>
          </div>
          <div className="rounded-xl border border-sky-400/30 bg-sky-500/10 px-4 py-2.5 flex items-center gap-3">
            <Award className="w-5 h-5 text-sky-300 shrink-0" aria-hidden="true" />
            <div>
              <div className="font-mono-tabular text-sm font-semibold text-slate-100">
                {VERIFIED_BASE_STATS.hackathonsCount} Hackathon Participations
              </div>
              <div className="text-[11px] text-slate-400">
                Reported &amp; documented milestone
              </div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div className="rounded-xl border border-slate-800/90 bg-[#050a18]/90 p-5 space-y-3">
            <h2 className="font-display text-lg font-semibold text-slate-100">
              5 Hackathon Participations
            </h2>
            <p className="text-sm leading-relaxed text-slate-300/90">
              Participated across five hackathon events, collaborating rapidly on problem framing, interface design, and working prototypes including <span className="text-sky-300 font-medium">AGENTX MAZE MASTER</span>.
            </p>
            <p className="text-xs font-mono-tabular text-slate-400">
              Verified count: 5 reported participations · Additional event records ready to attach
            </p>
          </div>

          <div className="rounded-xl border border-slate-800/90 bg-[#050a18]/90 p-5 flex flex-col justify-between gap-4">
            <div>
              <h2 className="font-display text-lg font-semibold text-slate-100">
                Certificates Archive Slot
              </h2>
              <p className="mt-1.5 text-sm text-slate-400">
                {certificateName
                  ? `Selected local certificate: ${certificateName}`
                  : 'Ready to attach hackathon and technical certificates without fabricated badges.'}
              </p>
            </div>
            <div>
              <label className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-medium text-sky-100 bg-sky-500/15 border border-sky-400/30 rounded-lg hover:bg-sky-500/25 transition-colors cursor-pointer">
                <FileUp className="w-3.5 h-3.5 text-sky-300" aria-hidden="true" />
                <span>Attach Certificate File</span>
                <input
                  type="file"
                  accept="image/*,.pdf"
                  onChange={handleCertSelect}
                  className="sr-only"
                />
              </label>
            </div>
          </div>
        </div>
      </div>

      {/* Oracle Mode: Future Ambitions as Cosmic Destinations */}
      <div className="cosmic-panel rounded-2xl p-6 sm:p-10 space-y-6">
        <div className="border-b border-sky-300/10 pb-6">
          <div className="flex items-center gap-2 text-xs font-mono-tabular tracking-[0.2em] uppercase text-indigo-300/90">
            <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Oracle Mode · Cosmic Destinations</span>
          </div>
          <h2 className="mt-2 font-display text-2xl sm:text-3xl font-semibold text-slate-100">
            My Future Trajectory
          </h2>
          <p className="mt-1.5 text-sm text-slate-400 max-w-2xl">
            Every glowing destination below charts where I am steering my engineering growth, internships, and product ambitions.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {ORACLE_AMBITIONS.map((goal, idx) => (
            <motion.div
              key={goal.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.05, duration: 0.3 }}
              className="rounded-xl border border-sky-300/15 bg-[#050a18]/90 p-5 flex flex-col justify-between gap-4 hover:border-sky-300/40 transition-colors"
            >
              <div className="space-y-2.5">
                <div className="flex items-center justify-between gap-2 text-[11px] font-mono-tabular text-sky-300/90">
                  <span>{goal.horizon}</span>
                  <span>0{idx + 1}</span>
                </div>
                <h3 className="font-display text-base font-semibold text-slate-100">
                  {goal.title}
                </h3>
                <p className="text-sm leading-relaxed text-slate-400">
                  {goal.description}
                </p>
              </div>
              <div className="pt-3 border-t border-slate-800/80 flex items-center gap-2 text-[11px] font-mono-tabular text-slate-500">
                <Compass className="w-3.5 h-3.5 text-indigo-400" aria-hidden="true" />
                <span>{goal.coordinates}</span>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </motion.section>
  );
};
