import React from 'react';
import * as THREE from 'three';
import { useTexture } from '@react-three/drei';
import { usePlane, useBox } from '@react-three/cannon';
import { FloorplanData, WallData } from '../data/floorplans';
import { RealismExteriorAssets, RealismHomeShell, RealismInteriorAssets } from './RealismAssets';
import { 
  getStuccoTexture, getWoodTexture, getBrickTexture, getFloorTexture, 
  getGenericColorMap, getTileTexture, getCheckeredTexture, getCarpetTexture, 
  getMarbleTexture, getSubwayTileTexture, getMosaicTexture 
} from '../utils/textures';

const PhysicsWall: React.FC<{ 
  wall: WallData, 
  exteriorConfig: any, 
  interiorConfig: any,
  bathroomConfig: any,
  doorConfig: any 
}> = ({ wall, exteriorConfig, interiorConfig, bathroomConfig, doorConfig }) => {
  const dx = wall.end[0] - wall.start[0];
  const dz = wall.end[1] - wall.start[1];
  const length = Math.sqrt(dx * dx + dz * dz);
  const angle = Math.atan2(dz, dx);
  const x = (wall.start[0] + wall.end[0]) / 2;
  const z = (wall.start[1] + wall.end[1]) / 2;
  
  const currentConfig = wall.isExterior 
    ? exteriorConfig 
    : (wall.isBathroom ? bathroomConfig : interiorConfig);
  const showLegacySurface = !wall.isExterior;

  const baseboardColor = "#ffffff";
  const baseboardHeight = 0.12;
  
  if (wall.hasDoor) {
    const doorWidth = wall.doorWidth || 1.2;
    const segmentLength = (length - doorWidth) / 2;
    const offset = (doorWidth + segmentLength) / 2;

    const renderDoor = () => {
      // If it's an exterior wall, render a stylized door inside the wall gap
      if (wall.isExterior) {
        return (
          <group position={[x, wall.height / 2 - 0.2, z]} rotation={[0, -angle, 0]}>
            <mesh castShadow receiveShadow>
              <boxGeometry args={[doorWidth - 0.05, wall.height - 0.4, 0.1]} />
              <meshPhysicalMaterial 
                color={doorConfig.color} 
                map={doorConfig.texture} 
                roughness={doorConfig.roughness || 0.8} 
                metalness={doorConfig.metalness || 0.1}
                transparent={doorConfig.glass}
                opacity={doorConfig.glass ? 0.3 : 1}
                transmission={doorConfig.glass ? 1 : 0}
                ior={1.5}
                thickness={0.1}
                clearcoat={doorConfig.glass ? 1 : 0}
              />
            </mesh>
            {/* Door Frame Trim specific to exterior */}
            <mesh position={[0, 0, 0]}>
              <boxGeometry args={[doorWidth + 0.1, wall.height - 0.4, 0.26]} />
              <meshStandardMaterial color="#111" roughness={0.5} transparent opacity={0.1} />
            </mesh>
          </group>
        );
      }
      
      // Interior door just gets a frame
      return (
        <mesh position={[x, wall.height / 2, z]} rotation={[0, -angle, 0]}>
          <boxGeometry args={[doorWidth + 0.1, wall.height, 0.26]} />
          <meshStandardMaterial color="#1a1a1a" roughness={0.5} transparent opacity={0.1} />
        </mesh>
      );
    }

    return (
      <group>
        {/* Left segment */}
        <PhysicsObject 
          position={[x - Math.cos(angle) * offset, wall.height / 2, z - Math.sin(angle) * offset]} 
          args={[segmentLength, wall.height, 0.22]} 
          color={currentConfig.color}
          texture={currentConfig.texture}
          roughness={currentConfig.roughness}
          metalness={currentConfig.metalness}
          rotation={[0, -angle, 0]}
          visibleSurface={showLegacySurface}
        >
          {showLegacySurface && !wall.isBathroom && (
            <mesh position={[0, -wall.height / 2 + baseboardHeight / 2, 0]}>
              <boxGeometry args={[segmentLength + 0.02, baseboardHeight, 0.25]} />
              <meshStandardMaterial color={baseboardColor} roughness={0.4} />
            </mesh>
          )}
        </PhysicsObject>
        
        {/* Right segment */}
        <PhysicsObject 
          position={[x + Math.cos(angle) * offset, wall.height / 2, z + Math.sin(angle) * offset]} 
          args={[segmentLength, wall.height, 0.22]} 
          color={currentConfig.color}
          texture={currentConfig.texture}
          roughness={currentConfig.roughness}
          metalness={currentConfig.metalness}
          rotation={[0, -angle, 0]}
          visibleSurface={showLegacySurface}
        >
          {showLegacySurface && !wall.isBathroom && (
            <mesh position={[0, -wall.height / 2 + baseboardHeight / 2, 0]}>
              <boxGeometry args={[segmentLength + 0.02, baseboardHeight, 0.25]} />
              <meshStandardMaterial color={baseboardColor} roughness={0.4} />
            </mesh>
          )}
        </PhysicsObject>

        {/* Header above door */}
        <PhysicsObject 
          position={[x, wall.height - 0.4, z]} 
          args={[doorWidth, 0.8, 0.22]} 
          color={currentConfig.color}
          texture={currentConfig.texture}
          roughness={currentConfig.roughness}
          metalness={currentConfig.metalness}
          rotation={[0, -angle, 0]}
          visibleSurface={showLegacySurface}
        />
        
        {showLegacySurface && renderDoor()}
      </group>
    );
  }

  return (
    <PhysicsObject 
      position={[x, wall.height / 2, z]} 
      args={[length, wall.height, 0.22]} 
      color={currentConfig.color}
      texture={currentConfig.texture}
      roughness={currentConfig.roughness}
      metalness={currentConfig.metalness}
      rotation={[0, -angle, 0]}
      visibleSurface={showLegacySurface}
    >
      {showLegacySurface && !wall.isBathroom && (
        <mesh position={[0, -wall.height / 2 + baseboardHeight / 2, 0]}>
          <boxGeometry args={[length + 0.02, baseboardHeight, 0.25]} />
          <meshStandardMaterial color={baseboardColor} roughness={0.4} metalness={0.1} />
        </mesh>
      )}
      {showLegacySurface && wall.hasWindow && (
        <group position={[0, 0.2, 0]}>
          <mesh>
            <boxGeometry args={[length * 0.44, 1.24, 0.24]} />
            <meshStandardMaterial color="#111" roughness={0.2} metalness={0.8} />
          </mesh>
          <mesh position={[0, 0, 0]}>
            <boxGeometry args={[length * 0.4, 1.2, 0.02]} />
            <meshStandardMaterial color="#88ccff" transparent opacity={0.2} metalness={1} roughness={0} />
          </mesh>
          <mesh position={[0, -0.62, 0.1]}>
            <boxGeometry args={[length * 0.48, 0.05, 0.3]} />
            <meshStandardMaterial color="#ffffff" roughness={0.2} metalness={0.1} />
          </mesh>
        </group>
      )}
    </PhysicsObject>
  );
};

