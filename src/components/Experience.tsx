import React, { Suspense, useState, useEffect } from 'react';
import { Canvas } from '@react-three/fiber';
import { Environment, OrbitControls, ContactShadows, Sky } from '@react-three/drei';
import { EffectComposer, SSAO, Vignette, Bloom, Noise, SMAA } from '@react-three/postprocessing';
import * as THREE from 'three';
import {
  X, Camera, Map as MapIcon,
  Settings, Waves, Bath, Flame, UtensilsCrossed, Fence, ChevronDown,
  Sunrise, Sunset, Sun,
} from 'lucide-react';
import House from './House';
import { isTouchDevice } from '../store';
import { FloorplanData, floorplans } from '../data/floorplans';

interface ExperienceProps {
  plan: FloorplanData;
  onBack: () => void;
  onQuote: () => void;
  isHero?: boolean;
}

const LoadingOverlay = () => (
  <div className="absolute inset-0 z-[200] bg-neutral-950 flex flex-col items-center justify-center gap-6 animate-pulse">
    <img src="/logo.png" alt="NuGen Casitas" className="h-20 w-auto object-contain mb-2 mix-blend-lighten" />
    <div className="w-48 h-1 bg-neutral-900 rounded-full overflow-hidden">
      <div className="h-full bg-gold rounded-full animate-[loading_2s_ease-in-out_infinite]" style={{ width: '60%' }} />
    </div>
    <p className="text-neutral-500 text-xs font-bold uppercase tracking-widest">Loading Experience</p>
  </div>
);

// Minimap — interior plan overview
const FurnishedMinimap: React.FC<{ plan: FloorplanData; onClose: () => void; isMobile: boolean }> = ({ plan, onClose, isMobile }) => {
  const { width, depth } = plan;
  const roomTint = 'rgba(255,255,255,0.035)';
  const furniture = [
    { key: 'sofa',         x: -width * 0.25, y: depth * 0.1,   w: Math.max(1.1, width * 0.2),  h: 0.55, fill: '#f4eee4', label: 'Living' },
    { key: 'coffee',       x: -width * 0.2,  y: depth * 0.28,  w: Math.max(0.8, width * 0.12), h: 0.45, fill: '#a87342' },
    { key: 'kitchen',      x: -width * 0.34, y: -depth * 0.38, w: Math.max(1.2, width * 0.24), h: 0.48, fill: '#171717', label: 'Kitchen' },
    { key: 'bath',         x: 0,             y: -depth * 0.28, w: Math.max(1.1, width * 0.14), h: 0.9,  fill: '#e5e7eb', label: 'Bath' },
    { key: 'bed-primary',  x: width * 0.32,  y: -depth * 0.2,  w: Math.max(1.2, width * 0.18), h: 0.85, fill: '#d8efff', label: 'Suite' },
    { key: 'bed-secondary',x: width * 0.32,  y: depth * 0.28,  w: Math.max(1.0, width * 0.16), h: 0.78, fill: '#d8efff', label: width > 8 ? 'Bed' : '' },
  ];

  return (
    <div className={`absolute ${isMobile ? 'top-20 right-3 w-36' : 'bottom-8 right-8 w-64'} aspect-square bg-neutral-950/88 backdrop-blur-2xl border border-white/[0.08] rounded-[2rem] overflow-hidden shadow-[0_0_60px_-15px_rgba(0,0,0,0.85)] p-4 flex flex-col z-50`}>
      <div className="flex items-center justify-between mb-3">
        <div>
          <div className="text-gold text-[9px] font-black uppercase tracking-[0.28em]">Interior Plan</div>
          <div className="text-white text-xs font-black truncate max-w-40">{plan.name.replace('Nugen ', '')}</div>
        </div>
        <button className="p-1.5 text-neutral-500 hover:text-white rounded-full hover:bg-white/10 transition-all" onClick={onClose}>
          <X className="w-3.5 h-3.5" />
        </button>
      </div>
      <svg viewBox={`${-width/2 - 0.8} ${-depth/2 - 0.8} ${width + 1.6} ${depth + 1.6}`} className="w-full flex-1">
        <defs>
          <filter id="minimapGlow">
            <feGaussianBlur stdDeviation="0.08" result="blur" />
            <feMerge><feMergeNode in="blur" /><feMergeNode in="SourceGraphic" /></feMerge>
          </filter>
        </defs>
        <rect x={-width/2} y={-depth/2} width={width} height={depth} rx="0.12" fill="#15110d" stroke="#C69C6D" strokeWidth="0.12" />
        <rect x={-width/2 + 0.12} y={-depth/2 + 0.12} width={width - 0.24} height={depth - 0.24} fill={roomTint} />
        {furniture.map(item => (
          <g key={item.key}>
            <rect x={item.x - item.w/2} y={item.y - item.h/2} width={item.w} height={item.h} rx="0.08" fill={item.fill} opacity="0.88" />
            {item.label && !isMobile && (
              <text x={item.x} y={item.y + item.h/2 + 0.22} textAnchor="middle" fill="#a3a3a3" fontSize="0.28" fontWeight="800" letterSpacing="0.04">
                {item.label.toUpperCase()}
              </text>
            )}
          </g>
        ))}
        {plan.walls.map((wall, i) => (
          <line key={i} x1={wall.start[0]} y1={wall.start[1]} x2={wall.end[0]} y2={wall.end[1]}
            stroke={wall.isExterior ? "#f0c48b" : "#f5f5f5"}
            strokeWidth={wall.isExterior ? 0.16 : 0.08}
            strokeLinecap="round"
            filter={wall.isExterior ? "url(#minimapGlow)" : undefined}
          />
        ))}
        <circle cx={0} cy={0} r={0.22} fill="#C69C6D">
          <animate attributeName="r" values="0.18;0.34;0.18" dur="2s" repeatCount="indefinite" />
          <animate attributeName="opacity" values="1;0.45;1" dur="2s" repeatCount="indefinite" />
        </circle>
      </svg>
      {!isMobile && <div className="text-[9px] text-neutral-500 font-bold mt-2">Orbit view — drag to rotate, scroll to zoom.</div>}
    </div>
  );
};

