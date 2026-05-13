import React, { Suspense, useState, useEffect, useMemo } from 'react';
import { Canvas } from '@react-three/fiber';
import { Environment, OrbitControls, Sky, useTexture } from '@react-three/drei';
import * as THREE from 'three';
import { X, ChevronDown, ChevronUp, Smartphone, Box } from 'lucide-react';
import { FloorplanData, floorplans } from '../data/floorplans';
import { RealismHomeShell, RealismExteriorAssets } from './RealismAssets';
import { isTouchDevice } from '../store';
import {
  getFloorTexture, getTileTexture, getGenericColorMap,
  getCheckeredTexture, getCarpetTexture,
} from '../utils/textures';

// ---------------------------------------------------------------------------
// Exterior finish options
// ---------------------------------------------------------------------------

interface ExteriorOption {
  key: string;
  label: string;
  color: string;       // tint applied to the GLB shell
  accent: string;      // swatch colour shown in UI
  roughness: number;
  metalness: number;
}

const EXTERIOR_OPTIONS: ExteriorOption[] = [
  { key: 'obsidian',  label: 'Obsidian',     color: '#0a0a0a', accent: '#1a1a1a', roughness: 0.4,  metalness: 0.35 },
  { key: 'arctic',    label: 'Arctic White',  color: '#f5f5f0', accent: '#e8e8e0', roughness: 0.5,  metalness: 0.05 },
  { key: 'cedar',     label: 'Cedar',         color: '#7a4830', accent: '#8b5e3c', roughness: 0.65, metalness: 0.03 },
  { key: 'slate',     label: 'Slate Gray',    color: '#4a5568', accent: '#718096', roughness: 0.7,  metalness: 0.1  },
  { key: 'bronze',    label: 'Bronze',        color: '#8b6914', accent: '#C69C6D', roughness: 0.45, metalness: 0.55 },
  { key: 'forest',    label: 'Forest',        color: '#2d4a2d', accent: '#3d6b3d', roughness: 0.75, metalness: 0.02 },
];

// ---------------------------------------------------------------------------
// Floor options
// ---------------------------------------------------------------------------

interface FloorOption {
  key: string;
  label: string;
  swatch: string;
}

const FLOOR_OPTIONS: FloorOption[] = [
  { key: 'hardwood_light', label: 'Light Oak',    swatch: '#c59d70' },
  { key: 'hardwood_dark',  label: 'Dark Walnut',  swatch: '#3d1f0d' },
  { key: 'hardwood_grey',  label: 'Grey Oak',     swatch: '#9ba1a6' },
  { key: 'white_tile',     label: 'White Tile',   swatch: '#f0f0f0' },
  { key: 'slate_tile',     label: 'Slate',        swatch: '#2f4f4f' },
  { key: 'polished_concrete', label: 'Concrete',  swatch: '#7a7a7a' },
];

// ---------------------------------------------------------------------------
// Floor mesh — rendered inside the scene (no physics needed)
// ---------------------------------------------------------------------------

const FloorMesh: React.FC<{ width: number; depth: number; floorStyle: string }> = ({
  width, depth, floorStyle,
}) => {
  const [warmFloorTex] = useTexture([
    '/assets/realism/textures/warm-herringbone-floor_1k.png?v=20260509b',
  ]) as THREE.Texture[];

  const activeFloorBase = useMemo(() => {
    switch (floorStyle) {
      case 'hardwood_dark':     return getFloorTexture('#5c4033', '#2a1a10');
      case 'hardwood_grey':     return getFloorTexture('#9ba1a6', '#60646b');
      case 'white_tile':        return getTileTexture('#f0f0f0', '#cccccc', 64);
      case 'slate_tile':        return getTileTexture('#2f4f4f', '#1a2f2f', 128);
      case 'polished_concrete': return getGenericColorMap('#7a7a7a');
      case 'checkered':         return getCheckeredTexture();
      case 'carpet_beige':      return getCarpetTexture('#e6dbc3');
      case 'hardwood_light':
      default:                  return warmFloorTex;
    }
  }, [floorStyle, warmFloorTex]);

  const floorMap = useMemo(() => {
    const t = activeFloorBase.clone();
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(width * 0.25, depth * 0.25);
    t.needsUpdate = true;
    return t;
  }, [activeFloorBase, width, depth]);

  return (
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
      <planeGeometry args={[width, depth]} />
      <meshPhysicalMaterial
        map={floorMap}
        roughness={0.18}
        metalness={0.04}
        clearcoat={1}
        clearcoatRoughness={0.06}
        reflectivity={0.9}
      />
    </mesh>
  );
};

// ---------------------------------------------------------------------------
// Grass ground plane
// ---------------------------------------------------------------------------