const PhysicsObject: React.FC<{ 
  position: [number, number, number], 
  args: [number, number, number], 
  color: string, 
  texture?: THREE.Texture,
  rotation?: [number, number, number],
  metalness?: number,
  roughness?: number,
  visibleSurface?: boolean,
  children?: React.ReactNode 
}> = ({ position, args, color, texture, rotation = [0, 0, 0], metalness = 0.1, roughness = 0.8, visibleSurface = true, children }) => {
  const [ref] = useBox(() => ({
    type: 'Static',
    args,
    position,
    rotation,
  }));

  const texUrl = React.useMemo(() => {
    if (!texture) return undefined;
    const t = texture.clone();
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(args[0] * 0.5, args[1] * 0.5);
    t.needsUpdate = true;
    return t;
  }, [texture, args[0], args[1]]);

  return (
    <mesh ref={ref as any} castShadow receiveShadow visible={visibleSurface}>
      <boxGeometry args={args} />
      <meshPhysicalMaterial 
        color={color} 
        map={texUrl}
        roughnessMap={texUrl}
        roughness={roughness} 
        metalness={metalness} 
        clearcoat={metalness > 0.5 ? 1 : (roughness < 0.4 ? 0.8 : 0.1)}
        clearcoatRoughness={0.05}
        envMapIntensity={1.5}
      />
      {children}
    </mesh>
  );
};

