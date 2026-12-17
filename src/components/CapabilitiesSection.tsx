import { CAPABILITIES } from '../data/studioData';

interface CapabilitiesSectionProps {
  onTriggerPulse: () => void;
}

export function CapabilitiesSection({ onTriggerPulse }: CapabilitiesSectionProps) {
  return (
    <section id="capabilities" className="relative z-10 py-24 px-6 border-t border-white/10">
      <div className="max-w-6xl mx-auto">
        <div className="max-w-2xl mb-14">
          <p className="text-xs font-medium text-amber-400 mb-3">Engineering &amp; Craft</p>
          <h2
            className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-slate-50 mb-4"
            style={{ textWrap: 'balance' }}
          >
            Spatial depth paired with measurable business clarity.
          </h2>
          <p className="text-base text-slate-300 leading-relaxed">
            Every build combines lightweight procedural 3D graphics with crisp semantic typography,
            so visitors stay engaged without sacrificing page speed or search visibility.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {CAPABILITIES.map((item) => (
            <article
              key={item.number}
              onMouseEnter={onTriggerPulse}
              className={`${
                item.span === 'wide' ? 'md:col-span-2' : 'md:col-span-1'
              } bg-[#0B1022]/88 border border-white/10 hover:border-amber-500/35 rounded-xl p-7 transition-colors`}
            >
              <div className="flex items-baseline justify-between gap-4 mb-4">
                <h3 className="font-display text-xl font-semibold text-slate-100">
                  {item.number} {item.title}
                </h3>
              </div>

              <p className="text-sm sm:text-base text-slate-300 leading-relaxed mb-6">
                {item.summary}
              </p>

              <p className="text-xs font-mono text-slate-400 pt-4 border-t border-white/10">
                {item.deliverable}
              </p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
