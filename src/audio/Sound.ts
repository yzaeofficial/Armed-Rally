import type { Settings } from "../core/Settings";
import type { InputState } from "../core/Input";
import type { DamageState } from "../vehicle/Damage";
import {
  createEngineLoop,
  createTireHissLoop,
  createRimScrapeLoop,
  createWindLoop,
  createWoodsLoop,
  playSynthOneShot,
  type LoopSynth,
  type SynthOneShotKind
} from "./Synth";

interface OneShotVoice {
  gain: GainNode;
  source: AudioNode;
  stop(): void;
}

const MAX_ONE_SHOT_VOICES = 24;
const AUDIO_FADE_SECONDS = 0.5;

export class SoundManager {
  private readonly settings: Readonly<Settings>;
  private context: AudioContext | null = null;
  private master: GainNode | null = null;
  private compressor: DynamicsCompressorNode | null = null;
  private buses: Record<"engine" | "tires" | "impacts" | "ambience" | "ui", GainNode> | null = null;
  private engine: LoopSynth | null = null;
  private tireHiss: LoopSynth | null = null;
  private rimScrape: LoopSynth | null = null;
  private wind: LoopSynth | null = null;
  private woods: LoopSynth | null = null;
  private readonly voices: OneShotVoice[] = [];
  private disposed = false;
  private brakeSquealing = false;
  private lastMasterVolume = -1;
  private lastEffectsVolume = -1;
  private readonly onVisibility = (): void => {
    if (document.hidden) this.pause();
    else void this.resume();
  };

  constructor(settings: Readonly<Settings>) {
    this.settings = settings;
    document.addEventListener("visibilitychange", this.onVisibility);
  }

  async unlock(): Promise<void> {
    if (this.disposed) return;
    if (!this.context) this.createGraph();
    if (!this.context) return;
    try {
      await this.context.resume();
    } catch {
      // Audio remains optional; the game itself continues without sound.
    }
  }

  private createGraph(): void {
    const Context = window.AudioContext;
    const context = new Context();
    const master = context.createGain();
    const compressor = context.createDynamicsCompressor();
    compressor.threshold.value = -18;
    compressor.ratio.value = 4;
    const buses = {
      engine: context.createGain(),
      tires: context.createGain(),
      impacts: context.createGain(),
      ambience: context.createGain(),
      ui: context.createGain()
    };
    buses.engine.connect(master);
    buses.tires.connect(master);
    buses.impacts.connect(master);
    buses.ambience.connect(master);
    buses.ui.connect(master);
    master.connect(compressor);
    compressor.connect(context.destination);
    master.gain.value = this.settings.masterVolume / 100;
    for (const bus of Object.values(buses)) bus.gain.value = this.settings.effectsVolume / 100;
    this.context = context;
    this.master = master;
    this.compressor = compressor;
    this.buses = buses;
    this.engine = createEngineLoop(context, buses.engine);
    this.tireHiss = createTireHissLoop(context, buses.tires);
    this.rimScrape = createRimScrapeLoop(context, buses.tires);
    this.wind = createWindLoop(context, buses.ambience);
    this.woods = createWoodsLoop(context, buses.ambience);
  }

  updateVehicle(speedMps: number, input: InputState, _dt: number, damage?: DamageState): void {
    if (!this.context || !this.buses) return;
    const now = this.context.currentTime;
    if (this.lastMasterVolume !== this.settings.masterVolume) {
      this.lastMasterVolume = this.settings.masterVolume;
      this.master?.gain.setTargetAtTime(this.settings.masterVolume / 100, now, 0.04);
    }
    if (this.lastEffectsVolume !== this.settings.effectsVolume) {
      this.lastEffectsVolume = this.settings.effectsVolume;
      if (this.buses) {
        for (const bus of Object.values(this.buses)) bus.gain.setTargetAtTime(this.settings.effectsVolume / 100, now, 0.04);
      }
    }
    const speedKmh = speedMps * 3.6;
    this.engine?.update(speedKmh, input.throttle);
    this.wind?.update(speedKmh, input.throttle);
    let sagFactor = 0;
    if (damage) {
      for (let index = 0; index < damage.tires.length; index += 1) {
        const tireSag = 1 - damage.tires[index]!.health / 100;
        if (tireSag > sagFactor) sagFactor = tireSag;
      }
    }
    this.tireHiss?.update(speedKmh, sagFactor);
    this.rimScrape?.update(speedKmh, damage?.shredded ? 1 : 0);
    const squeal = input.brake > 0.7 && speedKmh > 30;
    if (squeal && !this.brakeSquealing) this.playOneShot("brake", Math.min(0.12, 0.08 + speedKmh / 1000));
    this.brakeSquealing = squeal;
  }

  private playOneShot(kind: SynthOneShotKind, volume: number): void {
    if (!this.context || !this.buses) return;
    const bus = kind === "ui" ? this.buses.ui : kind === "collision" || kind === "mud" || kind === "flat"
      ? this.buses.impacts : this.buses.tires;
    if (this.voices.length >= MAX_ONE_SHOT_VOICES) {
      let quietestIndex = 0;
      for (let index = 1; index < this.voices.length; index += 1) {
        if (this.voices[index]!.gain.gain.value < this.voices[quietestIndex]!.gain.gain.value) quietestIndex = index;
      }
      this.voices[quietestIndex]!.stop();
      this.voices.splice(quietestIndex, 1);
    }
    const voice = playSynthOneShot(this.context, bus, kind, volume);
    this.voices.push(voice);
    window.setTimeout(() => {
      const index = this.voices.indexOf(voice);
      if (index >= 0) this.voices.splice(index, 1);
    }, 900);
  }

  playMudSplash(speedMps: number): void {
    this.playOneShot("mud", Math.min(0.65, 0.2 + speedMps * 0.025));
  }

  playCollision(intensity = 0.5): void {
    this.playOneShot("collision", Math.max(0.08, Math.min(0.8, intensity)));
  }

  playFlatThump(): void {
    this.playOneShot("flat", 0.55);
    if (this.settings.vibration && "vibrate" in navigator) navigator.vibrate([80, 40, 80]);
  }

  playUiClick(): void {
    this.playOneShot("ui", 0.25);
  }

  pause(): void {
    if (this.context?.state === "running") void this.context.suspend();
  }

  async resume(): Promise<void> {
    if (!this.context || this.disposed) return;
    try {
      await this.context.resume();
      if (this.master) {
        this.master.gain.cancelScheduledValues(this.context.currentTime);
        this.master.gain.setValueAtTime(0, this.context.currentTime);
        this.master.gain.linearRampToValueAtTime(this.settings.masterVolume / 100, this.context.currentTime + AUDIO_FADE_SECONDS);
      }
    } catch {
      // A later user gesture can retry on platforms requiring audio permission.
    }
  }

  get voiceCount(): number {
    return this.voices.length;
  }

  get contextState(): string {
    return this.context?.state ?? "not-created";
  }

  dispose(): void {
    if (this.disposed) return;
    this.disposed = true;
    document.removeEventListener("visibilitychange", this.onVisibility);
    this.engine?.stop();
    this.tireHiss?.stop();
    this.rimScrape?.stop();
    this.wind?.stop();
    this.woods?.stop();
    for (const voice of this.voices) voice.stop();
    this.voices.length = 0;
    if (this.context) void this.context.close();
    this.context = null;
    this.buses = null;
    this.master = null;
    this.compressor = null;
  }
}