const Bed: React.FC<{ position: [number, number, number]; rotation?: [number, number, number]; scale?: number }> = ({ position, rotation = [0, 0, 0], scale = 1 }) => (
  <group position={position} rotation={rotation} scale={scale}>
    <mesh position={[0, 0.18, 0]} castShadow receiveShadow>
      <boxGeometry args={[1.25, 0.28, 1.75]} />
      <meshStandardMaterial color="#e8f7ff" roughness={0.65} />
    </mesh>
    <mesh position={[0, 0.36, -0.52]} castShadow>
      <boxGeometry args={[1.12, 0.16, 0.45]} />
      <meshStandardMaterial color="#f8fafc" roughness={0.75} />
    </mesh>
    <mesh position={[-0.28, 0.48, -0.56]} castShadow>
      <boxGeometry args={[0.42, 0.11, 0.32]} />
      <meshStandardMaterial color="#dbeafe" roughness={0.8} />
    </mesh>
    <mesh position={[0.28, 0.48, -0.56]} castShadow>
      <boxGeometry args={[0.42, 0.11, 0.32]} />
      <meshStandardMaterial color="#dbeafe" roughness={0.8} />
    </mesh>
    <mesh position={[0, 0.5, 0.18]} castShadow>
      <boxGeometry args={[1.08, 0.08, 0.86]} />
      <meshStandardMaterial color="#b8e0f2" roughness={0.9} />
    </mesh>
  </group>
);

const SofaSet: React.FC<{ position: [number, number, number]; scale?: number }> = ({ position, scale = 1 }) => (
  <group position={position} scale={scale}>
    <mesh position={[0, 0.32, 0]} castShadow receiveShadow>
      <boxGeometry args={[1.75, 0.42, 0.72]} />
      <meshStandardMaterial color="#f2eadf" roughness={0.8} />
    </mesh>
    <mesh position={[0, 0.62, -0.28]} castShadow>
      <boxGeometry args={[1.75, 0.55, 0.16]} />
      <meshStandardMaterial color="#f8f1e8" roughness={0.85} />
    </mesh>
    <mesh position={[0, 0.22, 1.05]} castShadow receiveShadow>
      <boxGeometry args={[1.05, 0.2, 0.55]} />
      <meshStandardMaterial color="#9a6a3d" roughness={0.55} />
    </mesh>
    <mesh position={[-0.9, 0.34, 0.85]} castShadow receiveShadow>
      <cylinderGeometry args={[0.32, 0.32, 0.42, 20]} />
      <meshStandardMaterial color="#f5f5f5" roughness={0.65} />
    </mesh>
  </group>
);

const KitchenBlock: React.FC<{ width: number; depth: number }> = ({ width, depth }) => (
  <group position={[-width / 2 + 1.1, 0, -depth / 2 + 0.45]}>
    <mesh position={[0, 0.48, 0]} castShadow receiveShadow>
      <boxGeometry args={[Math.min(2.4, width * 0.34), 0.86, 0.48]} />
      <meshStandardMaterial color="#171717" roughness={0.45} metalness={0.2} />
    </mesh>
    <mesh position={[0, 0.94, 0]} castShadow>
      <boxGeometry args={[Math.min(2.45, width * 0.35), 0.08, 0.54]} />
      <meshStandardMaterial color="#f8fafc" roughness={0.25} metalness={0.1} />
    </mesh>
    <mesh position={[0.55, 1.16, 0.02]} castShadow>
      <boxGeometry args={[0.55, 0.32, 0.36]} />
      <meshStandardMaterial color="#0f172a" roughness={0.4} metalness={0.5} />
    </mesh>
  </group>
);

