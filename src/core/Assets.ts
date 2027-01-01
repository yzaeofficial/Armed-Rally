import * as THREE from "three";

const AUDIO_EXTENSIONS = [".ogg", ".mp3"] as const;

export async function loadOptionalAudio(name: string): Promise<AudioBuffer | null> {
  if (typeof window === "undefined" || !("AudioContext" in window)) return null;
  for (const extension of AUDIO_EXTENSIONS) {
    try {
      const response = await fetch(`/audio/${name}${extension}`, { cache: "force-cache" });
      if (!response.ok) continue;
      const bytes = await response.arrayBuffer();
      const context = new AudioContext();
      const decoded = await context.decodeAudioData(bytes.slice(0));
      await context.close();
      return decoded;
    } catch {
      // Missing optional files are an expected fallback to procedural synthesis.
    }
  }
  return null;
}

export async function loadOptionalTexture(name: string): Promise<THREE.Texture | null> {
  for (const extension of [".jpg", ".png"] as const) {
    try {
      const response = await fetch(`/textures/${name}${extension}`, { cache: "force-cache" });
      if (!response.ok) continue;
      const blob = await response.blob();
      const bitmap = await createImageBitmap(blob);
      const texture = new THREE.Texture(bitmap);
      texture.colorSpace = THREE.SRGBColorSpace;
      texture.needsUpdate = true;
      return texture;
    } catch {
      // Generated canvas textures remain available if an override cannot be loaded.
    }
  }
  return null;
}
