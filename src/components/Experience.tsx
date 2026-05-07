import React, { Suspense, useState, useEffect, useRef } from 'react';
import { Canvas, useThree, useFrame } from '@react-three/fiber';
import { PointerLockControls, Environment, Html, OrbitControls } from '@react-three/drei';
import { EffectComposer, SSAO, Vignette } from '@react-three/postprocessing';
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

const Experience: React.FC<ExperienceProps> = ({ plan: initialPlan, onBack, onQuote, isHero }) => {
  const [currentPlan, setCurrentPlan] = useState<FloorplanData>(initialPlan);
  const [viewMode, setViewMode] = useState<'overhead' | 'walk'>('overhead');
  const [isReady, setIsReady] = useState(false);
  const [isLoaded, setIsLoaded] = useState(false);
  const [isPanelOpen, setIsPanelOpen] = useState(!isHero);
  const [isMobile, setIsMobile] = useState(false);
  const [showMinimap, setShowMinimap] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);

  // Configuration State
  const [exteriorStyle, setExteriorStyle] = useState<string>('charcoal');
  const [floorStyle, setFloorStyle] = useState<string>('hardwood_light');
  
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
            className="p-3 text-neutral-500 hover:text-gold transition-colors rounded-full hover:bg-white/5" 
            title="Reset View"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
          <button 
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
            className="p-3 text-neutral-500 hover:text-gold transition-colors rounded-full hover:bg-white/5" 
            title="Lighting"
          >
            <Sun className="w-4 h-4" />
          </button>
          <button 
            className="p-3 text-neutral-500 hover:text-gold transition-colors rounded-full hover:bg-white/5" 
            title="Toggle Objects"
          >
            <Home className="w-4 h-4" />
          </button>
          <div className="w-px h-6 bg-white/10 mx-1" />
          <button 
            className="p-3 text-neutral-500 hover:text-gold transition-colors rounded-full hover:bg-white/5" 
            title="Zoom In"
          >
            <ZoomIn className="w-4 h-4" />
          </button>
          <button 
            className="p-3 text-neutral-500 hover:text-gold transition-colors rounded-full hover:bg-white/5" 
            title="Zoom Out"
          >
            <ZoomOut className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* MINIMAP (BOTTOM RIGHT) */}
      {showMinimap && !isMobile && !isHero && (
        <div className="absolute bottom-8 right-8 w-44 aspect-square bg-neutral-950/80 backdrop-blur-2xl border border-white/[0.07] rounded-[2rem] overflow-hidden shadow-[0_0_60px_-15px_rgba(0,0,0,0.8)] p-4 flex flex-col items-center justify-center">
           {/* Mini floorplan SVG preview */}
           <svg 
             viewBox={`${-currentPlan.width/2 - 1} ${-currentPlan.depth/2 - 1} ${currentPlan.width + 2} ${currentPlan.depth + 2}`} 
             className="w-full h-full opacity-40"
           >
             <rect 
               x={-currentPlan.width/2} y={-currentPlan.depth/2} 
               width={currentPlan.width} height={currentPlan.depth} 
               fill="rgba(198, 156, 109, 0.05)" 
               stroke="#C69C6D" 
               strokeWidth="0.15"
             />
             {currentPlan.walls.map((wall, i) => (
               <line
                 key={i}
                 x1={wall.start[0]} y1={wall.start[1]}
                 x2={wall.end[0]} y2={wall.end[1]}
                 stroke={wall.isExterior ? "#C69C6D" : "#555"}
                 strokeWidth={wall.isExterior ? 0.2 : 0.1}
               />
             ))}
             {/* Indicator dot */}
             <circle cx={0} cy={0} r={0.3} fill="#C69C6D">
               <animate attributeName="r" values="0.2;0.4;0.2" dur="2s" repeatCount="indefinite" />
               <animate attributeName="opacity" values="1;0.4;1" dur="2s" repeatCount="indefinite" />
             </circle>
           </svg>
           <div className="text-[8px] font-black uppercase text-neutral-600 tracking-widest mt-1">{currentPlan.name.split(' ').slice(1, 3).join(' ')}</div>
           <div className="absolute top-2 right-2 p-1 opacity-30 hover:opacity-100 cursor-pointer transition-opacity" onClick={() => setShowMinimap(false)}>
             <X className="w-3 h-3 text-neutral-400" />
           </div>
        </div>
      )}

      {/* 3D Canvas */}
      <Canvas
        shadows={!isMobile}
        camera={{ position: [12, 12, 12], fov: 45 }}
        gl={{ 
          antialias: !isMobile, 
          toneMapping: THREE.ACESFilmicToneMapping, 
          toneMappingExposure: 1.2
        }}
        onCreated={() => {
          // Canvas created but models may still load
        }}
      >
        <Suspense fallback={null}>
          <Environment preset="apartment" background={false} />
          
          {/* Sky gradient */}
          <color attach="background" args={['#0a0f15']} />
          <fog attach="fog" args={['#0a0f15', 25, 70]} />

          {/* Lighting — warm golden hour */}
          <ambientLight intensity={0.35} color="#ffe8ca" />
          <directionalLight 
            position={[20, 30, 10]} 
            intensity={2.8} 
            castShadow 
            shadow-bias={-0.0001}
            shadow-mapSize={[2048, 2048]}
            color="#ffecd2"
          />
          {/* Accent fill light */}
          <directionalLight 
            position={[-15, 10, -10]} 
            intensity={0.4} 
            color="#88aaff"
          />
          {/* Warm rim light */}
          <pointLight position={[0, 8, -15]} intensity={0.5} color="#ffaa44" distance={40} decay={2} />

          <Physics gravity={[0, -9.81, 0]}>
            <House 
              plan={currentPlan} 
              exteriorStyle={exteriorStyle} 
              floorStyle={floorStyle}
              counterStyle="white_marble"
              bathroomStyle="subway_tile"
              doorStyle="modern_wood"
              addons={addons}
            />
            {viewMode === 'walk' && <Player startPosition={currentPlan.startPosition} />}
          </Physics>

          {viewMode === 'overhead' ? (
            <OrbitControls 
              makeDefault 
              minPolarAngle={0.2} 
              maxPolarAngle={Math.PI / 2.1} 
              maxDistance={isHero ? 20 : 30}
              minDistance={isHero ? 10 : 5}
              enableDamping
              dampingFactor={0.05}
              autoRotate={isHero}
              autoRotateSpeed={0.5}
            />
          ) : (
            !isMobile && !isHero && <PointerLockControls />
          )}

          {/* Post-processing */}
          {!isMobile && (
            <EffectComposer>
              <Vignette offset={0.3} darkness={0.6} />
            </EffectComposer>
          )}
        </Suspense>
      </Canvas>
      
      {isMobile && viewMode === 'walk' && <MobileControls />}
    </div>
  );
};

export default Experience;