const GroundMesh: React.FC = () => {
  const [grassTex] = useTexture([
    '/assets/realism/textures/tropical-grass-ground_1k.png?v=20260509b',
  ]) as THREE.Texture[];

  const grassMap = useMemo(() => {
    const t = grassTex.clone();
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(24, 24);
    t.needsUpdate = true;
    return t;
  }, [grassTex]);

  return (
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.06, 0]} receiveShadow>
      <planeGeometry args={[200, 200]} />
      <meshStandardMaterial color="#708a55" map={grassMap} roughness={1} />
    </mesh>
  );
};

// ---------------------------------------------------------------------------
// The 3D scene — shell + environment only, no physics
// ---------------------------------------------------------------------------

const SpinScene: React.FC<{
  plan: FloorplanData;
  exteriorColor: string;
  floorStyle: string;
}> = ({ plan, exteriorColor, floorStyle }) => {
  return (
    <>
      {/* Procedural sky — golden afternoon default */}
      <Sky
        distance={450000}
        sunPosition={[60, 25, -20]}
        turbidity={4}
        rayleigh={0.5}
        mieCoefficient={0.004}
        mieDirectionalG={0.97}
      />

      {/* Real HDRI for reflections & ambient — same as desktop */}
      <Environment
        files="/assets/realism/hdr/venice_sunset_1k.hdr"
        background={false}
        environmentIntensity={1.6}
      />

      <fog attach="fog" args={['#d4e8f5', 40, 90]} />

      {/* Sun */}
      <directionalLight position={[60, 35, -20]} intensity={3.2} color="#fff4e0" castShadow={false} />
      {/* Sky fill */}
      <hemisphereLight args={['#b0d8f8' as any, '#708a55' as any, 0.85]} />
      {/* Warm bounce */}
      <directionalLight position={[-20, 8, -15]} intensity={0.55} color="#ffd580" />
      {/* Interior glow */}
      <pointLight position={[0, 2.5, 0]} intensity={0.4} color="#ffb84d" distance={16} decay={2} />

      <Suspense fallback={null}>
        <GroundMesh />
        <FloorMesh width={plan.width} depth={plan.depth} floorStyle={floorStyle} />
        <RealismHomeShell plan={plan} showInteriorCutaway={false} exteriorColor={exteriorColor} />
        <RealismExteriorAssets plan={plan} />
      </Suspense>

      <OrbitControls
        makeDefault
        autoRotate
        autoRotateSpeed={0.55}
        enableDamping
        dampingFactor={0.05}
        minPolarAngle={0.2}
        maxPolarAngle={Math.PI / 2.05}
        minDistance={6}
        maxDistance={35}
        enablePan={false}
      />
    </>
  );
};

// ---------------------------------------------------------------------------
// AR button — native AR on iOS/Android, no library needed
// ---------------------------------------------------------------------------

const ARButton: React.FC<{ plan: FloorplanData }> = ({ plan }) => {
  const shellPath = plan.id.includes('40ft')
    ? '/assets/realism/models/home-shell-40ft.glb'
    : plan.id.includes('30ft')
    ? '/assets/realism/models/home-shell-30ft.glb'
    : '/assets/realism/models/home-shell-20ft.glb';

  const isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent);
  const isAndroid = /Android/.test(navigator.userAgent);

  if (isAndroid) {
    const glbAbsolute = `${window.location.origin}${shellPath}`;
    const sceneViewerUrl =
      `intent://arvr.google.com/scene-viewer/1.0` +
      `?file=${encodeURIComponent(glbAbsolute)}` +
      `&mode=ar_preferred` +
      `&title=${encodeURIComponent('NuGen Casita')}` +
      `#Intent;scheme=https;package=com.google.android.googlequicksearchbox;action=android.intent.action.VIEW;end;`;

    return (
      <a
        href={sceneViewerUrl}
        className="flex items-center gap-2 bg-white/10 hover:bg-white/20 border border-white/20 text-white text-xs font-bold px-4 py-2.5 rounded-2xl transition-all active:scale-95"
      >
        <Smartphone className="w-4 h-4 text-gold shrink-0" />
        View in AR
      </a>
    );
  }

  if (isIOS) {
    // USDZ files needed for iOS Quick Look — show placeholder until converted
    return (
      <button
        onClick={() => alert('iOS AR preview coming soon. USDZ file generation in progress.')}
        className="flex items-center gap-2 bg-white/10 border border-white/20 text-white/50 text-xs font-bold px-4 py-2.5 rounded-2xl cursor-not-allowed"
      >
        <Smartphone className="w-4 h-4 shrink-0" />
        AR (iOS soon)
      </button>
    );
  }

  return null;
};

// ---------------------------------------------------------------------------
// Main SpinViewer component
// ---------------------------------------------------------------------------