// ---------------------------------------------------------------------------
// 4D sun / time-of-day helpers
// ---------------------------------------------------------------------------

function sunParams(hour: number) {
  // hour: 0-24
  const t = Math.max(0, Math.min(24, hour));
  const isNight = t < 5.5 || t > 20.5;
  const isDusk  = (t >= 17.5 && t <= 20.5) || (t >= 5.5 && t <= 7.5);

  // Sun arc: rises east (t=6) peaks noon (t=12) sets west (t=18)
  const arc   = ((t - 6) / 12) * Math.PI;          // 0→PI over daylight hours
  const elev  = Math.max(0, Math.sin(arc));         // 0 at horizon, 1 at peak
  const azim  = Math.cos(arc);                      // east → west sweep

  const sunPos: [number, number, number] = [
    azim * 80,
    elev * 60 + (isNight ? 0 : 2),
    -20,
  ];

  const sunColor = isNight ? '#b0c4ff'
    : isDusk  ? '#ff8c40'
    : elev < 0.25 ? '#ffa040'
    : '#fff4e0';

  const sunIntensity = isNight ? 0.12
    : isDusk  ? 1.2
    : 1.5 + elev * 2.0;          // 1.5 at horizon → 3.5 at noon

  const hemiSky  = isNight ? '#04060a' : isDusk ? '#f4a460' : '#b0d8f8';
  const hemiGnd  = isNight ? '#02040a' : '#708a55';
  const hemiInt  = isNight ? 0.08 : isDusk ? 0.5 : 0.85;

  const envPreset = (isNight ? 'night' : 'park') as 'night' | 'park';
  const envIntensity = isNight ? 0.6 : isDusk ? 1.0 : 1.6;

  const exposure = isNight ? 0.3 : isDusk ? 0.9 : 1.15;

  // Sky appearance
  const turbidity  = isNight ? 10 : isDusk ? 8  : 4;
  const rayleigh   = isNight ? 0  : isDusk ? 4  : 0.5;
  const fogColor   = isNight ? '#020408' : isDusk ? '#f4c08a' : '#d4e8f5';

  return { sunPos, sunColor, sunIntensity, hemiSky, hemiGnd, hemiInt,
           envPreset, envIntensity, exposure, turbidity, rayleigh,
           fogColor, isNight, isDusk, elev };
}

