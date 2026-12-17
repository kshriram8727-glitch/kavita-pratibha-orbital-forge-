import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { WaypointId } from '../data/studioData';
import { buildCelestialSystem } from '../three/celestialBodies';

interface SpaceCanvasProps {
  activeWaypoint: WaypointId;
  gravityStrength: number;
  orbitPaused: boolean;
  uiHoverPulse: number;
  onSelectWaypoint: (id: WaypointId) => void;
  onHoverCelestial: (id: WaypointId | null) => void;
}

const WAYPOINT_TARGETS: Record<WaypointId, { camPos: [number, number, number]; lookAt: [number, number, number] }> = {
  singularity: { camPos: [0.25, 0.25, 6.2], lookAt: [1.55, 0.1, -1.0] },
  forge: { camPos: [-0.8, -6.9, 3.6], lookAt: [-2.8, -7.2, -3.2] },
  ice: { camPos: [0.8, -14.4, 4.4], lookAt: [2.7, -14.8, -2.8] },
  orbit: { camPos: [0.0, -4.5, 13.5], lookAt: [0.0, -6.0, -2.5] },
};

// Pre-allocated math helpers outside render loop (zero GC)
const _camTargetPos = new THREE.Vector3();
const _lookTarget = new THREE.Vector3();
const _currentLook = new THREE.Vector3(1.55, 0.1, -1.0);
const _pointerNdc = new THREE.Vector2(0, 0);
const _raycaster = new THREE.Raycaster();