interface SpinViewerProps {
  plan: FloorplanData;
  onBack: () => void;
  onQuote: () => void;
  onFullExperience: () => void;
}

const SpinViewer: React.FC<SpinViewerProps> = ({ plan: initialPlan, onBack, onQuote, onFullExperience }) => {
  const [currentPlan, setCurrentPlan] = useState<FloorplanData>(initialPlan);
  const [exteriorKey, setExteriorKey] = useState('obsidian');
  const [floorStyle, setFloorStyle] = useState('hardwood_light');
  const [sheetOpen, setSheetOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<'exterior' | 'floor' | 'model'>('exterior');
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => { setIsMounted(true); }, []);

  const exterior = useMemo(
    () => EXTERIOR_OPTIONS.find(o => o.key === exteriorKey) ?? EXTERIOR_OPTIONS[0],
    [exteriorKey],
  );

  if (!isMounted) return null;

  return (
    <div className="fixed inset-0 z-10 bg-[#080c10] flex flex-col overflow-hidden">

      {/* ── Top bar ── */}
      <div className="absolute top-0 left-0 right-0 z-50 flex items-center justify-between px-4 py-4 pointer-events-none">
        <img
          src="/logo.png"
          alt="NuGen Casitas"
          className="h-7 w-auto object-contain mix-blend-lighten pointer-events-auto"
        />
        <div className="flex items-center gap-2 pointer-events-auto">
          <ARButton plan={currentPlan} />
          <button
            onClick={onBack}
            className="w-9 h-9 rounded-full bg-black/50 backdrop-blur border border-white/10 flex items-center justify-center text-white/70 hover:text-white active:scale-95 transition-all"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* ── 3D Canvas ── */}
      <Canvas
        camera={{ position: [14, 10, 14], fov: 42 }}
        gl={{
          antialias: false,
          powerPreference: 'high-performance',
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 1.05,
        }}
        dpr={[1, 1.5]}
        shadows={false}
        style={{ flex: 1 }}
      >
        <SpinScene
          plan={currentPlan}
          exteriorColor={exterior.color}
          floorStyle={floorStyle}
        />
      </Canvas>

      {/* ── Plan name badge ── */}
      <div className="absolute left-1/2 -translate-x-1/2 top-16 pointer-events-none z-40">
        <div className="bg-black/60 backdrop-blur border border-white/10 px-4 py-1.5 rounded-full">
          <span className="text-white text-xs font-black tracking-widest uppercase">
            {currentPlan.name}
          </span>
          <span className="ml-2 text-gold text-[10px] font-bold">· {exterior.label}</span>
        </div>
      </div>

      {/* ── "Full 3D" escalation chip ── */}
      <div className="absolute right-4 bottom-[80px] z-40">
        <button
          onClick={onFullExperience}
          className="flex items-center gap-2 bg-black/60 backdrop-blur border border-white/10 text-white/70 hover:text-white text-[10px] font-bold uppercase tracking-widest px-3 py-2 rounded-full transition-all active:scale-95"
        >
          <Box className="w-3.5 h-3.5" />
          Full 3D
        </button>
      </div>

      {/* ── Bottom sheet handle ── */}
      <div
        className="relative z-50 flex flex-col bg-neutral-950/92 backdrop-blur-2xl border-t border-white/[0.07] rounded-t-[1.75rem]"
        style={{ maxHeight: sheetOpen ? '72vh' : undefined }}
      >
        {/* Drag handle / toggle */}
        <button
          className="w-full flex flex-col items-center pt-3 pb-2 shrink-0"
          onClick={() => setSheetOpen(s => !s)}
        >
          <div className="w-9 h-1 rounded-full bg-white/20 mb-2" />
          <div className="flex items-center justify-between w-full px-5">
            <span className="text-gold text-[9px] font-black uppercase tracking-[0.25em]">Customize</span>
            <div className="flex items-center gap-3">
              {/* Active swatch preview row */}
              <div
                className="w-5 h-5 rounded-full border-2 border-gold/60 shadow-inner"
                style={{ background: exterior.accent }}
              />
              {sheetOpen
                ? <ChevronDown className="w-4 h-4 text-neutral-500" />
                : <ChevronUp className="w-4 h-4 text-neutral-500" />
              }
            </div>
          </div>
        </button>

        {/* Sheet body */}
        {sheetOpen && (
          <div className="flex flex-col overflow-hidden px-5 pb-6">
            {/* Tabs */}
            <div className="flex gap-1 mb-5 shrink-0 bg-white/[0.04] rounded-2xl p-1">
              {(['exterior', 'floor', 'model'] as const).map(tab => (
                <button
                  key={tab}
                  onClick={() => setActiveTab(tab)}
                  className={`flex-1 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${
                    activeTab === tab
                      ? 'bg-gold text-black'
                      : 'text-neutral-500 hover:text-white'
                  }`}
                >
                  {tab}
                </button>
              ))}
            </div>

            {/* Exterior tab */}
            {activeTab === 'exterior' && (
              <div className="grid grid-cols-3 gap-2.5 overflow-y-auto">
                {EXTERIOR_OPTIONS.map(opt => (
                  <button
                    key={opt.key}
                    onClick={() => setExteriorKey(opt.key)}
                    className={`flex flex-col items-center gap-2 p-3 rounded-2xl border transition-all active:scale-95 ${
                      exteriorKey === opt.key
                        ? 'border-gold/60 bg-gold/[0.07]'
                        : 'border-white/[0.06] bg-white/[0.02] hover:border-white/15'
                    }`}
                  >
                    <div
                      className="w-10 h-10 rounded-xl border border-white/10 shadow-inner"
                      style={{ background: opt.accent }}
                    />
                    <span className={`text-[9px] font-bold leading-tight text-center ${
                      exteriorKey === opt.key ? 'text-gold' : 'text-neutral-500'
                    }`}>
                      {opt.label}
                    </span>
                  </button>
                ))}
              </div>
            )}

            {/* Floor tab */}
            {activeTab === 'floor' && (
              <div className="grid grid-cols-3 gap-2.5 overflow-y-auto">
                {FLOOR_OPTIONS.map(opt => (
                  <button
                    key={opt.key}
                    onClick={() => setFloorStyle(opt.key)}
                    className={`flex flex-col items-center gap-2 p-3 rounded-2xl border transition-all active:scale-95 ${
                      floorStyle === opt.key
                        ? 'border-gold/60 bg-gold/[0.07]'
                        : 'border-white/[0.06] bg-white/[0.02] hover:border-white/15'
                    }`}
                  >
                    <div
                      className="w-10 h-10 rounded-xl border border-white/10 shadow-inner"
                      style={{ background: opt.swatch }}
                    />
                    <span className={`text-[9px] font-bold leading-tight text-center ${
                      floorStyle === opt.key ? 'text-gold' : 'text-neutral-500'
                    }`}>
                      {opt.label}
                    </span>
                  </button>
                ))}
              </div>
            )}

            {/* Model tab */}
            {activeTab === 'model' && (
              <div className="space-y-2 overflow-y-auto">
                {floorplans.map(p => (
                  <button
                    key={p.id}
                    onClick={() => setCurrentPlan(p)}
                    className={`w-full flex items-center gap-4 p-4 rounded-2xl border transition-all active:scale-95 ${
                      currentPlan.id === p.id
                        ? 'border-gold/50 bg-gold/[0.07]'
                        : 'border-white/[0.06] bg-white/[0.02]'
                    }`}
                  >
                    <img
                      src={`/nugen-${p.id.includes('40ft') ? '40ft' : p.id.includes('30ft') ? '30ft' : p.id.includes('20ft') ? '20ft' : '10ft'}.png`}
                      alt={p.name}
                      className="w-16 h-12 object-cover rounded-xl shrink-0"
                    />
                    <div className="text-left">
                      <div className={`text-xs font-black ${currentPlan.id === p.id ? 'text-gold' : 'text-white'}`}>
                        {p.name}
                      </div>
                      <div className="text-[9px] text-neutral-500 font-medium mt-0.5">
                        {p.width}m × {p.depth}m
                      </div>
                    </div>
                    {currentPlan.id === p.id && (
                      <div className="ml-auto w-2 h-2 rounded-full bg-gold shrink-0" />
                    )}
                  </button>
                ))}
              </div>
            )}

            {/* CTA */}
            <button
              onClick={onQuote}
              className="mt-5 shrink-0 w-full bg-gold text-black font-black py-4 rounded-2xl text-[11px] uppercase tracking-widest shadow-xl shadow-gold/10 active:scale-[0.97] transition-all"
            >
              Get My Quote
            </button>
          </div>
        )}

        {/* Collapsed state — swatch row */}
        {!sheetOpen && (
          <div className="flex items-center justify-center gap-2 pb-4 px-5">
            {EXTERIOR_OPTIONS.map(opt => (
              <button
                key={opt.key}
                onClick={() => { setExteriorKey(opt.key); }}
                title={opt.label}
                className={`w-7 h-7 rounded-full border-2 transition-all active:scale-90 ${
                  exteriorKey === opt.key ? 'border-gold scale-110' : 'border-transparent'
                }`}
                style={{ background: opt.accent }}
              />
            ))}
            <button
              onClick={onQuote}
              className="ml-auto bg-gold text-black font-black text-[9px] uppercase tracking-widest px-4 py-2 rounded-full active:scale-95 transition-all"
            >
              Quote
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default SpinViewer;
