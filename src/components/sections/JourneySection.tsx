import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Compass, Pause, Play } from 'lucide-react';
import { JOURNEY_TIMELINE, TECHNOLOGY_UNIVERSE } from '../../data/nithinData';
import type { TechTool } from '../../types/universe';

export const JourneySection: React.FC = () => {
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [selectedTool, setSelectedTool] = useState<TechTool>(TECHNOLOGY_UNIVERSE[3]); // React
  const [orbitPaused, setOrbitPaused] = useState(false);

  const categories = ['All', 'Core Web', '3D & UI', 'Backend & Tools', 'AI Ecosystem'];
  const filteredTools =
    selectedCategory === 'All'
      ? TECHNOLOGY_UNIVERSE
      : TECHNOLOGY_UNIVERSE.filter((t) => t.category === selectedCategory);

  return (
    <motion.section
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 12 }}
      transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
      aria-labelledby="journey-heading"
      className="mx-auto max-w-6xl px-3 sm:px-8 pt-20 sm:pt-24 pb-20 sm:pb-32 space-y-6 sm:space-y-8"
    >
      {/* Interactive Glowing Timeline */}
      <div className="cosmic-panel rounded-2xl p-5 sm:p-10 space-y-7 sm:space-y-8">
        <div className="border-b border-sky-300/10 pb-6">
          <p className="text-xs font-mono-tabular tracking-[0.2em] uppercase text-sky-300/90">
            Genome · Technical Evolution
          </p>
          <h1
            id="journey-heading"
            className="mt-2 font-display text-2xl sm:text-4xl font-semibold tracking-tight text-slate-100"
          >
            My Engineering Journey
          </h1>
          <p className="mt-2 text-sm text-slate-400 max-w-2xl">
            From foundational Electronics and Communication Engineering at TKR College of Engineering &amp; Technology, Hyderabad to building interactive web software, hackathons, and AI-powered prototypes.
          </p>
        </div>

        <ol className="relative pl-6 sm:pl-8 space-y-6 before:content-[''] before:absolute before:left-[9px] sm:before:left-[13px] before:top-2 before:bottom-2 before:w-[1px] before:bg-gradient-to-b before:from-sky-400/70 before:via-indigo-400/50 before:to-sky-400/15">
          {JOURNEY_TIMELINE.map((item, idx) => (
            <motion.li
              key={item.id}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: idx * 0.05, duration: 0.3 }}
              className="relative rounded-xl border border-slate-800/90 bg-[#050a18]/85 p-5"
            >
              {/* Glowing Timeline Node */}
              <span
                aria-hidden="true"
                className="absolute -left-[22px] sm:-left-[26px] top-6 w-3.5 h-3.5 rounded-full bg-sky-300 border-2 border-[#030712] shadow-[0_0_16px_rgba(56,189,248,0.85)]"
              />
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                <span className="font-mono-tabular text-sky-300">
                  0{idx + 1} · {item.phase}
                </span>
                <span className="text-slate-400">{item.focusTag}</span>
              </div>
              <h2 className="mt-1.5 font-display text-lg font-semibold text-slate-100">
                {item.title}
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-slate-300/90">
                {item.summary}
              </p>
            </motion.li>
          ))}
        </ol>
      </div>

      {/* Technology Universe (15 Explored Tools in Concentric Orbit) */}
      <div className="cosmic-panel rounded-2xl p-6 sm:p-10 space-y-6">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-sky-300/10 pb-6">
          <div>
            <p className="text-xs font-mono-tabular tracking-[0.2em] uppercase text-indigo-300/90">
              Orbital Stack · Tools Explored
            </p>
            <h2 className="mt-2 font-display text-2xl sm:text-3xl font-semibold text-slate-100">
              My Technology Universe
            </h2>
            <p className="mt-1.5 text-sm text-slate-400 max-w-2xl">
              Technologies and creative tools I have explored while building projects and prototypes—presented honestly as areas of hands-on exploration rather than claims of expert-level mastery.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setOrbitPaused((p) => !p)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-200 bg-slate-800/70 border border-slate-700 rounded-lg hover:bg-slate-800 transition-colors cursor-pointer"
            >
              {orbitPaused ? (
                <>
                  <Play className="w-3.5 h-3.5 text-sky-300" aria-hidden="true" />
                  <span>Resume Orbit</span>
                </>
              ) : (
                <>
                  <Pause className="w-3.5 h-3.5 text-sky-300" aria-hidden="true" />
                  <span>Pause Orbit</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Category Filter Tabs */}
        <div
          role="group"
          aria-label="Filter technologies by category"
          className="flex flex-wrap items-center gap-1.5"
        >
          {categories.map((cat) => {
            const active = selectedCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'bg-sky-500/20 text-sky-200 border border-sky-400/35'
                    : 'bg-[#050a18] text-slate-400 border border-slate-800 hover:text-slate-200'
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          {/* Interactive Orbital System Visualizer (scales smoothly on phones) */}
          <div className="lg:col-span-7 relative h-[285px] sm:h-[420px] rounded-2xl border border-sky-300/12 bg-[#030611] overflow-hidden flex items-center justify-center">
            <div className="relative w-[360px] h-[360px] flex items-center justify-center scale-[0.72] sm:scale-100 shrink-0">
              {/* Core Sun */}
              <div className="w-16 h-16 rounded-full bg-gradient-to-br from-sky-300 via-blue-500 to-indigo-700 shadow-[0_0_40px_rgba(56,189,248,0.55)] flex items-center justify-center z-10 text-center px-1">
                <span className="font-display text-[9px] font-semibold tracking-wider text-slate-950 uppercase leading-tight">
                  Surarapu Nithin
                </span>
              </div>

              {/* Concentric Orbit Rings */}
              {[1, 2, 3].map((ring) => {
                const sizePx = ring === 1 ? 156 : ring === 2 ? 250 : 344;
              const ringTools = filteredTools.filter((t) => t.orbitRing === ring);
              const duration = ring === 1 ? 26 : ring === 2 ? 38 : 52;

              return (
                <div
                  key={ring}
                  className="absolute rounded-full border border-sky-400/15 pointer-events-none"
                  style={{
                    width: `${sizePx}px`,
                    height: `${sizePx}px`,
                    animation: orbitPaused
                      ? 'none'
                      : `spin ${duration}s linear infinite ${ring === 2 ? 'reverse' : ''}`,
                  }}
                >
                  {ringTools.map((tool) => {
                    const rad = (tool.angleDeg * Math.PI) / 180;
                    const r = sizePx / 2;
                    const x = r + Math.cos(rad) * r;
                    const y = r + Math.sin(rad) * r;
                    const isSelected = selectedTool.id === tool.id;

                    return (
                      <button
                        key={tool.id}
                        type="button"
                        onClick={() => setSelectedTool(tool)}
                        style={{
                          left: `${x}px`,
                          top: `${y}px`,
                          transform: 'translate(-50%, -50%)',
                          animation: orbitPaused
                            ? 'none'
                            : `spin ${duration}s linear infinite ${
                                ring === 2 ? 'normal' : 'reverse'
                              }`,
                        }}
                        className={`pointer-events-auto absolute px-2.5 py-1 rounded-lg text-[11px] font-medium transition-colors whitespace-nowrap cursor-pointer ${
                          isSelected
                            ? 'bg-sky-400 text-slate-950 shadow-[0_0_16px_rgba(56,189,248,0.8)]'
                            : 'bg-[#081024]/95 text-slate-200 border border-sky-300/25 hover:border-sky-300/60'
                        }`}
                      >
                        {tool.name}
                      </button>
                    );
                  })}
                </div>
              );
            })}
            </div>
          </div>

          {/* Right List & Selected Tool Readout */}
          <div className="lg:col-span-5 space-y-4">
            <div className="rounded-xl border border-sky-400/30 bg-[#060d20]/90 p-5 space-y-2">
              <div className="flex items-center gap-2 text-xs font-mono-tabular text-sky-300">
                <Compass className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Selected Orbit Node · Ring {selectedTool.orbitRing}</span>
              </div>
              <h3 className="font-display text-xl font-semibold text-slate-100">
                {selectedTool.name}
              </h3>
              <p className="text-xs text-slate-400">
                Category: {selectedTool.category} · Status: Explored through projects &amp; experiments
              </p>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {filteredTools.map((tool) => {
                const active = selectedTool.id === tool.id;
                return (
                  <button
                    key={tool.id}
                    type="button"
                    onClick={() => setSelectedTool(tool)}
                    className={`px-3 py-2 rounded-lg text-left text-xs font-medium border transition-colors cursor-pointer ${
                      active
                        ? 'border-sky-400/50 bg-sky-500/15 text-sky-200'
                        : 'border-slate-800 bg-[#050a18] text-slate-300 hover:border-sky-300/30'
                    }`}
                  >
                    <div className="truncate">{tool.name}</div>
                    <div className="text-[10px] text-slate-500 truncate mt-0.5">
                      {tool.category}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </motion.section>
  );
};
