import { ChevronDown, ChevronUp, Pause, Play, Sparkles, Volume2, VolumeX } from 'lucide-react';
import { useEffect, useState } from 'react';
import { CELESTIAL_WAYPOINTS, WaypointId } from '../data/studioData';

interface CosmosDockProps {
  activeWaypoint: WaypointId;
  onSelectWaypoint: (id: WaypointId) => void;
  audioEnabled: boolean;
  onToggleAudio: () => void;
  gravityStrength: number;
  onToggleGravity: () => void;
  orbitPaused: boolean;
  onToggleOrbit: () => void;
}

export function CosmosDock({
  activeWaypoint,
  onSelectWaypoint,
  audioEnabled,
  onToggleAudio,
  gravityStrength,
  onToggleGravity,
  orbitPaused,
  onToggleOrbit,
}: CosmosDockProps) {
  const [collapsed, setCollapsed] = useState(false);

  useEffect(() => {
    if (window.innerWidth < 768) {
      setCollapsed(true);
    }
  }, []);

  return (
    <div
      data-ui-interactive="true"
      className="fixed bottom-4 left-1/2 -translate-x-1/2 z-30 flex flex-col items-center max-w-[94vw]"
    >
      <button
        type="button"
        onClick={() => setCollapsed((prev) => !prev)}
        className="mb-1.5 inline-flex items-center gap-1.5 px-3 py-1 text-xs font-medium text-slate-300 hover:text-amber-300 bg-[#0B1022]/95 border border-white/10 rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        aria-expanded={!collapsed}
      >
        {collapsed ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
        <span>{collapsed ? 'Show 3D Controls' : 'Hide Controls'}</span>
      </button>

      {!collapsed && (
        <div className="bg-[#0B1022]/95 border border-white/10 rounded-xl p-1.5 flex flex-wrap items-center justify-center gap-1.5 shadow-2xl">
          <div className="flex items-center gap-1 bg-white/[0.04] p-1 rounded-lg">
            {CELESTIAL_WAYPOINTS.map((wp) => {
              const active = activeWaypoint === wp.id;
              return (
                <button
                  key={wp.id}
                  type="button"
                  onClick={() => onSelectWaypoint(wp.id)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'bg-amber-500 text-slate-950 font-semibold'
                      : 'text-slate-300 hover:text-white hover:bg-white/[0.06]'
                  }`}
                >
                  {wp.id === 'singularity'
                    ? 'Singularity'
                    : wp.id === 'forge'
                      ? 'Forge'
                      : wp.id === 'ice'
                        ? 'Cryo'
                        : 'Orbit'}
                </button>
              );
            })}
          </div>

          <div className="h-5 w-px bg-white/10 hidden sm:block" aria-hidden="true" />

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={onToggleAudio}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                audioEnabled
                  ? 'border-amber-500/40 bg-amber-500/15 text-amber-300'
                  : 'border-white/10 bg-white/[0.03] text-slate-300 hover:text-white'
              }`}
            >
              {audioEnabled ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
              <span>{audioEnabled ? 'Audio On' : 'Audio Off'}</span>
            </button>

            <button
              type="button"
              onClick={onToggleGravity}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                gravityStrength > 1.2
                  ? 'border-amber-500/40 bg-amber-500/15 text-amber-300'
                  : 'border-white/10 bg-white/[0.03] text-slate-300 hover:text-white'
              }`}
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>{gravityStrength > 1.2 ? 'Gravity: Strong' : 'Gravity: Subtle'}</span>
            </button>

            <button
              type="button"
              onClick={onToggleOrbit}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border border-white/10 bg-white/[0.03] text-slate-300 hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {orbitPaused ? <Play className="w-3.5 h-3.5" /> : <Pause className="w-3.5 h-3.5" />}
              <span>{orbitPaused ? 'Resume' : 'Pause'}</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
