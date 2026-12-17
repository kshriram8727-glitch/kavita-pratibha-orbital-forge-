export type WaypointId = 'singularity' | 'forge' | 'ice' | 'orbit';

export interface CelestialWaypoint {
  id: WaypointId;
  name: string;
  subtitle: string;
  distance: string;
  mass: string;
  description: string;
}

export interface CapabilityItem {
  number: string;
  title: string;
  summary: string;
  deliverable: string;
  span: 'wide' | 'narrow';
}

export interface CaseStudy {
  id: string;
  client: string;
  sector: string;
  year: string;
  headlineMetric: string;
  summary: string;
  challenge: string;
  solution: string;
  waypoint: WaypointId;
  deliverables: string[];
}

export interface PricingPackage {
  id: string;
  name: string;
  tierLabel: string;
  priceInr: number;
  deliveryDays: string;
  description: string;
  recommended?: boolean;
  features: string[];
}

export interface PackageAddon {
  id: string;
  label: string;
  priceInr: number;
  note: string;
}

export const CELESTIAL_WAYPOINTS: CelestialWaypoint[] = [
  {
    id: 'singularity',
    name: 'Orbital Singularity',
    subtitle: 'Gravitational Lensing Core & Relay Probe',
    distance: '0.00 AU',
    mass: '4.2 M☉',
    description:
      'Custom GLSL Fresnel refraction shell bending background starlight in real time alongside an articulated orbital telemetry probe.',
  },
  {
    id: 'forge',
    name: 'Pyros Forge',
    subtitle: 'Volcanic Exoplanet & Amber Accretion',
    distance: '1.48 AU',
    mass: '1.8 M⊕',
    description:
      'Procedurally textured basalt and magma crust paired with an atmospheric rim shader and synchronized moon orbit.',
  },
  {
    id: 'ice',
    name: 'Cryo Frontier',
    subtitle: 'Crystalline Ringed Giant',
    distance: '4.92 AU',
    mass: '14.6 M⊕',
    description:
      'Layered icy gas bands, multi-band radial ring geometry, and low-roughness specular ice reflections.',
  },
  {
    id: 'orbit',
    name: 'Deep System Overview',
    subtitle: 'Full Parallax Trajectory',
    distance: '8.40 AU',
    mass: 'System Wide',
    description:
      'Pulled-back orbital vantage revealing the asteroid belt, parallax starfield depth layers, and planetary trajectories.',
  },
];

export const CAPABILITIES: CapabilityItem[] = [
  {
    number: '01.',
    title: 'Real-Time 3D WebGL Scenes',
    summary:
      'Bespoke Three.js worlds, procedural PBR materials, and custom GLSL shaders that run smoothly across desktop and mobile browsers without heavy video payloads.',
    deliverable: '60 FPS WebGL pipeline · Automatic software-GPU adaptation',
    span: 'wide',
  },
  {
    number: '02.',
    title: 'Conversion-First Architecture',
    summary:
      'Spatial storytelling structured around clear buyer intent, pairing interactive depth with scannable copy, transparent pricing, and direct WhatsApp capture.',
    deliverable: 'Lead funnel · Sub-200ms interactive feedback',
    span: 'narrow',
  },
  {
    number: '03.',
    title: 'Procedural Audio & Motion',
    summary:
      'Zero-asset Web Audio API soundscapes and spring-damped scroll choreography that react organically to cursor gravity and section progress.',
    deliverable: 'Synthesized soundscape · Reduced-motion safe',
    span: 'narrow',
  },
  {
    number: '04.',
    title: 'Search & Performance Tuning',
    summary:
      'Semantic HTML overlays, structured Schema.org data, and strict asset budgets ensure search engines index every word while WebGL renders cleanly.',
    deliverable: 'Structured JSON-LD · Clean Core Web Vitals',
    span: 'wide',
  },
];

