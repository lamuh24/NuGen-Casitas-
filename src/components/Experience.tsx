import React, { Suspense, useState, useEffect, useRef } from 'react';
import { Canvas, useThree, useFrame } from '@react-three/fiber';
import { Environment, Html, OrbitControls, ContactShadows } from '@react-three/drei';
import { EffectComposer, SSAO, Vignette, Bloom, Noise, SMAA } from '@react-three/postprocessing';
import { Physics } from '@react-three/cannon';
import * as THREE from 'three';
import { 
  Box, Maximize, Minimize, Camera, Sun, Info, 
  Map as MapIcon, RotateCcw, Play, Plus, X, ChevronDown,
  Waves, Bath, Flame, UtensilsCrossed, Fence, Settings, Home, ZoomIn, ZoomOut, Eye
} from 'lucide-react';
import House from './House';
import Player from './Player';
import { isTouchDevice } from '../store';
import { MobileControls } from './MobileControls';
import { FloorplanData, floorplans } from '../data/floorplans';

interface ExperienceProps {
  plan: FloorplanData;
  onBack: () => void;
  onQuote: () => void;
  isHero?: boolean;
}

// Loading overlay
const LoadingOverlay = () => (
  <div className="absolute inset-0 z-[200] bg-neutral-950 flex flex-col items-center justify-center gap-6 animate-pulse">
    <img 
      src="/logo.png" 
      alt="NuGen Casitas" 
      className="h-20 w-auto object-contain mb-2 mix-blend-lighten"
    />
    <div className="w-48 h-1 bg-neutral-900 rounded-full overflow-hidden">
      <div className="h-full bg-gold rounded-full animate-[loading_2s_ease-in-out_infinite]" style={{ width: '60%' }} />
    </div>
    <p className="text-neutral-500 text-xs font-bold uppercase tracking-widest">Loading 3D Experience</p>
  </div>
);

