import { useCallback, useEffect, useState } from 'react';
import { cosmicAudio } from './audio/cosmicAudio';
import { CapabilitiesSection } from './components/CapabilitiesSection';
import { CelestialInspector } from './components/CelestialInspector';
import { CosmosDock } from './components/CosmosDock';
import { EnquirySection } from './components/EnquirySection';
import { Footer } from './components/Footer';
import { HeroSection } from './components/HeroSection';
import { Navbar } from './components/Navbar';
import { PackagesSection } from './components/PackagesSection';
import { SpaceCanvas } from './components/SpaceCanvas';
import { WorkSection } from './components/WorkSection';
import { PricingPackage, WaypointId } from './data/studioData';

export default function App() {
  const [activeWaypoint, setActiveWaypoint] = useState<WaypointId>('singularity');
  const [inspectedId, setInspectedId] = useState<WaypointId | null>(null);
  const [audioEnabled, setAudioEnabled] = useState(false);
  const [gravityStrength, setGravityStrength] = useState(1.0);
  const [orbitPaused, setOrbitPaused] = useState(false);
  const [uiHoverPulse, setUiHoverPulse] = useState(0);

  const [selectedPackageId, setSelectedPackageId] = useState<string>('growth-3d');
  const [selectedAddonIds, setSelectedAddonIds] = useState<string[]>(['audio']);

  useEffect(() => {
    return () => {
      cosmicAudio.dispose();
    };
  }, []);

  const handleToggleAudio = useCallback(() => {
    const next = cosmicAudio.toggleAmbient();
    setAudioEnabled(next);
    if (next) {
      cosmicAudio.playGravitationalChime(2);
    }
  }, []);

  const handleSelectWaypoint = useCallback((id: WaypointId) => {
    setActiveWaypoint(id);
    setInspectedId(id);
    const chimeIndex = id === 'singularity' ? 0 : id === 'forge' ? 1 : id === 'ice' ? 2 : 3;
    cosmicAudio.playGravitationalChime(chimeIndex);
  }, []);

  const handleHoverCelestial = useCallback((id: WaypointId | null) => {
    if (id) {
      setInspectedId(id);
      cosmicAudio.playGravitationalChime(id === 'singularity' ? 0 : id === 'forge' ? 2 : 4);
    }
  }, []);

  const handleTriggerPulse = useCallback(() => {
    setUiHoverPulse((prev) => prev + 1);
  }, []);

  const handleSelectPackage = useCallback((pkg: PricingPackage) => {
    setSelectedPackageId(pkg.id);
    cosmicAudio.playGravitationalChime(3);
  }, []);

  const handleToggleAddon = useCallback((addonId: string) => {
    setSelectedAddonIds((prev) =>
      prev.includes(addonId) ? prev.filter((id) => id !== addonId) : [...prev, addonId],
    );
  }, []);

  return (
    <div className="relative min-h-screen bg-[#050814] text-slate-100">
      <SpaceCanvas
        activeWaypoint={activeWaypoint}
        gravityStrength={gravityStrength}
        orbitPaused={orbitPaused}
        uiHoverPulse={uiHoverPulse}
        onSelectWaypoint={handleSelectWaypoint}
        onHoverCelestial={handleHoverCelestial}
      />

      <Navbar />

      <CelestialInspector
        inspectedId={inspectedId}
        onClose={() => setInspectedId(null)}
        onFocusWaypoint={handleSelectWaypoint}
      />

      <main>
        <HeroSection
          onFocusCosmos={handleSelectWaypoint}
          onTriggerPulse={handleTriggerPulse}
        />
        <CapabilitiesSection onTriggerPulse={handleTriggerPulse} />
        <WorkSection
          onFocusWaypoint={handleSelectWaypoint}
          onTriggerPulse={handleTriggerPulse}
        />
        <PackagesSection
          selectedPackageId={selectedPackageId}
          selectedAddonIds={selectedAddonIds}
          onSelectPackage={handleSelectPackage}
          onToggleAddon={handleToggleAddon}
          onTriggerPulse={handleTriggerPulse}
        />
        <EnquirySection
          selectedPackageId={selectedPackageId}
          selectedAddonIds={selectedAddonIds}
          onChangePackageId={setSelectedPackageId}
        />
      </main>

      <Footer />

      <CosmosDock
        activeWaypoint={activeWaypoint}
        onSelectWaypoint={handleSelectWaypoint}
        audioEnabled={audioEnabled}
        onToggleAudio={handleToggleAudio}
        gravityStrength={gravityStrength}
        onToggleGravity={() => setGravityStrength((g) => (g > 1.2 ? 1.0 : 1.9))}
        orbitPaused={orbitPaused}
        onToggleOrbit={() => setOrbitPaused((p) => !p)}
      />
    </div>
  );
}
