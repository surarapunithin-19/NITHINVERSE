import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { ExternalLink, FolderGit2, Orbit, X } from 'lucide-react';
import { PROJECTS_UNIVERSE } from '../../data/nithinData';
import type { ProjectItem } from '../../types/universe';

interface ProjectsSectionProps {
  initialProjectId?: string | null;
}

export const ProjectsSection: React.FC<ProjectsSectionProps> = ({
  initialProjectId,
}) => {
  const [selectedProject, setSelectedProject] = useState<ProjectItem>(
    () =>
      PROJECTS_UNIVERSE.find((p) => p.id === initialProjectId) ||
      PROJECTS_UNIVERSE[0],
  );
  const [statusFilter, setStatusFilter] = useState<string>('All');
  const [detailOpen, setDetailOpen] = useState<boolean>(Boolean(initialProjectId));

  useEffect(() => {
    if (initialProjectId) {
      const match = PROJECTS_UNIVERSE.find((p) => p.id === initialProjectId);
      if (match) {
        setSelectedProject(match);
        setDetailOpen(true);
      }
    }
  }, [initialProjectId]);

  const statuses = ['All', 'In Development', 'Prototype', 'Hackathon Build', 'Concept'];
  const visibleProjects =
    statusFilter === 'All'
      ? PROJECTS_UNIVERSE
      : PROJECTS_UNIVERSE.filter((p) => p.status === statusFilter);

  return (
    <motion.section
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 12 }}
      transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
      aria-labelledby="projects-heading"
      className="mx-auto max-w-6xl px-3 sm:px-8 pt-20 sm:pt-24 pb-20 sm:pb-32"
    >
      <div className="cosmic-panel rounded-2xl p-5 sm:p-10 space-y-6 sm:space-y-8">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-sky-300/10 pb-6">
          <div>
            <p className="text-xs font-mono-tabular tracking-[0.2em] uppercase text-sky-300/90">
              Andromeda · Project Worlds
            </p>
            <h1
              id="projects-heading"
              className="mt-2 font-display text-2xl sm:text-4xl font-semibold tracking-tight text-slate-100"
            >
              My Project Universe
            </h1>
            <p className="mt-2 text-sm text-slate-400 max-w-2xl">
              Eight concepts, prototypes, and hackathon builds—each orbiting with its own identity.
            </p>
          </div>

          {/* Interactive Status Filter */}
          <div
            role="group"
            aria-label="Filter projects by development status"
            className="flex flex-wrap items-center gap-1 p-1 rounded-xl bg-[#050916] border border-slate-800/80"
          >
            {statuses.map((st) => {
              const active = statusFilter === st;
              return (
                <button
                  key={st}
                  type="button"
                  onClick={() => setStatusFilter(st)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'bg-sky-500/20 text-sky-200 border border-sky-400/30'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  {st}
                </button>
              );
            })}
          </div>
        </div>

        {/* Interactive Orbital Planet Selector */}
        <div className="border-b border-sky-300/10 pb-6">
          <div className="flex items-center justify-between gap-4 mb-4">
            <div className="flex items-center gap-2 text-xs font-medium text-sky-200">
              <Orbit className="w-4 h-4 text-sky-400" aria-hidden="true" />
              <span>Orbital Planet Selector — Click any world to inspect</span>
            </div>
            <span className="text-xs font-mono-tabular text-slate-400">
              {selectedProject.name}
            </span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-2.5">
            {PROJECTS_UNIVERSE.map((proj) => {
              const isSelected = selectedProject.id === proj.id;
              return (
                <button
                  key={proj.id}
                  type="button"
                  onClick={() => {
                    setSelectedProject(proj);
                    setDetailOpen(true);
                  }}
                  className={`group flex flex-col items-center gap-2.5 p-3 rounded-xl border transition-all cursor-pointer ${
                    isSelected
                      ? 'border-sky-400/50 bg-sky-500/15'
                      : 'border-slate-800/80 bg-[#060b1a]/70 hover:border-sky-400/30'
                  }`}
                >
                  <div className="relative flex items-center justify-center w-12 h-12">
                    {proj.hasRing && (
                      <span
                        aria-hidden="true"
                        className="absolute w-14 h-4 rounded-full border border-sky-300/45 -rotate-12"
                      />
                    )}
                    <span
                      aria-hidden="true"
                      className="w-8 h-8 rounded-full shadow-lg transition-transform duration-200 group-hover:scale-110"
                      style={{
                        background: `radial-gradient(circle at 32% 30%, #f8fafc 0%, ${proj.planetColor} 45%, #071024 100%)`,
                        boxShadow: isSelected
                          ? `0 0 22px ${proj.planetColor}66`
                          : `0 0 12px ${proj.planetColor}33`,
                      }}
                    />
                  </div>
                  <span className="text-[11px] font-medium text-center text-slate-200 leading-tight line-clamp-2">
                    {proj.name}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Project Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {visibleProjects.map((proj) => {
            const isSelected = selectedProject.id === proj.id;
            const hasLinks = Boolean(proj.githubUrl || proj.liveDemoUrl);

            return (
              <article
                key={proj.id}
                className={`rounded-2xl border p-5 sm:p-6 transition-colors flex flex-col justify-between gap-4 ${
                  isSelected
                    ? 'border-sky-400/40 bg-[#070e22]/90'
                    : 'border-slate-800/90 bg-[#050a18]/85 hover:border-sky-300/25'
                }`}
              >
                <div className="space-y-3">
                  {/* Card header: Clean metadata with separator, no pill sandwich */}
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <span
                        aria-hidden="true"
                        className="w-5 h-5 rounded-full shrink-0"
                        style={{
                          background: `radial-gradient(circle at 30% 30%, #ffffff 0%, ${proj.planetColor} 55%, #081226 100%)`,
                        }}
                      />
                      <h2 className="font-display text-lg font-semibold text-slate-100">
                        {proj.name}
                      </h2>
                    </div>
                    <span className="text-xs font-mono-tabular text-sky-300/90 whitespace-nowrap shrink-0">
                      {proj.status}
                    </span>
                  </div>

                  <p className="text-sm leading-relaxed text-slate-300/90">
                    {proj.description}
                  </p>

                  {/* Clean unboxed tech stack */}
                  <div className="text-xs font-mono-tabular text-slate-400">
                    {proj.stack.join(' · ')}
                  </div>

                  {/* Screenshot rendered only when real content exists */}
                  {proj.screenshotUrl && (
                    <div className="rounded-xl border border-slate-800/90 bg-[#030611] overflow-hidden">
                      <img
                        src={proj.screenshotUrl}
                        alt={`${proj.name} preview`}
                        referrerPolicy="no-referrer"
                        className="w-full h-36 object-cover"
                      />
                    </div>
                  )}
                </div>

                {/* Footer: show GitHub/demo links only when real URLs exist */}
                <div className="pt-3 border-t border-slate-800/80 flex flex-wrap items-center justify-between gap-2 text-xs">
                  {hasLinks ? (
                    <div className="flex flex-wrap items-center gap-3 text-slate-300">
                      {proj.githubUrl && (
                        <a
                          href={proj.githubUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 hover:text-sky-300 transition-colors"
                        >
                          <FolderGit2 className="w-3.5 h-3.5 text-sky-400" aria-hidden="true" />
                          <span>GitHub</span>
                        </a>
                      )}
                      {proj.githubUrl && proj.liveDemoUrl && (
                        <span aria-hidden="true" className="text-slate-600">
                          ·
                        </span>
                      )}
                      {proj.liveDemoUrl && (
                        <a
                          href={proj.liveDemoUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 hover:text-sky-300 transition-colors"
                        >
                          <ExternalLink className="w-3.5 h-3.5 text-indigo-400" aria-hidden="true" />
                          <span>Live Demo</span>
                        </a>
                      )}
                    </div>
                  ) : (
                    <span className="text-slate-400">{proj.tagline}</span>
                  )}

                  <button
                    type="button"
                    onClick={() => {
                      setSelectedProject(proj);
                      setDetailOpen(true);
                    }}
                    className="px-3 py-1.5 text-xs font-medium text-sky-200 bg-sky-500/15 border border-sky-400/25 rounded-lg hover:bg-sky-500/25 transition-colors cursor-pointer shrink-0"
                  >
                    Inspect Planet
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      </div>

      {/* Project Planet Inspector Dialog */}
      {detailOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="project-detail-title"
        >
          <div className="cosmic-panel w-full max-w-2xl rounded-2xl p-6 text-slate-200 max-h-[90vh] overflow-y-auto cosmic-scroll space-y-5">
            <div className="flex items-start justify-between gap-4 pb-4 border-b border-sky-300/10">
              <div className="flex items-center gap-3.5">
                <span
                  aria-hidden="true"
                  className="w-9 h-9 rounded-full shrink-0"
                  style={{
                    background: `radial-gradient(circle at 30% 30%, #ffffff 0%, ${selectedProject.planetColor} 50%, #071024 100%)`,
                    boxShadow: `0 0 24px ${selectedProject.planetColor}55`,
                  }}
                />
                <div>
                  <h2
                    id="project-detail-title"
                    className="font-display text-xl font-semibold text-slate-100"
                  >
                    {selectedProject.name}
                  </h2>
                  <p className="text-xs text-sky-300/90 mt-0.5">
                    {selectedProject.status} · {selectedProject.tagline}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setDetailOpen(false)}
                aria-label="Close project details"
                className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800/60 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <p className="text-sm leading-relaxed text-slate-300">
              {selectedProject.description}
            </p>

            <div>
              <div className="text-xs font-medium text-slate-400 mb-1.5">
                Technology Stack
              </div>
              <div className="text-sm font-mono-tabular text-sky-200">
                {selectedProject.stack.join(' · ')}
              </div>
            </div>

            {selectedProject.screenshotUrl && (
              <div className="rounded-xl border border-slate-800 bg-[#040815] overflow-hidden">
                <img
                  src={selectedProject.screenshotUrl}
                  alt={`${selectedProject.name} screenshot`}
                  referrerPolicy="no-referrer"
                  className="w-full max-h-60 object-cover"
                />
              </div>
            )}

            {(selectedProject.githubUrl || selectedProject.liveDemoUrl) && (
              <div className="flex flex-wrap items-center gap-3 pt-2 border-t border-slate-800/80 text-xs">
                {selectedProject.githubUrl && (
                  <a
                    href={selectedProject.githubUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg border border-slate-700 bg-[#050a18] text-slate-100 hover:border-sky-400/40 transition-colors"
                  >
                    <FolderGit2 className="w-3.5 h-3.5 text-sky-400" aria-hidden="true" />
                    <span>View on GitHub</span>
                  </a>
                )}
                {selectedProject.liveDemoUrl && (
                  <a
                    href={selectedProject.liveDemoUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg border border-sky-400/30 bg-sky-500/15 text-sky-100 hover:bg-sky-500/25 transition-colors"
                  >
                    <ExternalLink className="w-3.5 h-3.5 text-sky-300" aria-hidden="true" />
                    <span>Open Live Demo</span>
                  </a>
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </motion.section>
  );
};
