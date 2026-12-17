import * as THREE from 'three';
import { WaypointId } from '../data/studioData';
import { createPlanetaryRingTexture, createPlanetSurfaceTexture } from './proceduralTextures';

export interface CelestialRig {
  root: THREE.Group;
  singularityGroup: THREE.Group;
  accretionRing: THREE.Mesh;
  forgeGroup: THREE.Group;
  forgePlanet: THREE.Mesh;
  forgeMoon: THREE.Mesh;
  iceGroup: THREE.Group;
  icePlanet: THREE.Mesh;
  probeGroup: THREE.Group;
  asteroidBelt: THREE.InstancedMesh;
  starMaterials: THREE.ShaderMaterial[];
  lensMaterial: THREE.ShaderMaterial;
  atmosphereMaterials: THREE.ShaderMaterial[];
  raycastTargets: THREE.Mesh[];
  dispose: () => void;
}

function createRadialRingGeometry(innerRadius: number, outerRadius: number, segments = 96): THREE.RingGeometry {
  const geo = new THREE.RingGeometry(innerRadius, outerRadius, segments, 1);
  const pos = geo.attributes.position;
  const uv = geo.attributes.uv;
  const v = new THREE.Vector3();
  for (let i = 0; i < pos.count; i++) {
    v.fromBufferAttribute(pos, i);
    const radius = v.length();
    const u = (radius - innerRadius) / (outerRadius - innerRadius);
    uv.setXY(i, u, 0.5);
  }
  return geo;
}

function createAtmosphereShader(colorHex: number, intensity = 0.75): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    uniforms: {
      uColor: { value: new THREE.Color(colorHex) },
      uIntensity: { value: intensity },
      uHover: { value: 0.0 },
    },
    vertexShader: `
      varying vec3 vNormal;
      varying vec3 vViewPos;
      void main() {
        vNormal = normalize(normalMatrix * normal);
        vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
        vViewPos = -mvPos.xyz;
        gl_Position = projectionMatrix * mvPos;
      }
    `,
    fragmentShader: `
      uniform vec3 uColor;
      uniform float uIntensity;
      uniform float uHover;
      varying vec3 vNormal;
      varying vec3 vViewPos;
      void main() {
        vec3 viewDir = normalize(vViewPos);
        float rim = 1.0 - max(0.0, dot(viewDir, vNormal));
        float fresnel = pow(rim, 3.2) * (uIntensity + uHover * 0.45);
        gl_FragColor = vec4(uColor, clamp(fresnel, 0.0, 0.85));
      }
    `,
    transparent: true,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    side: THREE.FrontSide,
  });
}

function createGravitationalLensMaterial(): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uHover: { value: 0 },
      uGravity: { value: 1.0 },
      uAmber: { value: new THREE.Color('#f59e0b') },
      uIce: { value: new THREE.Color('#93c5fd') },
    },
    vertexShader: `
      uniform float uTime;
      uniform float uHover;
      uniform float uGravity;
      varying vec3 vNormal;
      varying vec3 vViewPos;
      varying vec2 vUv;
      void main() {
        vUv = uv;
        vec3 pos = position;
        float ripple = sin(pos.y * 5.5 - uTime * 2.2) * cos(pos.x * 5.5 + uTime * 1.6);
        pos += normal * ripple * (0.015 + uHover * 0.05) * uGravity;
        vNormal = normalize(normalMatrix * normal);
        vec4 mvPos = modelViewMatrix * vec4(pos, 1.0);
        vViewPos = -mvPos.xyz;
        gl_Position = projectionMatrix * mvPos;
      }
    `,
    fragmentShader: `
      uniform float uTime;
      uniform float uHover;
      uniform vec3 uAmber;
      uniform vec3 uIce;
      varying vec3 vNormal;
      varying vec3 vViewPos;
      varying vec2 vUv;
      void main() {
        vec3 viewDir = normalize(vViewPos);
        float ndotv = max(0.0, dot(viewDir, vNormal));
        float rim = pow(1.0 - ndotv, 2.6);
        float einsteinRing = smoothstep(0.32, 0.62, rim) * (1.0 - smoothstep(0.75, 0.98, rim));
        float shimmer = 0.78 + 0.22 * sin(vUv.x * 18.0 + uTime * 1.4);
        vec3 col = mix(uIce * 0.65, uAmber * 1.25, rim);
        float alpha = (rim * 0.55 + einsteinRing * 0.65) * shimmer * (0.85 + uHover * 0.5);
        gl_FragColor = vec4(col, clamp(alpha, 0.0, 0.92));
      }
    `,
    transparent: true,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    side: THREE.FrontSide,
  });
}

