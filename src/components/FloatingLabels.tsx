import React from 'react';
import type { FloatingCalloutAnchor, NavSection } from '../types/universe';

interface FloatingLabelsProps {
  anchors: FloatingCalloutAnchor[];
  visible: boolean;
  searchQuery: string;
  calloutRefs: React.MutableRefObject<Record<string, HTMLButtonElement | null>>;
  lineRefs: React.MutableRefObject<Record<string, SVGLineElement | null>>;
  dotRefs: React.MutableRefObject<Record<string, SVGCircleElement | null>>;
  onSelectAnchor: (anchor: FloatingCalloutAnchor) => void;
  onNavigate?: (section: NavSection) => void;
}

export const FloatingLabels: React.FC<FloatingLabelsProps> = ({
  anchors,
  visible,
  searchQuery,
  calloutRefs,
  lineRefs,
  dotRefs,
  onSelectAnchor,
}) => {
  const query = searchQuery.trim().toLowerCase();

  return (
    <div
      aria-hidden={!visible}
      className={`fixed inset-0 z-10 pointer-events-none transition-opacity duration-300 ${
        visible ? 'opacity-100' : 'opacity-0'
      }`}
    >
      {/* Crisp SVG leader lines connecting 3D brain/universe nodes to floating cards */}
      <svg className="w-full h-full overflow-visible">
        {anchors.map((anchor) => (
          <g key={anchor.id}>
            <line
              ref={(el) => {
                lineRefs.current[anchor.id] = el;
              }}
              x1="0"
              y1="0"
              x2="0"
              y2="0"
              stroke="rgba(186, 230, 253, 0.58)"
              strokeWidth="1"
              style={{ opacity: 0 }}
            />
            <circle
              ref={(el) => {
                dotRefs.current[anchor.id] = el;
              }}
              cx="0"
              cy="0"
              r="2.5"
              fill="#bae6fd"
              style={{ opacity: 0 }}
            />
          </g>
        ))}
      </svg>

      {/* Floating glass callout nodes */}
      {anchors.map((anchor) => {
        const isMatched =
          query.length > 0 &&
          (anchor.title.toLowerCase().includes(query) ||
            anchor.subtitle.toLowerCase().includes(query));

        return (
          <button
            key={anchor.id}
            ref={(el) => {
              calloutRefs.current[anchor.id] = el;
            }}
            type="button"
            tabIndex={visible ? 0 : -1}
            onClick={() => onSelectAnchor(anchor)}
            style={{ opacity: 0 }}
            className={`fixed top-0 left-0 max-w-[144px] sm:max-w-[196px] px-2 sm:px-2.5 py-1 rounded-md text-left transition-colors duration-200 cursor-pointer backdrop-blur-sm ${
              isMatched
                ? 'bg-sky-500/25 border border-sky-300/70 shadow-[0_0_20px_rgba(56,189,248,0.35)]'
                : 'bg-[#020612]/55 border border-sky-300/20 hover:border-sky-300/50'
            }`}
          >
            <div className="text-[10px] sm:text-[11px] font-medium leading-tight text-slate-100 truncate">
              {anchor.title}
            </div>
            <div className="text-[8.5px] sm:text-[9.5px] leading-tight font-mono-tabular text-sky-200/80 truncate">
              {anchor.subtitle}
            </div>
          </button>
        );
      })}
    </div>
  );
};
