import { X } from 'lucide-react';
import { CELESTIAL_WAYPOINTS, WaypointId } from '../data/studioData';

interface CelestialInspectorProps {
  inspectedId: WaypointId | null;
  onClose: () => void;
  onFocusWaypoint: (id: WaypointId) => void;
}

export function CelestialInspector({
  inspectedId,
  onClose,
  onFocusWaypoint,
}: CelestialInspectorProps) {
  if (!inspectedId) return null;
  const info = CELESTIAL_WAYPOINTS.find((w) => w.id === inspectedId);
  if (!info) return null;

  return (
    <aside
      data-ui-interactive="true"
      aria-label="Celestial body details"
      className="fixed top-20 right-6 z-20 w-72 bg-[#0B1022]/95 border border-white/10 rounded-xl p-4 shadow-xl hidden lg:block"
    >
      <div className="flex items-start justify-between gap-3 mb-2">
        <div>
          <p className="text-xs font-mono text-amber-400 tabular-nums">
            {info.distance} · {info.mass}
          </p>
          <h3 className="font-display text-base font-semibold text-slate-100 mt-0.5">
            {info.name}
          </h3>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close celestial inspector"
          className="p-1 text-slate-400 hover:text-slate-100 rounded-md transition-colors cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
      <p className="text-xs text-slate-300 leading-relaxed mb-3">{info.description}</p>
      <button
        type="button"
        onClick={() => onFocusWaypoint(info.id)}
        className="w-full py-2 px-3 text-xs font-semibold text-slate-950 bg-amber-500 hover:bg-amber-400 rounded-lg transition-colors cursor-pointer"
      >
        Focus Camera Here
      </button>
    </aside>
  );
}