// ---------------------------------------------------------------------------
// Scene lighting — extracted so canvas gl.toneMappingExposure stays in sync
// ---------------------------------------------------------------------------

const SceneLighting: React.FC<{ timeOfDay: number; isMobile: boolean }> = ({ timeOfDay, isMobile: _isMobile }) => {
  const p = sunParams(timeOfDay);
  return (
    <>
      {!p.isNight && (
        <Sky
          distance={450000}
          sunPosition={p.sunPos}
          turbidity={p.turbidity}
          rayleigh={p.rayleigh}
          mieCoefficient={0.004}
          mieDirectionalG={0.97}
        />
      )}
      {p.isNight && <color attach="background" args={['#020408']} />}

      {/* Real HDRI — massive quality upgrade */}
      <Environment
        files="/assets/realism/hdr/venice_sunset_1k.hdr"
        background={false}
        environmentIntensity={p.envIntensity}
      />

      <fog attach="fog" args={[p.fogColor, 40, 90]} />

      {/* Sun / moon directional */}
      <directionalLight
        position={p.sunPos}
        intensity={p.sunIntensity}
        castShadow
        shadow-bias={-0.0002}
        shadow-mapSize={[2048, 2048]}
        shadow-camera-near={1}
        shadow-camera-far={120}
        shadow-camera-left={-30}
        shadow-camera-right={30}
        shadow-camera-top={30}
        shadow-camera-bottom={-30}
        color={p.sunColor}
      />

      {/* Sky fill */}
      <hemisphereLight args={[p.hemiSky as THREE.ColorRepresentation, p.hemiGnd as THREE.ColorRepresentation, p.hemiInt]} />

      {/* Bounce / fill */}
      <directionalLight
        position={[-20, 8, -15]}
        intensity={p.isDusk ? 0.4 : p.isNight ? 0.02 : 0.5}
        color={p.isDusk ? '#ff9966' : '#c8d8ff'}
      />

      {/* Interior warm glow — brighter at night */}
      <pointLight
        position={[0, 2.5, 0]}
        intensity={p.isNight ? 1.4 : p.isDusk ? 0.8 : 0.4}
        color="#ffb84d"
        distance={18}
        decay={2}
      />
    </>
  );
};

// ---------------------------------------------------------------------------

