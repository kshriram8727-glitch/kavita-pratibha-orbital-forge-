import { ArrowRight, Compass } from 'lucide-react';
import { WaypointId } from '../data/studioData';

interface HeroSectionProps {
  onFocusCosmos: (id: WaypointId) => void;
  onTriggerPulse: () => void;
}

export function HeroSection({ onFocusCosmos, onTriggerPulse }: HeroSectionProps) {
  return (
    <section
      id="cosmos"
      className="relative z-10 min-h-screen flex items-center pt-20 pb-24 px-6"
    >
      <div className="max-w-6xl mx-auto w-full grid lg:grid-cols-12 gap-10 items-center">
        <div className="lg:col-span-7 max-w-2xl">
          <p className="text-xs font-medium text-slate-400 tracking-wide mb-4">
            Three.js WebGL Studio · Starting at ₹14,999 · 7–21 Day Launch
          </p>

          <h1
            className="font-display font-bold tracking-tight text-slate-50 leading-[1.08] mb-6"
            style={{ fontSize: 'clamp(2.4rem, 4.5vw, 4rem)', textWrap: 'balance' }}
          >
            Interactive 3D web experiences engineered to convert.
          </h1>

          <p className="text-base sm:text-lg text-slate-300 leading-relaxed max-w-xl mb-8">
            Orbital Forge designs and builds spatial business websites, real-time Three.js scenes,
            and conversion-focused digital flagships with transparent INR pricing and direct
            WhatsApp onboarding.
          </p>

          <div className="flex flex-wrap items-center gap-4">
            <a
              href="#packages"
              onMouseEnter={onTriggerPulse}
              className="inline-flex items-center gap-2 px-6 py-3.5 text-sm font-semibold text-slate-950 bg-amber-500 hover:bg-amber-400 rounded-lg transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300"
            >
              <span>View INR Packages</span>
              <ArrowRight className="w-4 h-4" />
            </a>

            <button
              type="button"
              onClick={() => {
                onTriggerPulse();
                onFocusCosmos('singularity');
              }}
              onMouseEnter={onTriggerPulse}
              className="inline-flex items-center gap-2 px-5 py-3.5 text-sm font-medium text-slate-200 hover:text-amber-300 bg-[#0B1022]/85 border border-white/15 hover:border-amber-500/40 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Compass className="w-4 h-4 text-amber-400" />
              <span>Inspect 3D Singularity</span>
            </button>
          </div>
        </div>

        {/* Right side intentionally left open so the 3D Orbital Singularity, Lensing Halo & Relay Probe command full unobstructed focal presence */}
        <div className="hidden lg:block lg:col-span-5" aria-hidden="true" />
      </div>
    </section>
  );
}