function createParallaxStarLayer(
  count: number,
  radiusMin: number,
  radiusMax: number,
  pointSize: number,
  parallaxFactor: number,
): { points: THREE.Points; material: THREE.ShaderMaterial } {
  const positions = new Float32Array(count * 3);
  const colors = new Float32Array(count * 3);
  const sizes = new Float32Array(count);
  const phases = new Float32Array(count);

  const warmStar = new THREE.Color('#fde68a');
  const whiteStar = new THREE.Color('#f8fafc');
  const coolStar = new THREE.Color('#93c5fd');
  const tempColor = new THREE.Color();

  for (let i = 0; i < count; i++) {
    const u = Math.random();
    const v = Math.random();
    const theta = u * 2.0 * Math.PI;
    const phi = Math.acos(2.0 * v - 1.0);
    const r = radiusMin + Math.random() * (radiusMax - radiusMin);

    positions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
    positions[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta);
    positions[i * 3 + 2] = r * Math.cos(phi) - 10;

    const tintPick = Math.random();
    if (tintPick < 0.22) tempColor.copy(warmStar);
    else if (tintPick < 0.68) tempColor.copy(whiteStar);
    else tempColor.copy(coolStar);

    colors[i * 3] = tempColor.r;
    colors[i * 3 + 1] = tempColor.g;
    colors[i * 3 + 2] = tempColor.b;

    sizes[i] = pointSize * (0.65 + Math.random() * 0.9);
    phases[i] = Math.random() * Math.PI * 2;
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geo.setAttribute('aColor', new THREE.BufferAttribute(colors, 3));
  geo.setAttribute('aSize', new THREE.BufferAttribute(sizes, 1));
  geo.setAttribute('aPhase', new THREE.BufferAttribute(phases, 1));

  const material = new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uPixelRatio: { value: 1 },
      uPointerNdc: { value: new THREE.Vector2(0, 0) },
      uGravityStrength: { value: 1.0 },
      uScrollOffset: { value: 0 },
      uParallax: { value: parallaxFactor },
    },
    vertexShader: `
      uniform float uTime;
      uniform float uPixelRatio;
      uniform vec2 uPointerNdc;
      uniform float uGravityStrength;
      uniform float uScrollOffset;
      uniform float uParallax;

      attribute vec3 aColor;
      attribute float aSize;
      attribute float aPhase;

      varying vec3 vColor;
      varying float vAlpha;

      void main() {
        vColor = aColor;
        vec3 pos = position;
        pos.y += uScrollOffset * uParallax;

        vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
        vec4 clipPos = projectionMatrix * mvPosition;
        vec2 ndc = clipPos.xy / max(0.001, clipPos.w);

        // Gravitational cursor deflection (lensing distortion around pointer)
        vec2 delta = ndc - uPointerNdc;
        float dist = length(delta);
        float lensRadius = 0.42;
        if (dist < lensRadius && dist > 0.001) {
          float falloff = 1.0 - smoothstep(0.0, lensRadius, dist);
          vec2 push = normalize(delta) * falloff * 0.08 * uGravityStrength;
          clipPos.xy += push * clipPos.w;
        }

        float twinkle = 0.65 + 0.35 * sin(uTime * 1.8 + aPhase);
        vAlpha = twinkle;

        gl_Position = clipPos;
        gl_PointSize = aSize * uPixelRatio * (180.0 / max(1.0, -mvPosition.z));
      }
    `,
    fragmentShader: `
      varying vec3 vColor;
      varying float vAlpha;
      void main() {
        vec2 c = gl_PointCoord - vec2(0.5);
        float d = length(c);
        if (d > 0.5) discard;
        float core = 1.0 - smoothstep(0.05, 0.5, d);
        gl_FragColor = vec4(vColor, core * vAlpha);
      }
    `,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });

  const points = new THREE.Points(geo, material);
  points.frustumCulled = false;
  return { points, material };
}

