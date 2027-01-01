declare module "n8ao" {
  interface N8AOConfiguration {
    aoSamples: number;
    aoRadius: number;
    denoiseSamples: number;
    denoiseRadius: number;
    denoiseIterations: number;
    distanceFalloff: number;
    intensity: number;
    halfRes: boolean;
    gammaCorrection: boolean;
  }

  export class N8AOPass {
    constructor(scene: import("three").Scene, camera: import("three").Camera, width?: number, height?: number);
    readonly configuration: N8AOConfiguration;
    readonly isPass: boolean;
    enabled: boolean;
    needsSwap: boolean;
    clear: boolean;
    renderToScreen: boolean;
    setQualityMode(mode: "Performance" | "Low" | "Medium" | "High" | "Ultra"): void;
    setSize(width: number, height: number): void;
    render(
      renderer: import("three").WebGLRenderer,
      writeBuffer: import("three").WebGLRenderTarget,
      readBuffer: import("three").WebGLRenderTarget,
      deltaTime: number,
      maskActive: boolean
    ): void;
    dispose(): void;
  }
}