const FurnishedMinimap: React.FC<{ plan: FloorplanData; onClose: () => void; isMobile: boolean }> = ({ plan, onClose, isMobile }) => {
  const { width, depth } = plan;
  const roomTint = 'rgba(255,255,255,0.035)';
  const furniture = [
    { key: 'sofa', x: -width * 0.25, y: depth * 0.1, w: Math.max(1.1, width * 0.2), h: 0.55, fill: '#f4eee4', label: 'Living' },
    { key: 'coffee', x: -width * 0.2, y: depth * 0.28, w: Math.max(0.8, width * 0.12), h: 0.45, fill: '#a87342' },
    { key: 'kitchen', x: -width * 0.34, y: -depth * 0.38, w: Math.max(1.2, width * 0.24), h: 0.48, fill: '#171717', label: 'Kitchen' },
    { key: 'bath', x: 0, y: -depth * 0.28, w: Math.max(1.1, width * 0.14), h: 0.9, fill: '#e5e7eb', label: 'Bath' },
    { key: 'bed-primary', x: width * 0.32, y: -depth * 0.2, w: Math.max(1.2, width * 0.18), h: 0.85, fill: '#d8efff', label: 'Suite' },
    { key: 'bed-secondary', x: width * 0.32, y: depth * 0.28, w: Math.max(1.0, width * 0.16), h: 0.78, fill: '#d8efff', label: width > 8 ? 'Bed' : '' },
  ];

  return (
    <div className={`absolute ${isMobile ? 'top-20 right-3 w-36' : 'bottom-8 right-8 w-64'} aspect-square bg-neutral-950/88 backdrop-blur-2xl border border-white/[0.08] rounded-[2rem] overflow-hidden shadow-[0_0_60px_-15px_rgba(0,0,0,0.85)] p-4 flex flex-col z-50`}>
      <div className="flex items-center justify-between mb-3">
        <div>
          <div className="text-gold text-[9px] font-black uppercase tracking-[0.28em]">Interior Plan</div>
          <div className="text-white text-xs font-black truncate max-w-40">{plan.name.replace('Nugen ', '')}</div>
        </div>
        <button className="p-1.5 text-neutral-500 hover:text-white rounded-full hover:bg-white/10 transition-all" onClick={onClose} title="Hide interior plan">
          <X className="w-3.5 h-3.5" />
        </button>
      </div>
      <svg 
        viewBox={`${-width/2 - 0.8} ${-depth/2 - 0.8} ${width + 1.6} ${depth + 1.6}`} 
        className="w-full flex-1"
      >
        <defs>
          <filter id="minimapGlow">
            <feGaussianBlur stdDeviation="0.08" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>
        <rect x={-width/2} y={-depth/2} width={width} height={depth} rx="0.12" fill="#15110d" stroke="#C69C6D" strokeWidth="0.12" />
        <rect x={-width/2 + 0.12} y={-depth/2 + 0.12} width={width - 0.24} height={depth - 0.24} fill={roomTint} />
        {furniture.map(item => (
          <g key={item.key}>
            <rect
              x={item.x - item.w / 2}
              y={item.y - item.h / 2}
              width={item.w}
              height={item.h}
              rx="0.08"
              fill={item.fill}
              opacity="0.88"
            />
            {item.label && !isMobile && (
              <text x={item.x} y={item.y + item.h / 2 + 0.22} textAnchor="middle" fill="#a3a3a3" fontSize="0.28" fontWeight="800" letterSpacing="0.04">
                {item.label.toUpperCase()}
              </text>
            )}
          </g>
        ))}
        {plan.walls.map((wall, i) => (
          <line
            key={i}
            x1={wall.start[0]} y1={wall.start[1]}
            x2={wall.end[0]} y2={wall.end[1]}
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
      {!isMobile && <div className="text-[9px] text-neutral-500 font-bold mt-2">Top-down furnished guide for walking the 3D model.</div>}
    </div>
  );
};

const Experience: React.FC<ExperienceProps> = ({ plan: initialPlan, onBack, onQuote, isHero }) => {
  const [currentPlan, setCurrentPlan] = useState<FloorplanData>(initialPlan);
  const [viewMode, setViewMode] = useState<'overhead' | 'walk'>('overhead');
  const [isReady, setIsReady] = useState(false);
  const [isLoaded, setIsLoaded] = useState(false);
  const [isPanelOpen, setIsPanelOpen] = useState(!isHero);
  const [isMobile, setIsMobile] = useState(false);
  const [showMinimap, setShowMinimap] = useState(!isHero);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [teleportTarget, setTeleportTarget] = useState<[number, number, number] | null>(null);
  const [showNavHint, setShowNavHint] = useState(true);

  // Configuration State
  const [exteriorStyle, setExteriorStyle] = useState<string>('charcoal');
  const [floorStyle, setFloorStyle] = useState<string>('hardwood_light');
  const [dayNight, setDayNight] = useState<'day' | 'night'>('day');
  
  // Add-ons State
  const [addons, setAddons] = useState({
    pool: true,
    jacuzzi: false,
    sauna: false,
    kitchen: true,
    fencing: false
  });

  useEffect(() => {
    const mobile = isTouchDevice();
    setIsMobile(mobile);
    setIsReady(true);
    if (mobile) setIsPanelOpen(false);
    
    // Simulate loading
    const timer = setTimeout(() => setIsLoaded(true), 2500);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (viewMode === 'walk') {
      setShowNavHint(true);
      const timer = setTimeout(() => setShowNavHint(false), 6000);
      return () => clearTimeout(timer);
    }
  }, [viewMode]);

  if (!isReady) return null;

  const toggleAddon = (key: keyof typeof addons) => {
    setAddons(prev => ({ ...prev, [key]: !prev[key] }));
  };

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen();
      setIsFullscreen(true);
    } else {
      document.exitFullscreen();
      setIsFullscreen(false);
    }
  };

  const handleScreenshot = () => {
    const canvas = document.querySelector('canvas');
    if (canvas) {
      const link = document.createElement('a');
      link.download = `nugen-casita-${currentPlan.id}.png`;
      link.href = canvas.toDataURL('image/png');
      link.click();
    }
  };

  const addonItems = [
    { 
      key: 'pool', 
      label: 'Swimming Pools', 
      shortLabel: 'Pools', 
      icon: <Waves className="w-4 h-4" />,
      description: 'Custom concrete in-ground pool with salt-water filtration.'
    },
    { 
      key: 'jacuzzi', 
      label: 'Jacuzzi', 
      shortLabel: 'Jacuzzi', 
      icon: <Bath className="w-4 h-4" />,
      description: '6-person hydrotherapy spa with LED lighting.'
    },
    { 
      key: 'sauna', 
      label: 'Saunas', 
      shortLabel: 'Saunas', 
      icon: <Flame className="w-4 h-4" />,
      description: 'Traditional Nordic cedar wood infrared sauna.'
    },
    { 
      key: 'kitchen', 
      label: 'Outdoor Kitchen', 
      shortLabel: 'Kitchen', 
      icon: <UtensilsCrossed className="w-4 h-4" />,
      description: 'Full stainless steel grill station with stone countertops.'
    },
    { 
      key: 'fencing', 
      label: 'Fencing', 
      shortLabel: 'Fencing', 
      icon: <Fence className="w-4 h-4" />,
      description: 'Modern privacy fencing with integrated ambient lighting.'
    },
  ];

  return (
    <div className="w-full h-screen relative bg-[#050505] overflow-hidden font-sans select-none">
      {/* Loading Overlay */}
      {!isLoaded && !isHero && <LoadingOverlay />}

      {/* Top Bar - Logo + Exit */}
      {!isHero && (
        <div className="absolute top-0 left-0 right-0 z-50 flex items-center justify-between px-6 py-4">
          {/* Logo (visible on mobile when panel is closed) */}
          <img 
            src="/logo.png" 
            alt="NuGen Casitas" 
            className={`h-8 w-auto object-contain transition-all duration-300 mix-blend-lighten ${isPanelOpen && !isMobile ? 'opacity-0 invisible' : 'opacity-100 visible'}`}
          />
          
          <div className="flex items-center gap-3">
            {/* Toggle Panel Button */}
            <button 
              onClick={() => setIsPanelOpen(!isPanelOpen)}
              className="bg-black/40 hover:bg-white/10 text-white w-10 h-10 rounded-full backdrop-blur-xl border border-white/10 flex items-center justify-center transition-all hover:border-gold/30"
              title={isPanelOpen ? 'Close panel' : 'Open panel'}
            >
              <Settings className="w-4 h-4" />
            </button>
            {/* Exit */}
            <button 
              onClick={onBack}
              className="bg-black/40 hover:bg-red-500/20 text-white w-10 h-10 rounded-full backdrop-blur-xl border border-white/10 flex items-center justify-center transition-all hover:border-red-500/30 hover:text-red-400"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>
      )}

      {/* EXPLORE & CUSTOMIZE SIDEBAR (DESKTOP) */}
      {!isMobile && !isHero && (
        <div 
          className={`absolute left-6 top-6 bottom-6 w-80 bg-neutral-950/85 backdrop-blur-2xl border border-white/[0.07] rounded-[2.5rem] p-8 flex flex-col shadow-[0_0_80px_-20px_rgba(0,0,0,0.8)] z-50 transition-transform duration-500 ease-out ${
            isPanelOpen ? 'translate-x-0' : '-translate-x-[calc(100%+48px)]'
          }`}
        >
          <div className="mb-8">
            <img 
              src="/logo.png" 
              alt="NuGen Casitas" 
              className="h-10 w-auto object-contain mb-6 mix-blend-lighten"
            />
            <div className="text-gold font-black tracking-[0.3em] uppercase text-[10px] mb-2">Interactive Designer</div>
            <h2 className="text-white text-xl font-serif font-bold tracking-tight">EXPLORE & CUSTOMIZE</h2>
          </div>

          <div className="flex-1 overflow-y-auto pr-2 space-y-8 scrollbar-hide">
            {/* 1. CHOOSE MODEL */}
            <div className="space-y-4">
              <div className="flex items-center gap-2 text-neutral-500 text-[10px] font-black uppercase tracking-widest">
                <span className="w-5 h-5 rounded-full bg-gold/20 text-gold flex items-center justify-center text-[9px] font-black">1</span>
                Choose Model
              </div>
              <div className="relative">
                <select 
                  value={currentPlan.id}
                  onChange={(e) => {
                    const newPlan = floorplans.find(p => p.id === e.target.value);
                    if (newPlan) setCurrentPlan(newPlan);
                  }}
                  className="w-full bg-white/[0.04] border border-white/10 rounded-2xl p-4 pr-10 text-white text-sm font-bold focus:border-gold/50 transition-all appearance-none outline-none cursor-pointer hover:bg-white/[0.06]"
                >
                  {floorplans.map(p => (
                    <option key={p.id} value={p.id} className="bg-neutral-900">{p.name}</option>
                  ))}
                </select>
                <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-500 pointer-events-none" />
              </div>
            </div>

            {/* 2. ADD-ONS */}
            <div className="space-y-6">
              <div className="flex items-center gap-2 text-neutral-500 text-[10px] font-black uppercase tracking-widest">
                <span className="w-5 h-5 rounded-full bg-gold/20 text-gold flex items-center justify-center text-[9px] font-black">2</span>
                Add-Ons
              </div>
              <div className="space-y-3">
                {addonItems.map(item => (
                  <button
                    key={item.key}
                    onClick={() => toggleAddon(item.key as any)}
                    className={`w-full flex items-center justify-between p-4 rounded-2xl border transition-all group ${
                      addons[item.key as keyof typeof addons] 
                        ? 'bg-gold/[0.08] border-gold/20 hover:border-gold/40' 
                        : 'bg-white/[0.03] border-white/[0.06] hover:border-white/15 hover:bg-white/[0.05]'
                    }`}
                  >
                    <div className="flex items-center gap-4 text-left">
                      <div className={`transition-colors shrink-0 ${addons[item.key as keyof typeof addons] ? 'text-gold' : 'text-neutral-500 group-hover:text-neutral-300'}`}>
                        {item.icon}
                      </div>
                      <div>
                        <div className={`text-xs font-bold transition-colors ${addons[item.key as keyof typeof addons] ? 'text-white' : 'text-neutral-400 group-hover:text-neutral-200'}`}>
                          {item.label}
                        </div>
                        <div className="text-[9px] text-neutral-500 font-medium leading-tight mt-0.5">
                          {item.description}
                        </div>
                      </div>
                    </div>
                    {/* Toggle Switch */}
                    <div className={`w-8 h-[18px] shrink-0 rounded-full relative transition-colors duration-300 ${addons[item.key as keyof typeof addons] ? 'bg-gold' : 'bg-neutral-800'}`}>
                      <div className={`absolute top-[2px] w-3.5 h-3.5 rounded-full bg-white shadow-md transition-all duration-300 ${addons[item.key as keyof typeof addons] ? 'left-[12.5px]' : 'left-[2px]'}`} />
                    </div>
                  </button>
                ))}
              </div>
            </div>
          </div>

          <button 
            onClick={onQuote}
            className="mt-8 bg-gold hover:bg-gold-light text-black font-black py-4 rounded-2xl transition-all shadow-xl shadow-gold/10 uppercase tracking-widest text-[10px] hover:shadow-gold/30 active:scale-[0.97]"
          >
            Get My Quote
          </button>
        </div>
      )}

      {/* MOBILE BOTTOM PANEL */}
      {isMobile && !isHero && (
        <div className={`absolute bottom-0 left-0 right-0 z-50 transition-transform duration-500 ${isPanelOpen ? 'translate-y-0' : 'translate-y-[calc(100%-60px)]'}`}>
          {/* Pull Handle */}
          <button 
            onClick={() => setIsPanelOpen(!isPanelOpen)}
            className="w-full flex justify-center py-3"
          >
            <div className="w-10 h-1 rounded-full bg-white/20" />
          </button>
          
          <div className="bg-neutral-950/90 backdrop-blur-2xl border-t border-white/10 rounded-t-[2rem] px-6 pb-8 pt-2">
            {/* Enter Home / Orbit Toggle (Mobile) */}
            <div className="mb-4">
              <button 
                onClick={() => {
                  const newMode = viewMode === 'overhead' ? 'walk' : 'overhead';
                  setViewMode(newMode);
                  if (newMode === 'walk') setIsPanelOpen(false);
                }}
                className={`w-full flex items-center justify-center gap-3 py-4 rounded-2xl font-black uppercase tracking-widest text-[10px] transition-all shadow-lg ${
                  viewMode === 'walk' 
                    ? 'bg-neutral-800 text-white border border-white/10' 
                    : 'bg-gold text-black shadow-gold/20'
                }`}
              >
                {viewMode === 'walk' ? (
                  <>
                    <MapIcon className="w-4 h-4" />
                    <span>Exit to Orbit View</span>
                  </>
                ) : (
                  <>
                    <Home className="w-4 h-4" />
                    <span>Enter Home</span>
                  </>
                )}
              </button>
            </div>

            {/* Model Selector */}
            <div className="mb-6">
              <div className="relative">
                <select 
                  value={currentPlan.id}
                  onChange={(e) => {
                    const newPlan = floorplans.find(p => p.id === e.target.value);
                    if (newPlan) setCurrentPlan(newPlan);
                  }}
                  className="w-full bg-white/[0.04] border border-white/10 rounded-2xl p-3 pr-10 text-white text-sm font-bold focus:border-gold transition-all appearance-none outline-none"
                >
                  {floorplans.map(p => (
                    <option key={p.id} value={p.id} className="bg-neutral-900">{p.name}</option>
                  ))}
                </select>
                <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-500 pointer-events-none" />
              </div>
            </div>

            {/* Add-ons label */}
            <div className="text-neutral-500 text-[10px] font-black uppercase tracking-widest mb-4">ADD-ONS</div>

            {/* Add-ons Icon Grid (Mobile) */}
            <div className="grid grid-cols-5 gap-2 mb-6">
              {addonItems.map(item => (
                <button
                  key={item.key}
                  onClick={() => toggleAddon(item.key as any)}
                  className={`flex flex-col items-center gap-2 py-3 px-2 rounded-2xl border transition-all ${
                    addons[item.key as keyof typeof addons] 
                      ? 'bg-gold/10 border-gold/30 text-gold' 
                      : 'bg-white/[0.03] border-white/[0.06] text-neutral-500'
                  }`}
                >
                  {item.icon}
                  <span className="text-[9px] font-bold leading-tight text-center">{item.shortLabel}</span>
                </button>
              ))}
            </div>

            {/* Get Quote Button */}
            <button 
              onClick={onQuote}
              className="w-full bg-gold hover:bg-gold-light text-black font-black py-4 rounded-2xl transition-all shadow-xl shadow-gold/10 uppercase tracking-widest text-[10px]"
            >
              Get My Quote
            </button>
          </div>
        </div>
      )}

      {/* BOTTOM TOOLBAR (Desktop) */}
      {!isMobile && !isHero && (
        <div className="absolute bottom-8 left-1/2 -translate-x-1/2 z-50 flex items-center gap-1 bg-neutral-950/80 backdrop-blur-2xl border border-white/[0.07] px-4 py-2 rounded-full shadow-[0_0_60px_-15px_rgba(0,0,0,0.8)]">
          <button 
            onClick={() => {
              setViewMode('overhead');
              setTeleportTarget(null);
            }}
            className="p-3 text-neutral-500 hover:text-gold transition-colors rounded-full hover:bg-white/5" 
            title="Reset View"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
          <button 
            onClick={handleScreenshot}
            className="p-3 text-neutral-500 hover:text-gold transition-colors rounded-full hover:bg-white/5" 
            title="Screenshot"
          >
            <Camera className="w-4 h-4" />
          </button>
          {/* Central Walk/Orbit Toggle */}
          <button 
            onClick={() => setViewMode(viewMode === 'overhead' ? 'walk' : 'overhead')}
            className={`w-12 h-12 flex items-center justify-center rounded-full transition-all mx-1 ${
              viewMode === 'walk' 
                ? 'bg-gold text-black scale-110 shadow-lg shadow-gold/30' 
                : 'text-neutral-400 hover:text-white hover:bg-white/5'
            }`}
            title={viewMode === 'walk' ? 'Switch to Orbit View' : 'Switch to Walk Mode'}
          >
            {viewMode === 'walk' ? <Eye className="w-5 h-5" /> : <Play className="w-5 h-5" />}
          </button>
          <button 
            onClick={() => setDayNight(dayNight === 'day' ? 'night' : 'day')}
            className={`p-3 transition-colors rounded-full hover:bg-white/5 ${dayNight === 'night' ? 'text-gold' : 'text-neutral-500 hover:text-gold'}`}
            title="Toggle Lighting"
          >
            <Sun className="w-4 h-4" />
          </button>
          <button 
            onClick={() => setShowMinimap(!showMinimap)}
            className={`p-3 transition-colors rounded-full hover:bg-white/5 ${showMinimap ? 'text-gold' : 'text-neutral-500 hover:text-gold'}`}
            title="Toggle Minimap"
          >
            <MapIcon className="w-4 h-4" />
          </button>
          <div className="w-px h-6 bg-white/10 mx-1" />
          <div className="flex items-center">
            <button 
              className="p-3 text-neutral-500 hover:text-gold transition-colors rounded-full hover:bg-white/5" 
              title="Zoom In"
              onClick={() => {
                alert('Use mouse wheel to zoom in for more precision.');
              }}
            >
              <ZoomIn className="w-4 h-4" />
            </button>
            <button 
              className="p-3 text-neutral-500 hover:text-gold transition-colors rounded-full hover:bg-white/5" 
              title="Zoom Out"
              onClick={() => {
                alert('Use mouse wheel to zoom out for more precision.');
              }}
            >
              <ZoomOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* FURNISHED INTERIOR MINIMAP */}
      {showMinimap && !isHero && (
        <FurnishedMinimap plan={currentPlan} onClose={() => setShowMinimap(false)} isMobile={isMobile} />
      )}

      {/* 3D Canvas */}
      <Canvas
        shadows={isMobile ? false : { type: THREE.PCFShadowMap }}
        camera={{ position: [12, 12, 12], fov: 45 }}
        gl={{ 
          antialias: false, // Using SMAA instead
          powerPreference: "high-performance",
          toneMapping: THREE.ACESFilmicToneMapping, 
          toneMappingExposure: dayNight === 'day' ? 1.0 : 0.4,
          preserveDrawingBuffer: true
        }}
        dpr={[1, 2]} // Higher resolution on high-DPI screens
        onCreated={() => {
          // Canvas created but models may still load
        }}
      >
        <Suspense fallback={null}>
          <Environment preset={dayNight === 'day' ? "sunset" : "night"} background={false} blur={0.8} />
          
          {/* Sky gradient */}
          <color attach="background" args={[dayNight === 'day' ? '#0a0f15' : '#020406']} />
          <fog attach="fog" args={[dayNight === 'day' ? '#0a0f15' : '#020406', 25, 70]} />

          {/* Lighting — warm golden hour or cool moonlight */}
          {/* Lighting — warm golden hour or cool moonlight */}
          <ambientLight intensity={dayNight === 'day' ? 0.2 : 0.05} color={dayNight === 'day' ? "#ffe8ca" : "#4444ff"} />
          <directionalLight 
            position={[20, 30, 10]} 
            intensity={dayNight === 'day' ? 2.2 : 0.2} 
            castShadow 
            shadow-bias={-0.0001}
            shadow-mapSize={[1024, 1024]}
            color={dayNight === 'day' ? "#ffecd2" : "#88aaff"}
          />
          {/* Accent fill light */}
          <directionalLight 
            position={[-15, 10, -10]} 
            intensity={dayNight === 'day' ? 0.4 : 0.1} 
            color="#88aaff"
          />
          {/* Warm rim light */}
          <pointLight position={[0, 8, -15]} intensity={dayNight === 'day' ? 0.5 : 0.1} color="#ffaa44" distance={40} decay={2} />

          <Physics gravity={[0, -9.81, 0]}>
            <House 
              plan={currentPlan} 
              exteriorStyle={exteriorStyle} 
              floorStyle={floorStyle}
              counterStyle="white_marble"
              bathroomStyle="subway_tile"
              doorStyle="modern_wood"
              addons={addons}
              showInteriorCutaway={viewMode === 'overhead'}
              onFloorClick={(pos) => {
                if (viewMode === 'walk') setTeleportTarget(pos);
              }}
            />
            {viewMode === 'walk' && (
              <Player 
                startPosition={currentPlan.startPosition} 
                teleportTarget={teleportTarget}
                onTeleportComplete={() => setTeleportTarget(null)}
              />
            )}
          </Physics>

          {/* Contact Shadows for Grounding */}
          <ContactShadows 
            position={[0, 0, 0]} 
            opacity={0.4} 
            scale={40} 
            blur={2} 
            far={4} 
            resolution={256} 
            color="#000000"
          />

          {viewMode === 'overhead' ? (
            <OrbitControls 
              makeDefault 
              minPolarAngle={0.1} 
              maxPolarAngle={Math.PI / 2.1} 
              maxDistance={isHero ? 20 : 40}
              minDistance={isHero ? 10 : 3}
              enableDamping
              dampingFactor={0.03} // Smoother feel
              autoRotate={isHero}
              autoRotateSpeed={0.3}
            />
          ) : null}

          {/* Post-processing */}
          {!isMobile && (
            <EffectComposer multisampling={0} enableNormalPass>
              <SSAO 
                intensity={15}
                radius={0.4}
                luminanceInfluence={0.5}
                color={new THREE.Color('#000000')}
              />
              <Bloom 
                intensity={0.4}
                luminanceThreshold={0.8}
                luminanceSmoothing={0.9}
                height={300}
              />
              <Noise opacity={0.02} />
              <Vignette offset={0.3} darkness={0.6} />
              <SMAA />
            </EffectComposer>
          )}
        </Suspense>
      </Canvas>
      
      {isMobile && viewMode === 'walk' && <MobileControls />}

      {/* Navigation Hint (Desktop Walk Mode) */}
      {viewMode === 'walk' && !isMobile && showNavHint && (
        <div className="absolute top-24 left-1/2 -translate-x-1/2 z-[100] pointer-events-none">
          <div className="bg-black/80 backdrop-blur-xl border border-gold/30 px-8 py-4 rounded-3xl flex flex-col items-center gap-2 shadow-2xl animate-in fade-in slide-in-from-top-4 duration-700">
            <div className="flex items-center gap-6">
              <div className="flex flex-col items-center gap-1">
                <div className="w-10 h-10 rounded-xl bg-gold/20 flex items-center justify-center border border-gold/40 text-gold font-black text-xs">
                  WASD
                </div>
                <span className="text-[9px] font-black uppercase text-gold">Walk</span>
                <span className="text-[10px] text-white/70 font-medium">Keyboard</span>
              </div>
              <div className="w-px h-12 bg-white/10" />
              <div className="flex flex-col items-center gap-1">
                <div className="w-10 h-10 rounded-xl bg-gold/20 flex items-center justify-center border border-gold/40">
                  <Eye className="w-5 h-5 text-gold" />
                </div>
                <span className="text-[9px] font-black uppercase text-gold">Look</span>
                <span className="text-[10px] text-white/70 font-medium">Move Mouse</span>
              </div>
              <div className="w-px h-12 bg-white/10" />
              <div className="flex flex-col items-center gap-1">
                <div className="w-10 h-10 rounded-xl bg-gold/20 flex items-center justify-center border border-gold/40">
                  <div className="w-4 h-4 rounded-full border-2 border-gold border-t-transparent animate-spin" />
                </div>
                <span className="text-[9px] font-black uppercase text-gold">Slide</span>
                <span className="text-[10px] text-white/70 font-medium">Hold Click</span>
              </div>
            </div>
            <p className="text-[10px] text-gold/60 font-black uppercase tracking-[0.2em] mt-2">Professional Grade Controls Enabled</p>
          </div>
        </div>
      )}
    </div>
  );
};

export default Experience;