const Experience: React.FC<ExperienceProps> = ({ plan: initialPlan, onBack, onQuote, isHero }) => {
  const [currentPlan, setCurrentPlan]   = useState<FloorplanData>(initialPlan);
  const [isReady, setIsReady]           = useState(false);
  const [isLoaded, setIsLoaded]         = useState(false);
  const [isPanelOpen, setIsPanelOpen]   = useState(!isHero);
  const [isMobile, setIsMobile]         = useState(false);
  const [showMinimap, setShowMinimap]   = useState(!isHero);
  // Customization state
  const [exteriorStyle, setExteriorStyle] = useState('charcoal');
  const [floorStyle, setFloorStyle]       = useState('hardwood_light');
  const [addons, setAddons] = useState({ pool: true, jacuzzi: false, sauna: false, kitchen: true, fencing: false });
  // 4D time-of-day: 0–24h, default 15 = golden afternoon
  const [timeOfDay, setTimeOfDay] = useState(15);

  useEffect(() => {
    const mobile = isTouchDevice();
    setIsMobile(mobile);
    setIsReady(true);
    if (mobile) setIsPanelOpen(false);
    const t = setTimeout(() => setIsLoaded(true), 2000);
    return () => clearTimeout(t);
  }, []);

  if (!isReady) return null;

  const toggleAddon = (key: keyof typeof addons) =>
    setAddons(prev => ({ ...prev, [key]: !prev[key] }));

  const handleScreenshot = () => {
    const canvas = document.querySelector('canvas');
    if (!canvas) return;
    const link = document.createElement('a');
    link.download = `nugen-casita-${currentPlan.id}.png`;
    link.href = canvas.toDataURL('image/png');
    link.click();
  };

  const addonItems = [
    { key: 'pool',    label: 'Swimming Pool',    shortLabel: 'Pool',    icon: <Waves className="w-4 h-4" />,           description: 'Custom concrete in-ground pool with salt-water filtration.' },
    { key: 'jacuzzi', label: 'Jacuzzi',           shortLabel: 'Jacuzzi', icon: <Bath className="w-4 h-4" />,            description: '6-person hydrotherapy spa with LED lighting.' },
    { key: 'sauna',   label: 'Sauna',             shortLabel: 'Sauna',   icon: <Flame className="w-4 h-4" />,           description: 'Traditional Nordic cedar wood infrared sauna.' },
    { key: 'kitchen', label: 'Outdoor Kitchen',   shortLabel: 'Kitchen', icon: <UtensilsCrossed className="w-4 h-4" />, description: 'Full stainless steel grill station with stone countertops.' },
    { key: 'fencing', label: 'Fencing',           shortLabel: 'Fence',   icon: <Fence className="w-4 h-4" />,           description: 'Modern privacy fencing with integrated ambient lighting.' },
  ];

  const exteriorSwatches = [
    { key: 'charcoal', label: 'Charcoal', swatch: '#1a1a1a' },
    { key: 'stucco',   label: 'Stucco',   swatch: '#f0ede8' },
    { key: 'wood',     label: 'Cedar',    swatch: '#8b5e3c' },
    { key: 'brick',    label: 'Brick',    swatch: '#8b3a2a' },
    { key: 'concrete', label: 'Concrete', swatch: '#7a7a7a' },
    { key: 'vinyl',    label: 'Vinyl',    swatch: '#dde3e8' },
  ];

  const floorSwatches = [
    { key: 'hardwood_light',    label: 'Light Oak',  swatch: '#c59d70' },
    { key: 'hardwood_dark',     label: 'Walnut',     swatch: '#3d1f0d' },
    { key: 'hardwood_grey',     label: 'Grey Oak',   swatch: '#9ba1a6' },
    { key: 'cherry_wood',       label: 'Cherry',     swatch: '#8b4513' },
    { key: 'white_tile',        label: 'White Tile', swatch: '#f0f0f0' },
    { key: 'slate_tile',        label: 'Slate',      swatch: '#2f4f4f' },
    { key: 'terracotta',        label: 'Terracotta', swatch: '#cc4e28' },
    { key: 'polished_concrete', label: 'Concrete',   swatch: '#7a7a7a' },
    { key: 'carpet_beige',      label: 'Carpet',     swatch: '#e6dbc3' },
  ];

  return (
    <div className="w-full h-screen relative bg-[#050505] overflow-hidden font-sans select-none">
      {!isLoaded && !isHero && <LoadingOverlay />}

      {/* Top bar */}
      {!isHero && (
        <div className="absolute top-0 left-0 right-0 z-50 flex items-center justify-between px-6 py-4">
          <img
            src="/logo.png" alt="NuGen Casitas"
            className={`h-8 w-auto object-contain transition-all duration-300 mix-blend-lighten ${isPanelOpen && !isMobile ? 'opacity-0 invisible' : 'opacity-100 visible'}`}
          />
          <div className="flex items-center gap-3">
            <button onClick={() => setIsPanelOpen(!isPanelOpen)}
              className="bg-black/40 hover:bg-white/10 text-white w-10 h-10 rounded-full backdrop-blur-xl border border-white/10 flex items-center justify-center transition-all hover:border-gold/30"
            ><Settings className="w-4 h-4" /></button>
            <button onClick={onBack}
              className="bg-black/40 hover:bg-red-500/20 text-white w-10 h-10 rounded-full backdrop-blur-xl border border-white/10 flex items-center justify-center transition-all hover:border-red-500/30 hover:text-red-400"
            ><X className="w-5 h-5" /></button>
          </div>
        </div>
      )}

      {/* Desktop sidebar */}
      {!isMobile && !isHero && (
        <div className={`absolute left-6 top-6 bottom-6 w-80 bg-neutral-950/85 backdrop-blur-2xl border border-white/[0.07] rounded-[2.5rem] p-8 flex flex-col shadow-[0_0_80px_-20px_rgba(0,0,0,0.8)] z-50 transition-transform duration-500 ease-out ${
          isPanelOpen ? 'translate-x-0' : '-translate-x-[calc(100%+48px)]'
        }`}>
          <div className="mb-8">
            <img src="/logo.png" alt="NuGen Casitas" className="h-10 w-auto object-contain mb-6 mix-blend-lighten" />
            <div className="text-gold font-black tracking-[0.3em] uppercase text-[10px] mb-2">Interactive Designer</div>
            <h2 className="text-white text-xl font-serif font-bold tracking-tight">EXPLORE & CUSTOMIZE</h2>
          </div>

          <div className="flex-1 overflow-y-auto pr-1 space-y-8 [&::-webkit-scrollbar]:w-[3px] [&::-webkit-scrollbar-track]:bg-transparent [&::-webkit-scrollbar-thumb]:bg-white/10 [&::-webkit-scrollbar-thumb]:rounded-full">
            {/* Model */}
            <div className="space-y-4">
              <div className="flex items-center gap-2 text-neutral-500 text-[10px] font-black uppercase tracking-widest">
                <span className="w-5 h-5 rounded-full bg-gold/20 text-gold flex items-center justify-center text-[9px] font-black">1</span>
                Choose Model
              </div>
              <div className="relative">
                <select value={currentPlan.id} onChange={e => { const p = floorplans.find(f => f.id === e.target.value); if (p) setCurrentPlan(p); }}
                  className="w-full bg-white/[0.04] border border-white/10 rounded-2xl p-4 pr-10 text-white text-sm font-bold focus:border-gold/50 transition-all appearance-none outline-none cursor-pointer hover:bg-white/[0.06]"
                >
                  {floorplans.map(p => <option key={p.id} value={p.id} className="bg-neutral-900">{p.name}</option>)}
                </select>
                <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-500 pointer-events-none" />
              </div>
            </div>

            {/* Exterior */}
            <div className="space-y-4">
              <div className="flex items-center gap-2 text-neutral-500 text-[10px] font-black uppercase tracking-widest">
                <span className="w-5 h-5 rounded-full bg-gold/20 text-gold flex items-center justify-center text-[9px] font-black">2</span>
                Exterior Finish
              </div>
              <div className="grid grid-cols-3 gap-2">
                {exteriorSwatches.map(opt => (
                  <button key={opt.key} onClick={() => setExteriorStyle(opt.key)}
                    className={`flex flex-col items-center gap-2 p-3 rounded-2xl border transition-all ${
                      exteriorStyle === opt.key ? 'border-gold/50 bg-gold/[0.06]' : 'border-white/[0.06] bg-white/[0.02] hover:border-white/15 hover:bg-white/[0.04]'
                    }`}
                  >
                    <div className="w-8 h-8 rounded-xl border border-white/10 shadow-inner" style={{ background: opt.swatch }} />
                    <span className={`text-[9px] font-bold leading-tight ${exteriorStyle === opt.key ? 'text-gold' : 'text-neutral-500'}`}>{opt.label}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Flooring */}
            <div className="space-y-4">
              <div className="flex items-center gap-2 text-neutral-500 text-[10px] font-black uppercase tracking-widest">
                <span className="w-5 h-5 rounded-full bg-gold/20 text-gold flex items-center justify-center text-[9px] font-black">3</span>
                Flooring
              </div>
              <div className="grid grid-cols-3 gap-2">
                {floorSwatches.map(opt => (
                  <button key={opt.key} onClick={() => setFloorStyle(opt.key)}
                    className={`flex flex-col items-center gap-2 p-3 rounded-2xl border transition-all ${
                      floorStyle === opt.key ? 'border-gold/50 bg-gold/[0.06]' : 'border-white/[0.06] bg-white/[0.02] hover:border-white/15 hover:bg-white/[0.04]'
                    }`}
                  >
                    <div className="w-8 h-8 rounded-xl border border-white/10 shadow-inner" style={{ background: opt.swatch }} />
                    <span className={`text-[9px] font-bold leading-tight text-center ${floorStyle === opt.key ? 'text-gold' : 'text-neutral-500'}`}>{opt.label}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Add-ons */}
            <div className="space-y-6">
              <div className="flex items-center gap-2 text-neutral-500 text-[10px] font-black uppercase tracking-widest">
                <span className="w-5 h-5 rounded-full bg-gold/20 text-gold flex items-center justify-center text-[9px] font-black">4</span>
                Add-Ons
              </div>
              <div className="space-y-3">
                {addonItems.map(item => (
                  <button key={item.key} onClick={() => toggleAddon(item.key as any)}
                    className={`w-full flex items-center justify-between p-4 rounded-2xl border transition-all group ${
                      addons[item.key as keyof typeof addons] ? 'bg-gold/[0.08] border-gold/20 hover:border-gold/40' : 'bg-white/[0.03] border-white/[0.06] hover:border-white/15 hover:bg-white/[0.05]'
                    }`}
                  >
                    <div className="flex items-center gap-4 text-left">
                      <div className={`transition-colors shrink-0 ${addons[item.key as keyof typeof addons] ? 'text-gold' : 'text-neutral-500 group-hover:text-neutral-300'}`}>{item.icon}</div>
                      <div>
                        <div className={`text-xs font-bold transition-colors ${addons[item.key as keyof typeof addons] ? 'text-white' : 'text-neutral-400 group-hover:text-neutral-200'}`}>{item.label}</div>
                        <div className="text-[9px] text-neutral-500 font-medium leading-tight mt-0.5">{item.description}</div>
                      </div>
                    </div>
                    <div className={`w-8 h-[18px] shrink-0 rounded-full relative transition-colors duration-300 ${addons[item.key as keyof typeof addons] ? 'bg-gold' : 'bg-neutral-800'}`}>
                      <div className={`absolute top-[2px] w-3.5 h-3.5 rounded-full bg-white shadow-md transition-all duration-300 ${addons[item.key as keyof typeof addons] ? 'left-[12.5px]' : 'left-[2px]'}`} />
                    </div>
                  </button>
                ))}
              </div>
            </div>
          </div>

          <button onClick={onQuote}
            className="mt-8 bg-gold hover:bg-gold-light text-black font-black py-4 rounded-2xl transition-all shadow-xl shadow-gold/10 uppercase tracking-widest text-[10px] hover:shadow-gold/30 active:scale-[0.97]"
          >
            Get My Quote
          </button>
        </div>
      )}

      {/* Mobile bottom panel */}
      {isMobile && !isHero && (
        <div className={`absolute bottom-0 left-0 right-0 z-50 transition-transform duration-500 ${isPanelOpen ? 'translate-y-0' : 'translate-y-[calc(100%-56px)]'}`}>
          <button onClick={() => setIsPanelOpen(!isPanelOpen)} className="w-full flex justify-center py-3">
            <div className="w-10 h-1 rounded-full bg-white/20" />
          </button>
          <div className="bg-neutral-950/90 backdrop-blur-2xl border-t border-white/10 rounded-t-[2rem] px-6 pb-6 pt-2 max-h-[72vh] flex flex-col">
            <div className="flex-1 overflow-y-auto space-y-5 [&::-webkit-scrollbar]:w-[3px] [&::-webkit-scrollbar-track]:bg-transparent [&::-webkit-scrollbar-thumb]:bg-white/10">
              <div className="relative">
                <select value={currentPlan.id} onChange={e => { const p = floorplans.find(f => f.id === e.target.value); if (p) setCurrentPlan(p); }}
                  className="w-full bg-white/[0.04] border border-white/10 rounded-2xl p-3 pr-10 text-white text-sm font-bold focus:border-gold transition-all appearance-none outline-none"
                >
                  {floorplans.map(p => <option key={p.id} value={p.id} className="bg-neutral-900">{p.name}</option>)}
                </select>
                <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-500 pointer-events-none" />
              </div>

              <div>
                <div className="text-neutral-500 text-[10px] font-black uppercase tracking-widest mb-3">Exterior Finish</div>
                <div className="grid grid-cols-6 gap-2">
                  {exteriorSwatches.map(opt => (
                    <button key={opt.key} onClick={() => setExteriorStyle(opt.key)} title={opt.label}
                      className={`aspect-square rounded-xl border-2 transition-all ${exteriorStyle === opt.key ? 'border-gold scale-110' : 'border-white/10'}`}
                      style={{ background: opt.swatch }}
                    />
                  ))}
                </div>
              </div>

              <div>
                <div className="text-neutral-500 text-[10px] font-black uppercase tracking-widest mb-3">Flooring</div>
                <div className="grid grid-cols-5 gap-2">
                  {floorSwatches.map(opt => (
                    <button key={opt.key} onClick={() => setFloorStyle(opt.key)} title={opt.label}
                      className={`aspect-square rounded-xl border-2 transition-all ${floorStyle === opt.key ? 'border-gold scale-110' : 'border-white/10'}`}
                      style={{ background: opt.swatch }}
                    />
                  ))}
                </div>
              </div>

              <div>
                <div className="text-neutral-500 text-[10px] font-black uppercase tracking-widest mb-3">Add-Ons</div>
                <div className="grid grid-cols-5 gap-2">
                  {addonItems.map(item => (
                    <button key={item.key} onClick={() => toggleAddon(item.key as any)}
                      className={`flex flex-col items-center gap-2 py-3 px-2 rounded-2xl border transition-all ${
                        addons[item.key as keyof typeof addons] ? 'bg-gold/10 border-gold/30 text-gold' : 'bg-white/[0.03] border-white/[0.06] text-neutral-500'
                      }`}
                    >
                      {item.icon}
                      <span className="text-[9px] font-bold leading-tight text-center">{item.shortLabel}</span>
                    </button>
                  ))}
                </div>
              </div>
            </div>
            <button onClick={onQuote}
              className="mt-4 shrink-0 w-full bg-gold text-black font-black py-4 rounded-2xl transition-all shadow-xl shadow-gold/10 uppercase tracking-widest text-[10px]"
            >
              Get My Quote
            </button>
          </div>
        </div>
      )}

      {/* 4D Time-of-day toolbar */}
      {!isHero && (
        <div className="absolute bottom-6 left-1/2 -translate-x-1/2 z-50 flex items-center gap-3 bg-neutral-950/85 backdrop-blur-2xl border border-white/[0.07] px-5 py-3 rounded-full shadow-[0_0_60px_-15px_rgba(0,0,0,0.9)]">
          {/* Screenshot */}
          {!isMobile && (
            <button onClick={handleScreenshot} className="p-2 text-neutral-500 hover:text-gold transition-colors rounded-full hover:bg-white/5 shrink-0" title="Screenshot">
              <Camera className="w-4 h-4" />
            </button>
          )}

          {/* Sunrise icon */}
          <Sunrise className="w-4 h-4 text-amber-400/60 shrink-0" />

          {/* Time slider — the "4D" */}
          <div className="flex flex-col items-center gap-1">
            <input
              type="range"
              min={0} max={24} step={0.25}
              value={timeOfDay}
              onChange={e => setTimeOfDay(parseFloat(e.target.value))}
              className="w-36 md:w-52 h-1.5 rounded-full appearance-none cursor-pointer accent-gold bg-white/10"
              style={{
                background: `linear-gradient(to right,
                  #1a0a00 0%,
                  #ff6b35 20%,
                  #ffd580 35%,
                  #fff4e0 50%,
                  #ffd580 65%,
                  #ff6b35 80%,
                  #0a0a1a 100%)`,
              }}
            />
            <span className="text-[9px] font-black text-neutral-500 tracking-widest uppercase">
              {(() => {
                const h = Math.floor(timeOfDay);
                const m = Math.round((timeOfDay % 1) * 60);
                const ampm = h < 12 ? 'AM' : 'PM';
                const h12 = h % 12 || 12;
                return `${h12}:${m.toString().padStart(2,'0')} ${ampm}`;
              })()}
            </span>
          </div>

          {/* Sunset icon */}
          <Sunset className="w-4 h-4 text-orange-400/60 shrink-0" />

          <div className="w-px h-5 bg-white/10 mx-1 shrink-0" />

          {/* Floor plan toggle */}
          <button onClick={() => setShowMinimap(s => !s)}
            className={`p-2 transition-colors rounded-full hover:bg-white/5 shrink-0 ${showMinimap ? 'text-gold' : 'text-neutral-500 hover:text-gold'}`}
            title="Toggle Floor Plan"
          ><MapIcon className="w-4 h-4" /></button>
        </div>
      )}

      {/* Minimap */}
      {showMinimap && !isHero && (
        <FurnishedMinimap plan={currentPlan} onClose={() => setShowMinimap(false)} isMobile={isMobile} />
      )}

      {/* Canvas — orbit only, no physics */}
      <Canvas
        shadows={isMobile ? false : { type: THREE.PCFSoftShadowMap }}
        camera={{ position: [12, 10, 12], fov: 42 }}
        gl={{
          antialias: false,
          powerPreference: 'high-performance',
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: sunParams(timeOfDay).exposure,
          preserveDrawingBuffer: true,
        }}
        dpr={[1, isMobile ? 1.5 : 2]}
      >
        <Suspense fallback={null}>
          <SceneLighting timeOfDay={timeOfDay} isMobile={isMobile} />

          <House
            plan={currentPlan}
            exteriorStyle={exteriorStyle}
            floorStyle={floorStyle}
            counterStyle="white_marble"
            bathroomStyle="subway_tile"
            doorStyle="modern_wood"
            addons={addons}
            showInteriorCutaway={true}
          />

          <ContactShadows
            position={[0, 0.01, 0]}
            opacity={timeOfDay < 6 || timeOfDay > 20 ? 0.85 : 0.55}
            scale={50} blur={2.5} far={5} resolution={512} color="#000000"
          />

          <OrbitControls
            makeDefault
            minPolarAngle={0.1}
            maxPolarAngle={Math.PI / 2.1}
            maxDistance={isHero ? 20 : 40}
            minDistance={isHero ? 10 : 3}
            enableDamping
            dampingFactor={0.03}
            autoRotate={isHero}
            autoRotateSpeed={0.3}
          />

          {!isMobile && (
            <EffectComposer multisampling={0} enableNormalPass>
              <SSAO intensity={12} radius={0.35} luminanceInfluence={0.6} color={new THREE.Color('#000000')} />
              <Bloom intensity={0.3} luminanceThreshold={0.85} luminanceSmoothing={0.9} height={300} />
              <Noise opacity={0.018} />
              <Vignette offset={0.25} darkness={0.55} />
              <SMAA />
            </EffectComposer>
          )}
        </Suspense>
      </Canvas>
    </div>
  );
};

export default Experience;