function createRelayProbe(): THREE.Group {
  const probe = new THREE.Group();

  // 1. Octagonal metallic bus (primary hull)
  const busMat = new THREE.MeshStandardMaterial({
    color: 0xcbd5e1,
    metalness: 0.92,
    roughness: 0.22,
  });
  const bus = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.34, 8), busMat);
  probe.add(bus);

  // 2. Golden Kapton thermal core (varied roughness >= 0.25 diff)
  const foilMat = new THREE.MeshStandardMaterial({
    color: 0xf59e0b,
    metalness: 0.85,
    roughness: 0.48,
  });
  const foil = new THREE.Mesh(new THREE.CylinderGeometry(0.145, 0.145, 0.16, 8), foilMat);
  probe.add(foil);

  // 3. Parabolic high-gain dish (LatheGeometry)
  const dishPoints = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(0.08, 0.015),
    new THREE.Vector2(0.16, 0.05),
    new THREE.Vector2(0.22, 0.11),
  ];
  const dishGeo = new THREE.LatheGeometry(dishPoints, 24);
  const dishMat = new THREE.MeshStandardMaterial({
    color: 0xf8fafc,
    metalness: 0.35,
    roughness: 0.55,
    side: THREE.DoubleSide,
  });
  const dish = new THREE.Mesh(dishGeo, dishMat);
  dish.position.y = 0.2;
  probe.add(dish);

  // 4. Feed horn antenna spire
  const horn = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.025, 0.16, 12), busMat);
  horn.position.y = 0.3;
  probe.add(horn);

  // 5 & 6. Twin solar wings + struts
  const panelMat = new THREE.MeshPhysicalMaterial({
    color: 0x1e3a8a,
    metalness: 0.65,
    roughness: 0.18,
    clearcoat: 0.9,
  });
  const strutMat = new THREE.MeshStandardMaterial({
    color: 0x64748b,
    metalness: 0.88,
    roughness: 0.35,
  });

  [-1, 1].forEach((dir) => {
    const strut = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.42, 8), strutMat);
    strut.rotation.z = Math.PI / 2;
    strut.position.x = dir * 0.28;
    probe.add(strut);

    const wing = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.016, 0.22), panelMat);
    wing.position.x = dir * 0.48;
    wing.rotation.x = 0.25;
    probe.add(wing);
  });

  // 7. Ion thruster nozzle glow
  const nozzle = new THREE.Mesh(
    new THREE.ConeGeometry(0.065, 0.11, 16, 1, true),
    new THREE.MeshBasicMaterial({ color: 0xfbbf24, transparent: true, opacity: 0.85, side: THREE.DoubleSide }),
  );
  nozzle.position.y = -0.22;
  probe.add(nozzle);

  return probe;
}

function registerRaycastProxy(
  parent: THREE.Object3D,
  radius: number,
  waypoint: WaypointId,
  targets: THREE.Mesh[],
): void {
  const proxyGeo = new THREE.SphereGeometry(radius, 12, 12);
  const proxyMat = new THREE.MeshBasicMaterial({ visible: false });
  const proxy = new THREE.Mesh(proxyGeo, proxyMat);
  proxy.layers.set(1);
  proxy.userData.waypoint = waypoint;
  parent.add(proxy);
  targets.push(proxy);
}

