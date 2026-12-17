import { ArrowUpRight, Compass, X } from 'lucide-react';
import { useState } from 'react';
import { CASE_STUDIES, CaseStudy, WaypointId } from '../data/studioData';

interface WorkSectionProps {
  onFocusWaypoint: (id: WaypointId) => void;
  onTriggerPulse: () => void;
}

export function WorkSection({ onFocusWaypoint, onTriggerPulse }: WorkSectionProps) {
  const [selectedStudy, setSelectedStudy] = useState<CaseStudy | null>(null);

  return (
    <section id="work" className="relative z-10 py-24 px-6 border-t border-white/10">
      <div className="max-w-6xl mx-auto">
        <div className="max-w-2xl mb-14">
          <p className="text-xs font-medium text-amber-400 mb-3">Selected Launches</p>
          <h2
            className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-slate-50 mb-4"
            style={{ textWrap: 'balance' }}
          >
            Proof built around concrete commercial outcomes.
          </h2>
          <p className="text-base text-slate-300 leading-relaxed">
            Each launch pairs custom 3D visualization with disciplined conversion funnels. Select
            any engagement to inspect its technical architecture or align the 3D scene.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {CASE_STUDIES.map((study) => (
            <article
              key={study.id}
              onMouseEnter={onTriggerPulse}
              className="bg-[#0B1022]/88 border border-white/10 hover:border-amber-500/35 rounded-xl p-7 flex flex-col justify-between transition-colors"
            >
              <div>
                <p className="text-xs text-slate-400 mb-2">
                  {study.sector} <span aria-hidden="true">·</span> {study.year}
                </p>
                <h3 className="font-display text-xl font-semibold text-slate-100 mb-3">
                  {study.client}
                </h3>
                <p className="font-mono text-sm font-semibold text-amber-400 tabular-nums mb-4">
                  {study.headlineMetric}
                </p>
                <p className="text-sm text-slate-300 leading-relaxed mb-6">{study.summary}</p>
              </div>

              <div className="pt-4 border-t border-white/10 flex items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={() => {
                    onTriggerPulse();
                    setSelectedStudy(study);
                  }}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-100 hover:text-amber-300 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <span>Inspect Architecture</span>
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </button>

                <button
                  type="button"
                  onClick={() => {
                    onTriggerPulse();
                    onFocusWaypoint(study.waypoint);
                  }}
                  className="inline-flex items-center gap-1 text-xs text-slate-400 hover:text-amber-300 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Compass className="w-3.5 h-3.5" />
                  <span>Focus 3D</span>
                </button>
              </div>
            </article>
          ))}
        </div>
      </div>

      {selectedStudy && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="case-study-dialog-title"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#050814]/85"
          onClick={() => setSelectedStudy(null)}
        >
          <div
            data-ui-interactive="true"
            className="w-full max-w-xl bg-[#0B1022] border border-white/15 rounded-xl p-7 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4 mb-5">
              <div>
                <p className="text-xs text-slate-400 mb-1">
                  {selectedStudy.sector} · {selectedStudy.year}
                </p>
                <h3
                  id="case-study-dialog-title"
                  className="font-display text-2xl font-bold text-slate-50"
                >
                  {selectedStudy.client}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedStudy(null)}
                aria-label="Close case study breakdown"
                className="p-1.5 text-slate-400 hover:text-slate-100 rounded-lg transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <p className="font-mono text-sm font-semibold text-amber-400 tabular-nums mb-6">
              {selectedStudy.headlineMetric}
            </p>

            <div className="space-y-4 text-sm text-slate-300 leading-relaxed mb-6">
              <div>
                <h4 className="text-xs font-semibold text-slate-200 mb-1">Challenge</h4>
                <p>{selectedStudy.challenge}</p>
              </div>
              <div>
                <h4 className="text-xs font-semibold text-slate-200 mb-1">Engineering Solution</h4>
                <p>{selectedStudy.solution}</p>
              </div>
              <div>
                <h4 className="text-xs font-semibold text-slate-200 mb-1">Deliverables</h4>
                <p className="text-xs font-mono text-slate-400">
                  {selectedStudy.deliverables.join(' · ')}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-end gap-3 pt-4 border-t border-white/10">
              <button
                type="button"
                onClick={() => {
                  onFocusWaypoint(selectedStudy.waypoint);
                  setSelectedStudy(null);
                }}
                className="px-4 py-2 text-xs font-medium text-slate-200 hover:text-amber-300 border border-white/15 rounded-lg transition-colors cursor-pointer"
              >
                View Related 3D Scene
              </button>
              <a
                href="#enquire"
                onClick={() => setSelectedStudy(null)}
                className="px-4 py-2 text-xs font-semibold text-slate-950 bg-amber-500 hover:bg-amber-400 rounded-lg transition-colors"
              >
                Request Similar Build
              </a>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
