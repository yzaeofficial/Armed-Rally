import * as THREE from "three";
import { CSM } from "three/examples/jsm/csm/CSM.js";
import type { QualityTier } from "../core/Quality";

const SUN_AZIMUTH = 250 * Math.PI / 180;
const SUN_ELEVATION = 15 * Math.PI / 180;
const SUN_INTENSITY = 2.6;
const HIGH_CASCADE_COUNT = 4;
const HIGH_CASCADE_MAP_SIZE = 2048;
const HIGH_SHADOW_DISTANCE = 120;
const HIGH_SHADOW_FAR = 150;
const LOW_SHADOW_MAP_SIZE = 1024;
const LOW_SHADOW_HALF_EXTENT = 45;

const SUN_POSITION = new THREE.Vector3(
  Math.cos(SUN_AZIMUTH) * Math.cos(SUN_ELEVATION) * 70,
  Math.sin(SUN_ELEVATION) * 70,
  Math.sin(SUN_AZIMUTH) * Math.cos(SUN_ELEVATION) * 70
);
const CSM_LIGHT_DIRECTION = SUN_POSITION.clone().negate().normalize();

export interface LightingController {
  readonly cascadeCount: number;
  setTier(tier: QualityTier): void;
  setupMaterials(): void;
  update(): void;
  rebuild(): void;
  dispose(): void;
}

export function addLighting(
  scene: THREE.Scene,
  camera: THREE.Camera,
  initialTier: QualityTier
): LightingController {
  const sun = new THREE.DirectionalLight(0xffb878, SUN_INTENSITY);
  sun.position.copy(SUN_POSITION);
  sun.castShadow = true;
  sun.shadow.mapSize.set(LOW_SHADOW_MAP_SIZE, LOW_SHADOW_MAP_SIZE);
  sun.shadow.camera.left = -LOW_SHADOW_HALF_EXTENT;
  sun.shadow.camera.right = LOW_SHADOW_HALF_EXTENT;
  sun.shadow.camera.top = LOW_SHADOW_HALF_EXTENT;
  sun.shadow.camera.bottom = -LOW_SHADOW_HALF_EXTENT;
  sun.shadow.camera.near = 1;
  sun.shadow.camera.far = HIGH_SHADOW_FAR;
  sun.shadow.bias = -0.00025;
  sun.shadow.normalBias = 0.025;
  sun.shadow.camera.updateProjectionMatrix();
  scene.add(sun);

  scene.add(new THREE.HemisphereLight(0xffd7a8, 0x4a5a2a, 0.8));
  scene.add(new THREE.AmbientLight(0xffffff, 0.18));

  let tier = initialTier;
  let csm: CSM | null = null;

  const setupMaterials = (): void => {
    const activeCsm = csm;
    if (!activeCsm) return;
    const configured = new Set<THREE.Material>();
    scene.traverse((object) => {
      if (!(object instanceof THREE.Mesh)) return;
      const materials = Array.isArray(object.material) ? object.material : [object.material];
      for (const material of materials) {
        const isLit = material instanceof THREE.MeshStandardMaterial ||
          material instanceof THREE.MeshPhongMaterial ||
          material instanceof THREE.MeshLambertMaterial;
        if (isLit && !configured.has(material)) {
          activeCsm.setupMaterial(material);
          configured.add(material);
        }
      }
    });
  };

  const removeCsm = (): void => {
    if (!csm) return;
    csm.remove();
    csm.dispose();
    csm = null;
  };

  const addCsm = (): void => {
    if (csm) return;
    // CSM splits the camera frustum into four 2048px shadow maps and caps
    // the useful shadow distance to the 120m driving view.
    csm = new CSM({
      camera,
      parent: scene,
      cascades: HIGH_CASCADE_COUNT,
      maxFar: HIGH_SHADOW_DISTANCE,
      mode: "practical",
      shadowMapSize: HIGH_CASCADE_MAP_SIZE,
      shadowBias: -0.00025,
      lightDirection: CSM_LIGHT_DIRECTION.clone(),
      lightIntensity: SUN_INTENSITY,
      lightNear: 1,
      lightFar: HIGH_SHADOW_FAR,
      lightMargin: 24
    });
    for (const light of csm.lights) {
      light.color.setHex(0xffb878);
      light.castShadow = true;
      light.shadow.normalBias = 0.025;
    }
    setupMaterials();
  };

  const setTier = (nextTier: QualityTier): void => {
    if (tier === nextTier) return;
    tier = nextTier;
    if (tier === "high") {
      sun.castShadow = false;
      sun.intensity = 0;
      addCsm();
    } else {
      removeCsm();
      sun.intensity = SUN_INTENSITY;
      sun.castShadow = true;
      sun.shadow.mapSize.set(LOW_SHADOW_MAP_SIZE, LOW_SHADOW_MAP_SIZE);
    }
  };

  const update = (): void => {
    csm?.update();
  };

  const rebuild = (): void => {
    if (csm) csm.updateFrustums();
  };

  const dispose = (): void => {
    removeCsm();
    scene.remove(sun);
  };

  if (initialTier === "high") {
    sun.castShadow = false;
    sun.intensity = 0;
    addCsm();
  }

  return {
    get cascadeCount(): number {
      return csm?.cascades ?? 1;
    },
    setTier,
    setupMaterials,
    update,
    rebuild,
    dispose
  };
}
