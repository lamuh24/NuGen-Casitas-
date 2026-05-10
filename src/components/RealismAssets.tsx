import React from 'react';
import * as THREE from 'three';
import { useGLTF } from '@react-three/drei';
import { FloorplanData } from '../data/floorplans';

const MODEL_PATHS = {
  shell20: '/assets/realism/models/home-shell-20ft.glb?v=20260509b',
  shell30: '/assets/realism/models/home-shell-30ft.glb?v=20260509b',
  shell40: '/assets/realism/models/home-shell-40ft.glb?v=20260509b',
  vegetation: '/assets/realism/models/real-vegetation-pack.glb?v=20260509b',
  hardscape: '/assets/realism/models/hardscape-deck-path.glb?v=20260509b',
  kitchen: '/assets/realism/models/interior-kitchen-pack.glb?v=20260509b',
  living: '/assets/realism/models/interior-living-pack.glb?v=20260509b',
  bedroom: '/assets/realism/models/interior-bedroom-pack.glb?v=20260509b',
  bathroom: '/assets/realism/models/interior-bathroom-pack.glb?v=20260509b',
  lighting: '/assets/realism/models/interior-lighting-pack.glb?v=20260509b',
} as const;

type ScaleValue = number | [number, number, number];

interface AssetModelProps {
  url: string;
  position?: [number, number, number];
  rotation?: [number, number, number];
  scale?: ScaleValue;
  cutawayRoof?: boolean;
}

const AssetModel: React.FC<AssetModelProps> = ({
  url,
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  scale = 1,
  cutawayRoof = false,
}) => {
  const gltf = useGLTF(url) as unknown as { scene: THREE.Group };
  const clone = React.useMemo(() => gltf.scene.clone(true), [gltf.scene]);

  React.useEffect(() => {
    clone.traverse((child) => {
      const mesh = child as THREE.Mesh;
      if (!mesh.isMesh) return;
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      if (!mesh.userData.realismMaterialIsolated) {
        mesh.material = Array.isArray(mesh.material)
          ? mesh.material.map((material) => material.clone())
          : mesh.material.clone();
        mesh.userData.realismMaterialIsolated = true;
      }

      const materials = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
      const shouldFadeRoof = cutawayRoof && /roof/i.test(mesh.name);
      for (const material of materials) {
        material.side = THREE.DoubleSide;
        material.transparent = shouldFadeRoof;
        material.opacity = shouldFadeRoof ? 0.18 : 1;
        material.depthWrite = !shouldFadeRoof;
        material.needsUpdate = true;
      }
    });
  }, [clone, cutawayRoof]);

  return <primitive object={clone} position={position} rotation={rotation} scale={scale} />;
};

function getShellAsset(plan: FloorplanData) {
  if (plan.id.includes('40ft')) {
    return { url: MODEL_PATHS.shell40, baseWidth: 12.4 };
  }
  if (plan.id.includes('30ft')) {
    return { url: MODEL_PATHS.shell30, baseWidth: 9.3 };
  }
  return { url: MODEL_PATHS.shell20, baseWidth: 6.2 };
}

export const RealismHomeShell: React.FC<{ plan: FloorplanData; showInteriorCutaway: boolean }> = ({ plan, showInteriorCutaway }) => {
  const shell = getShellAsset(plan);
  const scale: [number, number, number] = [plan.width / shell.baseWidth, 1, plan.depth / 5.9];
  return (
    <AssetModel
      url={shell.url}
      position={[0, -0.27, 0]}
      scale={scale}
      cutawayRoof={showInteriorCutaway}
    />
  );
};

export const RealismExteriorAssets: React.FC<{ plan: FloorplanData }> = ({ plan }) => {
  const hardscapeScale: [number, number, number] = [Math.max(0.82, plan.width / 6.2), 1, 1];
  const landscapeScale = Math.max(0.58, Math.min(0.95, plan.width / 10));

  return (
    <group>
      <AssetModel
        url={MODEL_PATHS.hardscape}
        position={[0, -0.02, plan.depth / 2 + 1.2]}
        scale={hardscapeScale}
      />
      <AssetModel
        url={MODEL_PATHS.vegetation}
        position={[plan.width / 2 + 8.4, 0, -plan.depth / 2 - 5.6]}
        rotation={[0, -0.55, 0]}
        scale={landscapeScale}
      />
      <AssetModel
        url={MODEL_PATHS.vegetation}
        position={[-plan.width / 2 - 7.6, 0, plan.depth / 2 + 5.1]}
        rotation={[0, 2.35, 0]}
        scale={landscapeScale * 0.92}
      />
      <AssetModel
        url={MODEL_PATHS.vegetation}
        position={[plan.width / 2 + 10.2, 0, plan.depth / 2 + 7.2]}
        rotation={[0, 1.15, 0]}
        scale={landscapeScale * 0.68}
      />
    </group>
  );
};

export const RealismInteriorAssets: React.FC<{ plan: FloorplanData }> = ({ plan }) => {
  const furnitureScale = plan.width < 4 ? 0.66 : plan.width < 7 ? 0.82 : 0.95;

  return (
    <group>
      <AssetModel
        url={MODEL_PATHS.kitchen}
        position={[-plan.width / 2 + 1.15, 0, -plan.depth / 2 + 0.48]}
        scale={plan.width < 4 ? 0.72 : 0.92}
      />
      <AssetModel
        url={MODEL_PATHS.bathroom}
        position={[0, 0, -1.9]}
        scale={plan.width < 4 ? 0.72 : 0.88}
      />
      <AssetModel
        url={MODEL_PATHS.living}
        position={[-plan.width * 0.18, 0, plan.depth * 0.1]}
        scale={furnitureScale}
      />
      {plan.width >= 5.5 ? (
        <>
          <AssetModel
            url={MODEL_PATHS.bedroom}
            position={[plan.width * 0.31, 0, -plan.depth * 0.18]}
            rotation={[0, Math.PI / 2, 0]}
            scale={plan.width > 10 ? 0.9 : 0.82}
          />
          <AssetModel
            url={MODEL_PATHS.bedroom}
            position={[plan.width * 0.31, 0, plan.depth * 0.32]}
            rotation={[0, Math.PI / 2, 0]}
            scale={plan.width > 8 ? 0.78 : 0.68}
          />
        </>
      ) : (
        <AssetModel
          url={MODEL_PATHS.bedroom}
          position={[plan.width * 0.08, 0, plan.depth * 0.28]}
          rotation={[0, Math.PI / 2, 0]}
          scale={0.58}
        />
      )}
      {plan.width >= 8.5 && (
        <AssetModel
          url={MODEL_PATHS.bedroom}
          position={[-plan.width * 0.34, 0, plan.depth * 0.34]}
          rotation={[0, Math.PI / 2, 0]}
          scale={0.72}
        />
      )}
      <AssetModel
        url={MODEL_PATHS.lighting}
        position={[0, 0, 0]}
        scale={[Math.max(0.78, Math.min(1.15, plan.width / 8)), 1, 1]}
      />
    </group>
  );
};

Object.values(MODEL_PATHS).forEach((url) => useGLTF.preload(url));