const BathroomBlock: React.FC = () => (
  <group position={[0, 0, -1.9]}>
    <mesh position={[-0.38, 0.22, 0]} castShadow receiveShadow>
      <boxGeometry args={[0.48, 0.42, 0.72]} />
      <meshStandardMaterial color="#f8fafc" roughness={0.35} />
    </mesh>
    <mesh position={[0.35, 0.24, 0.18]} castShadow receiveShadow>
      <cylinderGeometry args={[0.22, 0.22, 0.32, 24]} />
      <meshStandardMaterial color="#f8fafc" roughness={0.35} />
    </mesh>
    <mesh position={[0.35, 0.58, -0.02]} castShadow>
      <boxGeometry args={[0.52, 0.08, 0.42]} />
      <meshStandardMaterial color="#f8fafc" roughness={0.4} />
    </mesh>
  </group>
);

const InteriorFurniture: React.FC<{ width: number; depth: number }> = ({ width, depth }) => (
  <group>
    <KitchenBlock width={width} depth={depth} />
    <BathroomBlock />
    <SofaSet position={[-width * 0.22, 0, depth * 0.12]} scale={width < 4 ? 0.72 : 1} />
    {width >= 5.5 ? (
      <>
        <Bed position={[width * 0.31, 0, -depth * 0.18]} rotation={[0, Math.PI / 2, 0]} scale={width > 10 ? 1.06 : 0.95} />
        <Bed position={[width * 0.31, 0, depth * 0.32]} rotation={[0, Math.PI / 2, 0]} scale={width > 8 ? 0.92 : 0.82} />
      </>
    ) : (
      <Bed position={[width * 0.08, 0, depth * 0.28]} rotation={[0, Math.PI / 2, 0]} scale={0.68} />
    )}
    {width >= 8.5 && (
      <Bed position={[-width * 0.34, 0, depth * 0.34]} rotation={[0, Math.PI / 2, 0]} scale={0.86} />
    )}
  </group>
);

interface HouseProps {
  plan: FloorplanData;
  exteriorStyle: string;
  floorStyle: string;
  counterStyle: string;
  bathroomStyle: string;
  doorStyle: string;
  addons?: {
    pool: boolean;
    jacuzzi: boolean;
    sauna: boolean;
    kitchen: boolean;
    fencing: boolean;
  };
  showInteriorCutaway?: boolean;
  onFloorClick?: (pos: [number, number, number]) => void;
}