export function SpaceCanvas({
  activeWaypoint,
  gravityStrength,
  orbitPaused,
  uiHoverPulse,
  onSelectWaypoint,
  onHoverCelestial,
}: SpaceCanvasProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [webglFallback, setWebglFallback] = useState(false);

  // Mutable refs so React UI updates never tear down WebGLRenderer
  const stateRef = useRef({
    activeWaypoint,
    gravityStrength,
    orbitPaused,
    uiHoverPulse,
    scrollProgress: 0,
    manualWaypointActive: false,
    hoveredId: null as WaypointId | null,
    pointerX: 0,
    pointerY: 0,
    hoverPulseValue: 0,
  });

  useEffect(() => {
    stateRef.current.gravityStrength = gravityStrength;
  }, [gravityStrength]);

  useEffect(() => {
    stateRef.current.orbitPaused = orbitPaused;
  }, [orbitPaused]);

  useEffect(() => {
    if (uiHoverPulse > 0) {
      stateRef.current.hoverPulseValue = 1.0;
    }
  }, [uiHoverPulse]);

  useEffect(() => {
    stateRef.current.activeWaypoint = activeWaypoint;
    if (activeWaypoint !== 'singularity') {
      stateRef.current.manualWaypointActive = true;
    }
  }, [activeWaypoint]);

  const callbacksRef = useRef({ onSelectWaypoint, onHoverCelestial });
  callbacksRef.current = { onSelectWaypoint, onHoverCelestial };

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const prefersReducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    // Software WebGL probe
    const isSoftwareGl = (() => {
      try {
        const testCanvas = document.createElement('canvas');
        const gl = testCanvas.getContext('webgl2') || testCanvas.getContext('webgl');
        if (!gl) return true;
        const ext = gl.getExtension('WEBGL_debug_renderer_info');
        const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
        const gpu = String(gl.getParameter(param));
        gl.getExtension('WEBGL_lose_context')?.loseContext();
        return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
      } catch {
        return true;
      }
    })();

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        powerPreference: 'high-performance',
        alpha: false,
      });
    } catch {
      setWebglFallback(true);
      return;
    }

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.12;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setClearColor(0x050814, 1);

    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x050814);
    scene.fog = new THREE.FogExp2(0x050814, 0.022);

    const camera = new THREE.PerspectiveCamera(48, window.innerWidth / window.innerHeight, 0.1, 150);
    camera.position.set(0.25, 0.25, 6.2);
    camera.lookAt(_currentLook);

    // Mandatory studio environment reflection map
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const envTex = pmremGenerator.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTex;
    pmremGenerator.dispose();

    // Warm/cool 3-point cosmic lighting rig
    const hemiLight = new THREE.HemisphereLight(0x93c5fd, 0x0f172a, 0.85);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xfde68a, 2.4);
    keyLight.position.set(6, 5, 7);
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0x60a5fa, 1.35);
    rimLight.position.set(-7, -2, -6);
    scene.add(rimLight);

    const maxAnisotropy = renderer.capabilities.getMaxAnisotropy();
    const rig = buildCelestialSystem(maxAnisotropy);
    scene.add(rig.root);

    _raycaster.layers.set(1);

    if (!isSoftwareGl) {
      try {
        renderer.compile(scene, camera);
      } catch {
        // Fallback safely if shader pre-compile encounters driver quirks
      }
    }

    const handleContextLost = (e: Event) => {
      e.preventDefault();
      setWebglFallback(true);
    };
    const handleContextRestored = () => {
      setWebglFallback(false);
    };
    renderer.domElement.addEventListener('webglcontextlost', handleContextLost);
    renderer.domElement.addEventListener('webglcontextrestored', handleContextRestored);

    const handleScroll = () => {
      const docHeight = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      stateRef.current.scrollProgress = THREE.MathUtils.clamp(window.scrollY / docHeight, 0, 1);
      stateRef.current.manualWaypointActive = false;
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();

    let lastRaycastTime = 0;
    const handlePointerMove = (e: PointerEvent) => {
      const nx = (e.clientX / window.innerWidth) * 2 - 1;
      const ny = -(e.clientY / window.innerHeight) * 2 + 1;
      stateRef.current.pointerX = nx;
      stateRef.current.pointerY = ny;

      const now = performance.now();
      if (now - lastRaycastTime < 65) return;
      lastRaycastTime = now;

      _pointerNdc.set(nx, ny);
      _raycaster.setFromCamera(_pointerNdc, camera);
      const hits = _raycaster.intersectObjects(rig.raycastTargets, false);
      const hitId = hits.length > 0 ? (hits[0].object.userData.waypoint as WaypointId) : null;
      if (hitId !== stateRef.current.hoveredId) {
        stateRef.current.hoveredId = hitId;
        callbacksRef.current.onHoverCelestial(hitId);
      }
    };
    window.addEventListener('pointermove', handlePointerMove, { passive: true });

    const handleCanvasClick = (e: MouseEvent) => {
      // Only trigger 3D click if clicking outside interactive UI cards/buttons
      const target = e.target as HTMLElement | null;
      if (target && target.closest('button, a, input, textarea, select, [data-ui-interactive="true"]')) {
        return;
      }
      _pointerNdc.set((e.clientX / window.innerWidth) * 2 - 1, -(e.clientY / window.innerHeight) * 2 + 1);
      _raycaster.setFromCamera(_pointerNdc, camera);
      const hits = _raycaster.intersectObjects(rig.raycastTargets, false);
      if (hits.length > 0) {
        const hitId = hits[0].object.userData.waypoint as WaypointId;
        stateRef.current.manualWaypointActive = true;
        stateRef.current.activeWaypoint = hitId;
        callbacksRef.current.onSelectWaypoint(hitId);
      }
    };
    window.addEventListener('click', handleCanvasClick);

    const handleResize = () => {
      const w = window.innerWidth;
      const h = window.innerHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      const pr = isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2);
      renderer.setPixelRatio(pr);
      rig.starMaterials.forEach((m) => {
        m.uniforms.uPixelRatio.value = pr;
      });
    };
    window.addEventListener('resize', handleResize);
    handleResize();

    let frameId = 0;
    let disposed = false;
    const clock = new THREE.Clock();
    let elapsedSim = 0;

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      const sync = typeof gl.fenceSync === 'function' ? gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0) : null;
      gl.flush();
      if (!sync) {
        frameId = window.setTimeout(cb, 80);
        return;
      }
      const poll = () => {
        if (disposed) {
          gl.deleteSync(sync);
          return;
        }
        const state = gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (state === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    }

    function tick() {
      if (disposed) return;

      const delta = Math.min(clock.getDelta(), 0.1);
      const s = stateRef.current;

      if (!s.orbitPaused && !prefersReducedMotion) {
        elapsedSim += delta;
      }

      // Smoothly decay hover pulse
      s.hoverPulseValue = THREE.MathUtils.damp(s.hoverPulseValue, s.hoveredId ? 1.0 : 0.0, 4.5, delta);

      // Update shaders
      rig.lensMaterial.uniforms.uTime.value = elapsedSim;
      rig.lensMaterial.uniforms.uHover.value = s.hoverPulseValue;
      rig.lensMaterial.uniforms.uGravity.value = s.gravityStrength;

      rig.atmosphereMaterials.forEach((m, idx) => {
        const isThisHovered =
          (idx === 0 && s.hoveredId === 'forge') || (idx === 1 && s.hoveredId === 'ice');
        m.uniforms.uHover.value = THREE.MathUtils.damp(
          m.uniforms.uHover.value,
          isThisHovered ? 1.0 : 0.0,
          5.0,
          delta,
        );
      });

      rig.starMaterials.forEach((m) => {
        m.uniforms.uTime.value = elapsedSim;
        m.uniforms.uPointerNdc.value.set(s.pointerX, s.pointerY);
        m.uniforms.uGravityStrength.value = s.gravityStrength * (1.0 + s.hoverPulseValue * 0.65);
        m.uniforms.uScrollOffset.value = s.scrollProgress * 6.0;
      });

      // Animate celestial rotations & probe orbit
      if (!s.orbitPaused && !prefersReducedMotion) {
        rig.accretionRing.rotation.z = elapsedSim * 0.25;
        rig.forgePlanet.rotation.y = elapsedSim * 0.14;
        rig.forgeMoon.position.x = Math.cos(elapsedSim * 0.45) * 2.35;
        rig.forgeMoon.position.z = Math.sin(elapsedSim * 0.45) * 2.35;
        rig.icePlanet.rotation.y = elapsedSim * 0.1;
        rig.asteroidBelt.rotation.y = elapsedSim * 0.03;

        rig.probeGroup.position.x = Math.cos(elapsedSim * 0.35 + 1.2) * 2.45;
        rig.probeGroup.position.z = Math.sin(elapsedSim * 0.35 + 1.2) * 2.45;
        rig.probeGroup.position.y = Math.sin(elapsedSim * 0.7) * 0.45;
        rig.probeGroup.rotation.y = -elapsedSim * 0.35;
      }

      // Camera target: either manual waypoint or smooth scroll journey
      if (s.manualWaypointActive) {
        const wp = WAYPOINT_TARGETS[s.activeWaypoint];
        _camTargetPos.set(
          wp.camPos[0] + s.pointerX * 0.35,
          wp.camPos[1] + s.pointerY * 0.25,
          wp.camPos[2],
        );
        _lookTarget.set(wp.lookAt[0], wp.lookAt[1], wp.lookAt[2]);
      } else {
        const p = s.scrollProgress;
        const camY = THREE.MathUtils.lerp(0.25, -14.8, p);
        const camX = Math.sin(p * Math.PI * 1.4) * 1.35 + s.pointerX * 0.38;
        const camZ = THREE.MathUtils.lerp(6.2, 5.2, p) + Math.sin(p * Math.PI) * 1.6;
        _camTargetPos.set(camX, camY + s.pointerY * 0.22, camZ);

        const lookX = THREE.MathUtils.lerp(1.55, -0.4, p);
        const lookY = camY - 0.15;
        _lookTarget.set(lookX, lookY, -2.2);
      }

      const dampLambda = prefersReducedMotion ? 18 : 3.4;
      camera.position.x = THREE.MathUtils.damp(camera.position.x, _camTargetPos.x, dampLambda, delta);
      camera.position.y = THREE.MathUtils.damp(camera.position.y, _camTargetPos.y, dampLambda, delta);
      camera.position.z = THREE.MathUtils.damp(camera.position.z, _camTargetPos.z, dampLambda, delta);

      _currentLook.x = THREE.MathUtils.damp(_currentLook.x, _lookTarget.x, dampLambda, delta);
      _currentLook.y = THREE.MathUtils.damp(_currentLook.y, _lookTarget.y, dampLambda, delta);
      _currentLook.z = THREE.MathUtils.damp(_currentLook.z, _lookTarget.z, dampLambda, delta);
      camera.lookAt(_currentLook);

      renderer.render(scene, camera);

      if (isSoftwareGl) {
        afterDraw(tick);
      } else {
        frameId = requestAnimationFrame(tick);
      }
    }

    if (isSoftwareGl) {
      tick();
    } else {
      frameId = requestAnimationFrame(tick);
    }

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('click', handleCanvasClick);
      window.removeEventListener('resize', handleResize);
      renderer.domElement.removeEventListener('webglcontextlost', handleContextLost);
      renderer.domElement.removeEventListener('webglcontextrestored', handleContextRestored);
      rig.dispose();
      envTex.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  if (webglFallback) {
    return (
      <div
        aria-hidden="true"
        className="fixed inset-0 z-0 pointer-events-none bg-[#050814]"
        style={{
          backgroundImage:
            'radial-gradient(circle at 72% 32%, rgba(245, 158, 11, 0.16), transparent 42%), radial-gradient(circle at 24% 70%, rgba(96, 165, 250, 0.12), transparent 45%)',
        }}
      />
    );
  }

  return (
    <>
      <div
        ref={mountRef}
        aria-hidden="true"
        className="fixed inset-0 z-0 pointer-events-none"
      />
      {/* Subtle directional vignette scrim for WCAG AA text contrast over 3D cosmos */}
      <div
        aria-hidden="true"
        className="fixed inset-0 z-0 pointer-events-none bg-gradient-to-r from-[#050814]/82 via-[#050814]/45 to-transparent"
      />
    </>
  );
}