export function buildCelestialSystem(maxAnisotropy: number): CelestialRig {
  const root = new THREE.Group();
  const raycastTargets: THREE.Mesh[] = [];
  const atmosphereMaterials: THREE.ShaderMaterial[] = [];
  const disposableTextures: THREE.Texture[] = [];

  // 1. Parallax Starfields (3 depth layers)
  const starLayerFar = createParallaxStarLayer(1400, 38, 85, 1.8, 0.12);
  const starLayerMid = createParallaxStarLayer(800, 18, 40, 2.4, 0.28);
  const starLayerNear = createParallaxStarLayer(320, 8, 22, 3.0, 0.52);
  root.add(starLayerFar.points, starLayerMid.points, starLayerNear.points);
  const starMaterials = [starLayerFar.material, starLayerMid.material, starLayerNear.material];

  // 2. Hero Singularity & Lensing System (Positioned right-of-center in Hero)
  const singularityGroup = new THREE.Group();
  singularityGroup.position.set(2.35, 0.15, -1.2);

  const eventHorizonMat = new THREE.MeshStandardMaterial({
    color: 0x03050a,
    roughness: 0.08,
    metalness: 0.95,
  });
  const eventHorizon = new THREE.Mesh(new THREE.SphereGeometry(1.15, 48, 48), eventHorizonMat);
  singularityGroup.add(eventHorizon);

  const lensMaterial = createGravitationalLensMaterial();
  const lensShell = new THREE.Mesh(new THREE.SphereGeometry(1.42, 48, 48), lensMaterial);
  singularityGroup.add(lensShell);

  // Inner luminous amber accretion torus
  const accretionMat = new THREE.MeshStandardMaterial({
    color: 0xf59e0b,
    emissive: 0xd97706,
    emissiveIntensity: 1.65,
    roughness: 0.35,
    metalness: 0.15,
  });
  const accretionRing = new THREE.Mesh(new THREE.TorusGeometry(1.85, 0.045, 24, 128), accretionMat);
  accretionRing.rotation.x = Math.PI * 0.42;
  accretionRing.rotation.y = -0.18;
  singularityGroup.add(accretionRing);

  // Outer radial dust disk
  const ringTexMain = createPlanetaryRingTexture(
    'rgba(245, 158, 11, 0.55)',
    'rgba(251, 191, 36, 0.25)',
    'rgba(147, 197, 253, 0.18)',
    maxAnisotropy,
  );
  disposableTextures.push(ringTexMain);
  const outerDiskMat = new THREE.MeshBasicMaterial({
    map: ringTexMain,
    transparent: true,
    side: THREE.DoubleSide,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  const outerDisk = new THREE.Mesh(createRadialRingGeometry(1.52, 3.15, 96), outerDiskMat);
  outerDisk.rotation.x = Math.PI * 0.42;
  outerDisk.rotation.y = -0.18;
  singularityGroup.add(outerDisk);

  // Orbiting Composite Relay Probe
  const probeGroup = createRelayProbe();
  probeGroup.position.set(-2.3, 0.55, 1.35);
  probeGroup.rotation.set(0.3, 0.5, -0.2);
  singularityGroup.add(probeGroup);

  registerRaycastProxy(singularityGroup, 1.85, 'singularity', raycastTargets);
  root.add(singularityGroup);

  // 3. Pyros Forge World (Mid-scroll right/left parallax anchor)
  const forgeGroup = new THREE.Group();
  forgeGroup.position.set(-3.4, -7.2, -3.2);

  const forgeTex = createPlanetSurfaceTexture(['#451a03', '#9a3412', '#d97706', '#271206'], 11, maxAnisotropy, 12);
  disposableTextures.push(forgeTex);
  const forgePlanet = new THREE.Mesh(
    new THREE.SphereGeometry(1.38, 48, 48),
    new THREE.MeshStandardMaterial({
      map: forgeTex,
      roughness: 0.72,
      metalness: 0.12,
    }),
  );
  forgeGroup.add(forgePlanet);

  const forgeAtmoMat = createAtmosphereShader(0xf59e0b, 0.85);
  atmosphereMaterials.push(forgeAtmoMat);
  forgeGroup.add(new THREE.Mesh(new THREE.SphereGeometry(1.48, 48, 48), forgeAtmoMat));

  // Basalt Moon
  const moonTex = createPlanetSurfaceTexture(['#334155', '#475569', '#1e293b', '#0f172a'], 29, maxAnisotropy, 6);
  disposableTextures.push(moonTex);
  const forgeMoon = new THREE.Mesh(
    new THREE.SphereGeometry(0.28, 24, 24),
    new THREE.MeshStandardMaterial({ map: moonTex, roughness: 0.88, metalness: 0.05 }),
  );
  forgeMoon.position.set(2.35, 0.35, 0.8);
  forgeGroup.add(forgeMoon);

  // Thin orbital telemetry ring
  const forgeOrbitRing = new THREE.Mesh(
    new THREE.TorusGeometry(2.45, 0.012, 12, 96),
    new THREE.MeshBasicMaterial({ color: 0xfbbf24, transparent: true, opacity: 0.32 }),
  );
  forgeOrbitRing.rotation.x = Math.PI * 0.45;
  forgeGroup.add(forgeOrbitRing);

  registerRaycastProxy(forgeGroup, 1.75, 'forge', raycastTargets);
  root.add(forgeGroup);

  // 4. Cryo Frontier World (Lower-scroll celestial anchor)
  const iceGroup = new THREE.Group();
  iceGroup.position.set(3.2, -14.8, -2.8);

  const iceTex = createPlanetSurfaceTexture(['#0f172a', '#1e3a8a', '#60a5fa', '#e2e8f0'], 53, maxAnisotropy, 14);
  disposableTextures.push(iceTex);
  const icePlanet = new THREE.Mesh(
    new THREE.SphereGeometry(1.52, 48, 48),
    new THREE.MeshPhysicalMaterial({
      map: iceTex,
      roughness: 0.32,
      metalness: 0.08,
      clearcoat: 0.55,
      clearcoatRoughness: 0.25,
    }),
  );
  iceGroup.add(icePlanet);

  const iceAtmoMat = createAtmosphereShader(0x60a5fa, 0.78);
  atmosphereMaterials.push(iceAtmoMat);
  iceGroup.add(new THREE.Mesh(new THREE.SphereGeometry(1.62, 48, 48), iceAtmoMat));

  const iceRingTex = createPlanetaryRingTexture(
    'rgba(148, 163, 184, 0.2)',
    'rgba(147, 197, 253, 0.55)',
    'rgba(226, 232, 240, 0.25)',
    maxAnisotropy,
  );
  disposableTextures.push(iceRingTex);
  const iceRingMesh = new THREE.Mesh(
    createRadialRingGeometry(1.95, 3.35, 96),
    new THREE.MeshBasicMaterial({
      map: iceRingTex,
      transparent: true,
      side: THREE.DoubleSide,
      depthWrite: false,
    }),
  );
  iceRingMesh.rotation.x = Math.PI * 0.38;
  iceRingMesh.rotation.y = 0.28;
  iceGroup.add(iceRingMesh);

  registerRaycastProxy(iceGroup, 2.0, 'ice', raycastTargets);
  root.add(iceGroup);

  // 5. Instanced Asteroid Belt (140 varied rocky bodies)
  const asteroidCount = 140;
  const asteroidGeo = new THREE.DodecahedronGeometry(0.11, 0);
  const asteroidMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    roughness: 0.85,
    metalness: 0.18,
  });
  const asteroidBelt = new THREE.InstancedMesh(asteroidGeo, asteroidMat, asteroidCount);

  const dummy = new THREE.Object3D();
  const rockColor = new THREE.Color();
  for (let i = 0; i < asteroidCount; i++) {
    const angle = (i / asteroidCount) * Math.PI * 2 + Math.random() * 0.25;
    const radius = 5.8 + Math.random() * 3.6;
    const ySpread = (Math.random() - 0.5) * 18.0 - 6.5;

    dummy.position.set(Math.cos(angle) * radius, ySpread, Math.sin(angle) * radius - 5.5);
    dummy.rotation.set(Math.random() * Math.PI, Math.random() * Math.PI, Math.random() * Math.PI);
    const scale = 0.75 + Math.random() * 0.9;
    dummy.scale.set(scale, scale * (0.7 + Math.random() * 0.5), scale);
    dummy.updateMatrix();
    asteroidBelt.setMatrixAt(i, dummy.matrix);

    const shade = 0.35 + Math.random() * 0.35;
    rockColor.setRGB(shade * 1.05, shade, shade * 0.95);
    asteroidBelt.setColorAt(i, rockColor);
  }
  asteroidBelt.instanceMatrix.needsUpdate = true;
  if (asteroidBelt.instanceColor) asteroidBelt.instanceColor.needsUpdate = true;
  asteroidBelt.computeBoundingSphere();
  root.add(asteroidBelt);

  const dispose = () => {
    disposableTextures.forEach((t) => t.dispose());
    root.traverse((obj) => {
      if ((obj as THREE.Mesh).isMesh || (obj as THREE.Points).isPoints) {
        const mesh = obj as THREE.Mesh;
        mesh.geometry?.dispose();
        if (Array.isArray(mesh.material)) {
          mesh.material.forEach((m) => m.dispose());
        } else {
          mesh.material?.dispose();
        }
      }
    });
  };

  return {
    root,
    singularityGroup,
    accretionRing,
    forgeGroup,
    forgePlanet,
    forgeMoon,
    iceGroup,
    icePlanet,
    probeGroup,
    asteroidBelt,
    starMaterials,
    lensMaterial,
    atmosphereMaterials,
    raycastTargets,
    dispose,
  };
}