const House: React.FC<HouseProps> = ({ 
  plan, exteriorStyle, floorStyle, counterStyle, bathroomStyle, doorStyle, addons, showInteriorCutaway = false, onFloorClick 
}) => {
  const { width, depth, walls } = plan;
  const [
    grassTexture,
    wallPanelTexture,
    ceilingPanelTexture,
    blackTrimTexture,
    warmFloorTexture,
    cedarTexture,
  ] = useTexture([
    '/assets/realism/textures/tropical-grass-ground_1k.png?v=20260509b',
    '/assets/realism/textures/light-gray-wall-panel_1k.png?v=20260509b',
    '/assets/realism/textures/gloss-gray-ceiling-panel_1k.png?v=20260509b',
    '/assets/realism/textures/black-satin-trim-rail_1k.png?v=20260509b',
    '/assets/realism/textures/warm-herringbone-floor_1k.png?v=20260509b',
    '/assets/realism/textures/premium-cedar-cladding_1k.png?v=20260509b',
  ]) as THREE.Texture[];

  const grassMap = React.useMemo(() => {
    const t = grassTexture.clone();
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(24, 24);
    t.needsUpdate = true;
    return t;
  }, [grassTexture]);

  const wallPanelMap = React.useMemo(() => {
    const t = wallPanelTexture.clone();
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(2.2, 1.2);
    t.needsUpdate = true;
    return t;
  }, [wallPanelTexture]);

  const ceilingPanelMap = React.useMemo(() => {
    const t = ceilingPanelTexture.clone();
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(Math.max(1, width * 0.28), Math.max(1, depth * 0.28));
    t.needsUpdate = true;
    return t;
  }, [ceilingPanelTexture, width, depth]);

  const blackTrimMap = React.useMemo(() => {
    const t = blackTrimTexture.clone();
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(3, 1);
    t.needsUpdate = true;
    return t;
  }, [blackTrimTexture]);

  const cedarMap = React.useMemo(() => {
    const t = cedarTexture.clone();
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(1.6, 1);
    t.needsUpdate = true;
    return t;
  }, [cedarTexture]);

  const interiorConfig = React.useMemo(() => ({
    texture: wallPanelMap,
    color: '#d7dcdf',
    roughness: 0.28,
    metalness: 0.04
  }), [wallPanelMap]);
  
  const exteriorConfig = React.useMemo(() => {
    switch (exteriorStyle) {
      case 'brick': return { texture: getBrickTexture(), color: '#ffffff', roughness: 0.9, metalness: 0.05 };
      case 'wood': return { texture: cedarMap, color: '#ffffff', roughness: 0.55, metalness: 0.04 };
      case 'concrete': return { texture: getGenericColorMap('#8c8c8c'), color: '#8c8c8c', roughness: 1, metalness: 0 };
      case 'vinyl': return { texture: wallPanelMap, color: '#ffffff', roughness: 0.35, metalness: 0.05 };
      case 'charcoal': return { texture: blackTrimMap, color: '#0a0a0a', roughness: 0.45, metalness: 0.3 };
      case 'stucco':
      default: return { texture: wallPanelMap, color: '#f8fafc', roughness: 0.38, metalness: 0.03 };
    }
  }, [exteriorStyle, wallPanelMap, blackTrimMap, cedarMap]);

  const bathroomConfig = React.useMemo(() => {
    switch (bathroomStyle) {
      case 'dark_stone': return { texture: getGenericColorMap('#2a2a2a'), color: '#2a2a2a', roughness: 0.6, metalness: 0.2 };
      case 'sea_glass': return { texture: getMosaicTexture(), color: '#ffffff', roughness: 0.3, metalness: 0.8 };
      case 'subway_tile':
      default: return { texture: getSubwayTileTexture(), color: '#ffffff', roughness: 0.4, metalness: 0.1 };
    }
  }, [bathroomStyle]);

  const doorConfig = React.useMemo(() => {
    switch (doorStyle) {
      case 'classic_white': return { texture: getGenericColorMap('#fcfcfc'), color: '#fcfcfc', roughness: 0.4 };
      case 'glass_french': return { texture: getGenericColorMap('#111111'), color: '#111111', roughness: 0.1, metalness: 0.9, glass: true };
      case 'modern_wood':
      default: return { texture: getWoodTexture('#a0522d', '#5c2d10'), color: '#ffffff', roughness: 0.6 }; // Warm Cedar Wood Accents
    }
  }, [doorStyle]);

  const getActiveFloorTex = () => {
    switch(floorStyle) {
      case 'hardwood_dark': return getFloorTexture('#5c4033', '#2a1a10');
      case 'hardwood_grey': return getFloorTexture('#9ba1a6', '#60646b');
      case 'cherry_wood': return getFloorTexture('#8b4513', '#4a2408');
      case 'white_tile': return getTileTexture('#f0f0f0', '#cccccc', 64);
      case 'slate_tile': return getTileTexture('#2f4f4f', '#1a2f2f', 128);
      case 'terracotta': return getTileTexture('#cc4e28', '#8b3318', 64);
      case 'polished_concrete': return getGenericColorMap('#7a7a7a');
      case 'checkered': return getCheckeredTexture();
      case 'carpet_beige': return getCarpetTexture('#e6dbc3');
      case 'hardwood_light':
      default: return getFloorTexture('#c59d70', '#3d2514');
    }
  };

  const [floorRef] = usePlane(() => ({
    rotation: [-Math.PI / 2, 0, 0],
    position: [0, 0, 0],
    type: 'Static',
  }));

  const activeFloorBase = floorStyle === 'hardwood_light' ? warmFloorTexture : getActiveFloorTex();
  const floorMap = React.useMemo(() => {
    const t = activeFloorBase.clone();
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(width * 0.25, depth * 0.25);
    t.needsUpdate = true;
    return t;
  }, [activeFloorBase, width, depth]);

  return (
    <group>
      {/* Grass */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.05, 0]} receiveShadow>
        <planeGeometry args={[100, 100]} />
        <meshStandardMaterial color="#708a55" map={grassMap} roughness={1} />
      </mesh>

      <RealismHomeShell plan={plan} showInteriorCutaway={showInteriorCutaway} />
      <RealismExteriorAssets plan={plan} />

      {/* Floor */}
      <mesh 
        ref={floorRef as any} 
        receiveShadow 
        onPointerDown={(e) => {
          e.stopPropagation();
          onFloorClick?.([e.point.x, e.point.y, e.point.z]);
        }}
      >
        <planeGeometry args={[width, depth]} />
        <meshPhysicalMaterial 
          map={floorMap}
          roughness={0.15} 
          metalness={0.05} 
          clearcoat={1.0}
          clearcoatRoughness={0.05}
          reflectivity={1.0}
        />
      </mesh>

      {/* Ceiling & Slightly Sloped Roof */}
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 3, 0]} receiveShadow>
        <planeGeometry args={[width, depth]} />
        <meshStandardMaterial 
          color="#f8fafc" 
          map={ceilingPanelMap}
          side={THREE.DoubleSide} 
          roughness={0.32} 
          transparent={showInteriorCutaway}
          opacity={showInteriorCutaway ? 0.08 : 1}
          depthWrite={!showInteriorCutaway}
        />
      </mesh>
      <mesh position={[0, 3.18, 0]} rotation={[0.045, 0, 0]} castShadow>
        <boxGeometry args={[width + 0.55, 0.18, depth + 0.65]} />
        <meshStandardMaterial 
          color="#111" 
          map={blackTrimMap}
          roughness={0.9} 
          transparent={showInteriorCutaway}
          opacity={showInteriorCutaway ? 0.18 : 1}
          depthWrite={!showInteriorCutaway}
        />
      </mesh>
      <mesh position={[0, 3.28, -depth / 2 - 0.34]} rotation={[0.045, 0, 0]} castShadow>
        <boxGeometry args={[width + 0.72, 0.24, 0.18]} />
        <meshStandardMaterial 
          color="#050505" 
          map={blackTrimMap}
          roughness={0.75} 
          metalness={0.25} 
          transparent={showInteriorCutaway}
          opacity={showInteriorCutaway ? 0.3 : 1}
          depthWrite={!showInteriorCutaway}
        />
      </mesh>

      {/* Walls */}
      {walls.map((wall, index) => (
        <PhysicsWall 
          key={index} 
          wall={wall} 
          exteriorConfig={exteriorConfig} 
          interiorConfig={interiorConfig} 
          bathroomConfig={bathroomConfig}
          doorConfig={doorConfig}
        />
      ))}

      {/* Approved realism asset packs for the furnished interior */}
      <RealismInteriorAssets plan={plan} />

      {/* ADD-ONS */}
      {addons?.pool && (
        <group position={[width/2 + 6, -0.4, 0]}>
          {/* Pool Structure */}
          <mesh position={[0, 0, 0]} receiveShadow>
            <boxGeometry args={[8, 0.8, 6]} />
            <meshStandardMaterial color="#0a0a0a" roughness={0.3} />
          </mesh>
          {/* Water */}
          <mesh position={[0, 0.35, 0]} rotation={[-Math.PI/2, 0, 0]}>
            <planeGeometry args={[7.4, 5.4]} />
            <meshPhysicalMaterial 
              color="#003366" 
              transmission={1} 
              thickness={0.5} 
              roughness={0.05} 
              metalness={0.1} 
              transparent 
              opacity={0.9} 
            />
          </mesh>
        </group>
      )}

      {addons?.jacuzzi && (
        <group position={[width/2 + 4, 0.1, depth/2 + 2]}>
          <mesh castShadow>
            <boxGeometry args={[2.5, 0.6, 2.5]} />
            <meshStandardMaterial color="#050505" roughness={0.2} />
          </mesh>
          <mesh position={[0, 0.3, 0]} rotation={[-Math.PI/2, 0, 0]}>
            <planeGeometry args={[2.2, 2.2]} />
            <meshStandardMaterial color="#004488" transparent opacity={0.7} roughness={0.1} />
          </mesh>
        </group>
      )}

      {addons?.kitchen && (
        <group position={[-width/2 - 3, 0.4, 0]} rotation={[0, Math.PI/2, 0]}>
          <mesh castShadow>
            <boxGeometry args={[4, 0.8, 0.8]} />
            <meshStandardMaterial color="#0a0a0a" />
          </mesh>
          {/* Gold Trim */}
          <mesh position={[0, 0.3, 0.41]}>
            <boxGeometry args={[4.05, 0.05, 0.01]} />
            <meshPhysicalMaterial color="#C69C6D" metalness={1.0} roughness={0.15} clearcoat={1} clearcoatRoughness={0} />
          </mesh>
          {/* Grill */}
          <mesh position={[0, 0.45, 0]}>
            <boxGeometry args={[1, 0.2, 0.6]} />
            <meshStandardMaterial color="#222" metalness={1} roughness={0.1} />
          </mesh>
        </group>
      )}

      {/* Fencing */}
      {addons?.fencing && (
        <group>
          <mesh position={[0, 1, depth/2 + 5]} receiveShadow>
            <boxGeometry args={[width + 12, 2, 0.05]} />
            <meshStandardMaterial color="#C69C6D" transparent opacity={0.05} />
          </mesh>
          <mesh position={[0, 1, -depth/2 - 3]} receiveShadow>
            <boxGeometry args={[width + 12, 2, 0.05]} />
            <meshStandardMaterial color="#C69C6D" transparent opacity={0.05} />
          </mesh>
        </group>
      )}

      {/* Interior Glow (Recessed Lighting) */}
      <pointLight position={[-width/4, 2.7, depth/4]} intensity={0.6} color="#ffaa44" distance={12} decay={2} castShadow={false} />
      <pointLight position={[width/4, 2.7, -depth/4]} intensity={0.6} color="#ffaa44" distance={12} decay={2} castShadow={false} />
      <pointLight position={[0, 2.7, 0]} intensity={0.4} color="#ffaa44" distance={15} decay={2} castShadow={false} />

      {/* Extended textured landscape ground */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.06, 0]} receiveShadow>
        <planeGeometry args={[200, 200]} />
        <meshStandardMaterial color="#708a55" map={grassMap} roughness={1} />
      </mesh>

      {/* Ambient garden lights */}
      <pointLight position={[width/2 + 3, 0.5, depth/2 + 2]} intensity={0.15} color="#ffcc88" distance={8} decay={2} />
      <pointLight position={[-width/2 - 3, 0.5, -depth/2 - 2]} intensity={0.15} color="#ffcc88" distance={8} decay={2} />
    </group>
  );
};

export default House;