export const CASE_STUDIES: CaseStudy[] = [
  {
    id: 'aetheris',
    client: 'Aetheris Aerospace',
    sector: 'Satellite Propulsion',
    year: '2026',
    headlineMetric: '+165% Enterprise Demo Requests in 90 Days',
    summary:
      'Replaced static PDF spec sheets with an interactive 3D thruster cutaway and real-time orbital trajectory configurator.',
    challenge:
      'Procurement leads struggled to differentiate thruster staging configurations from flat technical brochures.',
    solution:
      'Built an interactive WebGL propulsion assembly with stage-by-stage inspection and direct engineering consultation booking.',
    waypoint: 'singularity',
    deliverables: ['Interactive 3D Assembly', 'Technical SEO Architecture', 'Direct Quote Pipeline'],
  },
  {
    id: 'vespera',
    client: 'Vespera Horology',
    sector: 'Mechanical Timepieces',
    year: '2026',
    headlineMetric: '3.8x Longer Average Session Time',
    summary:
      'Crafted a brushed-titanium 3D watch showcase with anisotropic metallic reflections and synchronized movement chimes.',
    challenge:
      'High-ticket collectors wanted to inspect case finishing and dial depth before booking a private salon viewing.',
    solution:
      'Engineered procedural brushed metal shaders, sapphire crystal refraction, and a single-click WhatsApp concierge booking flow.',
    waypoint: 'forge',
    deliverables: ['PBR Watch Configurator', 'Web Audio Chimes', 'WhatsApp Concierge Flow'],
  },
  {
    id: 'kinetix',
    client: 'Kinetix Mobility',
    sector: 'Electric Fleet Systems',
    year: '2025',
    headlineMetric: '42% Lower Bounce Rate on Launch',
    summary:
      'Delivered a scroll-choreographed 3D chassis explorer with transparent INR fleet leasing tiers for commercial buyers.',
    challenge:
      'Fleet managers needed clear pricing transparency alongside hardware durability proof in a single fast-loading page.',
    solution:
      'Combined parallax 3D vehicle framing with an interactive INR ROI estimator and instant regional WhatsApp dispatch.',
    waypoint: 'ice',
    deliverables: ['Scroll-Linked 3D Scene', 'INR Pricing Estimator', 'Lead Routing Form'],
  },
];

export const PRICING_PACKAGES: PricingPackage[] = [
  {
    id: 'starter',
    name: 'Business Launch',
    tierLabel: 'Essential Web Presence',
    priceInr: 14999,
    deliveryDays: '7-Day Delivery',
    description:
      'A crisp, high-converting business website with custom typography, local SEO setup, and instant WhatsApp enquiry routing.',
    features: [
      'Up to 5 tailored responsive pages',
      'Custom visual direction & dark/light theme',
      'WhatsApp enquiry & validated lead form',
      'On-page SEO metadata & Schema.org markup',
      '2 rounds of revisions & launch support',
    ],
  },
  {
    id: 'growth-3d',
    name: 'Interactive 3D Studio',
    tierLabel: 'Most Requested',
    priceInr: 34999,
    deliveryDays: '14-Day Delivery',
    recommended: true,
    description:
      'Full business platform anchored by a custom interactive Three.js hero scene, parallax depth, and conversion-tuned architecture.',
    features: [
      'Custom Three.js 3D interactive hero & shaders',
      'Parallax scroll choreography across sections',
      'Optional procedural Web Audio soundscape',
      'Interactive pricing/scope estimator & WhatsApp flow',
      'Performance optimization & mobile GPU fallback',
    ],
  },
  {
    id: 'flagship-cosmos',
    name: 'Flagship 3D Experience',
    tierLabel: 'Bespoke Spatial Flagship',
    priceInr: 79999,
    deliveryDays: '21-Day Delivery',
    description:
      'Multi-stage 3D journey with custom GLSL gravitational effects, articulated 3D product models, and full brand art direction.',
    features: [
      'Multi-waypoint 3D spatial world & raycast inspection',
      'Bespoke GLSL shaders & procedural PBR textures',
      'Custom interactive 3D product or brand centerpiece',
      'Full technical SEO, OpenGraph & analytics wiring',
      '30 days post-launch engineering support',
    ],
  },
];

export const PACKAGE_ADDONS: PackageAddon[] = [
  {
    id: 'audio',
    label: 'Procedural Web Audio Soundscape',
    priceInr: 4500,
    note: 'Interactive ambient drone & hover harmonics',
  },
  {
    id: 'product-3d',
    label: 'Custom 3D Product Model',
    priceInr: 9500,
    note: 'Multi-part PBR centerpiece with material swatches',
  },
  {
    id: 'multilang',
    label: 'Bilingual Copy Support (EN + HI/Regional)',
    priceInr: 5000,
    note: 'Dual-language switcher with localized SEO tags',
  },
];

export const STUDIO_WHATSAPP_NUMBER = '919876543210';

export function formatInr(amount: number): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(amount);
}
