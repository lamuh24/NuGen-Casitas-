import React from 'react';
import * as THREE from 'three';
import { usePlane, useBox } from '@react-three/cannon';
import { FloorplanData, WallData } from '../data/floorplans';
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
        >
          {!wall.isBathroom && (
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
        >
          {!wall.isBathroom && (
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
        />
        
        {renderDoor()}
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
    >
      {!wall.isBathroom && (
        <mesh position={[0, -wall.height / 2 + baseboardHeight / 2, 0]}>
          <boxGeometry args={[length + 0.02, baseboardHeight, 0.25]} />
          <meshStandardMaterial color={baseboardColor} roughness={0.4} metalness={0.1} />
        </mesh>
      )}
      {wall.hasWindow && (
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
  children?: React.ReactNode 
}> = ({ position, args, color, texture, rotation = [0, 0, 0], metalness = 0.1, roughness = 0.8, children }) => {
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
    <mesh ref={ref as any} castShadow receiveShadow>
      <boxGeometry args={args} />
      <meshPhysicalMaterial 
        color={color} 
        map={texUrl}
        roughnessMap={texUrl}
        roughness={roughness} 
        metalness={metalness} 
        clearcoat={roughness < 0.5 ? 0.5 : 0}
        clearcoatRoughness={0.1}
      />
      {children}
    </mesh>
  );
};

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
}

const House: React.FC<HouseProps> = ({ 
  plan, exteriorStyle, floorStyle, counterStyle, bathroomStyle, doorStyle, addons 
}) => {
  const interiorConfig = React.useMemo(() => ({ texture: getStuccoTexture(), color: '#f8fafc', roughness: 1.0, metalness: 0 }), []);
  
  const exteriorConfig = React.useMemo(() => {
    switch (exteriorStyle) {
      case 'brick': return { texture: getBrickTexture(), color: '#ffffff', roughness: 0.9, metalness: 0.05 };
      case 'wood': return { texture: getWoodTexture('#8b5a2b', '#4a2f1d'), color: '#ffffff', roughness: 0.8, metalness: 0.05 };
      case 'concrete': return { texture: getGenericColorMap('#8c8c8c'), color: '#8c8c8c', roughness: 1, metalness: 0 };
      case 'vinyl': return { texture: getWoodTexture('#6082B6', '#4a6080'), color: '#ffffff', roughness: 0.8, metalness: 0.05 };
      case 'charcoal': return { texture: getStuccoTexture(), color: '#1f2937', roughness: 0.9, metalness: 0.1 };
      case 'stucco':
      default: return { texture: getStuccoTexture(), color: '#f8fafc', roughness: 1.0, metalness: 0 };
    }
  }, [exteriorStyle]);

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
      case 'classic_white': return { texture: getGenericColorMap('#ffffff'), color: '#ffffff', roughness: 0.5 };
      case 'glass_french': return { texture: getGenericColorMap('#222222'), color: '#222222', roughness: 0.1, metalness: 0.8, glass: true };
      case 'modern_wood':
      default: return { texture: getWoodTexture('#8b5a2b', '#4a2f1d'), color: '#ffffff', roughness: 0.8 };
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

  const { width, depth, walls } = plan;

  const activeFloorBase = getActiveFloorTex();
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
        <meshStandardMaterial color="#1a2514" roughness={1} />
      </mesh>

      {/* Modern Paver Deck */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.01, 2]} receiveShadow>
        <planeGeometry args={[width + 10, depth + 8]} />
        <meshStandardMaterial color="#222" roughness={0.9} />
      </mesh>

      {/* Floor */}
      <mesh ref={floorRef as any} receiveShadow>
        <planeGeometry args={[width, depth]} />
        <meshPhysicalMaterial 
          map={floorMap}
          roughness={0.4} 
          metalness={0.1} 
          clearcoat={0.3}
          clearcoatRoughness={0.2}
        />
      </mesh>

      {/* Ceiling & Roof */}
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 3, 0]} receiveShadow>
        <planeGeometry args={[width, depth]} />
        <meshStandardMaterial color="#f8fafc" side={THREE.DoubleSide} roughness={1} />
      </mesh>
      <mesh position={[0, 3.1, 0]} castShadow>
        <boxGeometry args={[width + 0.4, 0.2, depth + 0.4]} />
        <meshStandardMaterial color="#111" roughness={0.9} />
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
            <meshStandardMaterial color="#C69C6D" metalness={0.8} roughness={0.2} />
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

      {/* Interior Lights */}
      <pointLight position={[-width/4, 2.5, depth/4]} intensity={0.3} color="#ffe8ca" distance={10} decay={2} />
      <pointLight position={[width/4, 2.5, -depth/4]} intensity={0.3} color="#ffe8ca" distance={10} decay={2} />

      {/* === TROPICAL ENVIRONMENT === */}
      
      {/* Extended Landscape Ground (far) */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.06, 0]} receiveShadow>
        <planeGeometry args={[200, 200]} />
        <meshStandardMaterial color="#0f1a0d" roughness={1} />
      </mesh>

      {/* Pathway / Walkway */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.02, depth/2 + 4]} receiveShadow>
        <planeGeometry args={[3, 10]} />
        <meshStandardMaterial color="#2a2520" roughness={0.85} />
      </mesh>

      {/* Palm Trees (simple cylinder trunks + cone fronds) */}
      {[
        [width/2 + 4, 0, -depth/2 - 4],
        [-width/2 - 5, 0, -depth/2 - 3],
        [width/2 + 8, 0, 3],
        [-width/2 - 6, 0, depth/2 + 4],
        [width/2 + 3, 0, depth/2 + 6],
        [-width/2 - 8, 0, -1],
      ].map((pos, i) => (
        <group key={`palm-${i}`} position={pos as [number, number, number]}>
          {/* Trunk */}
          <mesh position={[0, 3.5, 0]} castShadow>
            <cylinderGeometry args={[0.12, 0.18, 7, 8]} />
            <meshStandardMaterial color="#3d2b1f" roughness={0.9} />
          </mesh>
          {/* Frond cluster */}
          {[0, 60, 120, 180, 240, 300].map((angle, j) => (
            <mesh 
              key={j} 
              position={[
                Math.cos((angle * Math.PI) / 180) * 1.5, 
                7 + Math.random() * 0.3, 
                Math.sin((angle * Math.PI) / 180) * 1.5
              ]} 
              rotation={[
                0.5 + Math.random() * 0.3, 
                (angle * Math.PI) / 180, 
                0
              ]}
            >
              <boxGeometry args={[0.15, 0.02, 3]} />
              <meshStandardMaterial color={`hsl(${100 + Math.random() * 30}, 50%, ${15 + Math.random() * 10}%)`} roughness={0.9} side={THREE.DoubleSide} />
            </mesh>
          ))}
        </group>
      ))}

      {/* Landscape Shrubs */}
      {[
        [-width/2 - 1.5, 0.3, -depth/2 - 1],
        [width/2 + 1.5, 0.4, depth/2 + 1],
        [-width/2 - 2, 0.35, depth/2 + 2],
        [width/2 + 2, 0.3, -depth/2 - 2],
        [0, 0.25, -depth/2 - 3],
        [-width/2 - 3, 0.35, 1],
        [width/2 + 5, 0.3, -2],
      ].map((pos, i) => (
        <mesh key={`shrub-${i}`} position={pos as [number, number, number]} castShadow>
          <sphereGeometry args={[0.5 + Math.random() * 0.4, 8, 6]} />
          <meshStandardMaterial color={`hsl(${110 + i * 8}, 45%, ${12 + i * 2}%)`} roughness={0.95} />
        </mesh>
      ))}

      {/* Ambient garden lights */}
      <pointLight position={[width/2 + 3, 0.5, depth/2 + 2]} intensity={0.15} color="#ffcc88" distance={8} decay={2} />
      <pointLight position={[-width/2 - 3, 0.5, -depth/2 - 2]} intensity={0.15} color="#ffcc88" distance={8} decay={2} />
    </group>
  );
};

export default House;
