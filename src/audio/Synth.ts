export interface LoopSynth {
  update(speedKmh: number, amount: number): void;
  stop(): void;
}

export type SynthOneShotKind = "mud" | "collision" | "flat" | "brake" | "ui";

export interface SynthOneShot {
  gain: GainNode;
  source: AudioNode;
  stop(): void;
}

function makeNoiseBuffer(context: AudioContext, brown = false): AudioBuffer {
  const length = context.sampleRate * 2;
  const buffer = context.createBuffer(1, length, context.sampleRate);
  const data = buffer.getChannelData(0);
  let last = 0;
  for (let index = 0; index < length; index += 1) {
    const white = Math.random() * 2 - 1;
    last = brown ? (last + 0.02 * white) / 1.02 : white;
    data[index] = brown ? last * 3.5 : white;
  }
  return buffer;
}

function createNoiseLoop(
  context: AudioContext,
  destination: AudioNode,
  filterType: BiquadFilterType,
  frequency: number,
  q: number,
  initialGain: number
): { source: AudioBufferSourceNode; filter: BiquadFilterNode; gain: GainNode; stop(): void } {
  const source = context.createBufferSource();
  source.buffer = makeNoiseBuffer(context, filterType === "lowpass");
  source.loop = true;
  const filter = context.createBiquadFilter();
  filter.type = filterType;
  filter.frequency.value = frequency;
  filter.Q.value = q;
  const gain = context.createGain();
  gain.gain.value = initialGain;
  source.connect(filter);
  filter.connect(gain);
  gain.connect(destination);
  source.start();
  return { source, filter, gain, stop: () => { try { source.stop(); } catch { /* already stopped */ } } };
}

export function createEngineLoop(context: AudioContext, destination: AudioNode): LoopSynth {
  const saw = context.createOscillator();
  const square = context.createOscillator();
  const filter = context.createBiquadFilter();
  const gain = context.createGain();
  const squareGain = context.createGain();
  saw.type = "sawtooth";
  square.type = "square";
  filter.type = "lowpass";
  filter.frequency.value = 380;
  squareGain.gain.value = 0.25;
  gain.gain.value = 0.25;
  saw.connect(filter);
  square.connect(squareGain);
  squareGain.connect(filter);
  filter.connect(gain);
  gain.connect(destination);
  saw.start();
  square.start();
  let smoothRpm = 800;
  return {
    update(speedKmh, throttle) {
      const targetRpm = 800 + 55 * speedKmh + 600 * throttle;
      smoothRpm += (targetRpm - smoothRpm) * 0.12;
      const baseFrequency = 40 + smoothRpm / 40;
      const now = context.currentTime;
      saw.frequency.setTargetAtTime(baseFrequency, now, 0.06);
      square.frequency.setTargetAtTime(baseFrequency * 2, now, 0.06);
      filter.frequency.setTargetAtTime(250 + smoothRpm / 6, now, 0.08);
      gain.gain.setTargetAtTime(0.25 + 0.35 * throttle, now, 0.08);
    },
    stop() {
      saw.stop();
      square.stop();
      gain.disconnect();
    }
  };
}

export function createTireHissLoop(context: AudioContext, destination: AudioNode): LoopSynth {
  const node = createNoiseLoop(context, destination, "bandpass", 3500, 0.8, 0);
  return {
    update(speedKmh, sagFactor) {
      const speed = Math.max(0, Math.min(1, speedKmh / 54));
      node.gain.gain.setTargetAtTime(0.25 * sagFactor * speed, context.currentTime, 0.08);
    },
    stop: node.stop
  };
}

export function createRimScrapeLoop(context: AudioContext, destination: AudioNode): LoopSynth {
  const node = createNoiseLoop(context, destination, "bandpass", 1200, 2, 0);
  return {
    update(speedKmh, shredded) {
      node.filter.frequency.setTargetAtTime(1200 + 40 * speedKmh, context.currentTime, 0.08);
      node.gain.gain.setTargetAtTime(0.3 * Math.max(0, Math.min(1, speedKmh / 28)) * shredded, context.currentTime, 0.1);
    },
    stop: node.stop
  };
}

export function createWindLoop(context: AudioContext, destination: AudioNode): LoopSynth {
  const node = createNoiseLoop(context, destination, "lowpass", 400, 0.7, 0.06);
  return {
    update(speedKmh) {
      node.filter.frequency.setTargetAtTime(400 + 6 * speedKmh, context.currentTime, 0.2);
      node.gain.gain.setTargetAtTime(0.06 + speedKmh / 300, context.currentTime, 0.2);
    },
    stop: node.stop
  };
}

export function createWoodsLoop(context: AudioContext, destination: AudioNode): LoopSynth {
  const node = createNoiseLoop(context, destination, "lowpass", 700, 0.5, 0.018);
  let birdTimer = 0;
  let disposed = false;
  const scheduleBird = (): void => {
    if (disposed) return;
    const delay = 1000 + Math.random() * 4000;
    birdTimer = window.setTimeout(() => {
      if (!disposed && context.state === "running") {
        const oscillator = context.createOscillator();
        const gain = context.createGain();
        oscillator.type = "sine";
        oscillator.frequency.setValueAtTime(2500 + Math.random() * 400, context.currentTime);
        oscillator.frequency.exponentialRampToValueAtTime(4000 + Math.random() * 500, context.currentTime + 0.12);
        gain.gain.setValueAtTime(0, context.currentTime);
        gain.gain.linearRampToValueAtTime(0.02, context.currentTime + 0.025);
        gain.gain.exponentialRampToValueAtTime(0.0001, context.currentTime + 0.16);
        oscillator.connect(gain);
        gain.connect(destination);
        oscillator.start();
        oscillator.stop(context.currentTime + 0.17);
      }
      scheduleBird();
    }, delay);
  };
  scheduleBird();
  return {
    update() {},
    stop() {
      disposed = true;
      window.clearTimeout(birdTimer);
      node.stop();
    }
  };
}

export function playSynthOneShot(
  context: AudioContext,
  destination: AudioNode,
  kind: SynthOneShotKind,
  volume: number
): SynthOneShot {
  const gain = context.createGain();
  const oscillator = context.createOscillator();
  const now = context.currentTime;
  const safeVolume = Math.max(0.0001, volume);
  oscillator.connect(gain);
  gain.connect(destination);
  oscillator.type = kind === "ui" ? "square" : "sine";

  let duration = 0.12;
  let startFrequency = 180;
  let endFrequency = 100;
  if (kind === "mud") {
    duration = 0.25;
    startFrequency = 150;
    endFrequency = 65;
    oscillator.type = "triangle";
  } else if (kind === "collision") {
    duration = 0.2;
    startFrequency = 180;
    endFrequency = 85;
  } else if (kind === "flat") {
    duration = 0.15;
    startFrequency = 80;
    endFrequency = 45;
  } else if (kind === "brake") {
    duration = 0.08;
    startFrequency = 1400;
    endFrequency = 1460;
    oscillator.type = "sine";
  } else if (kind === "ui") {
    duration = 0.008;
    startFrequency = 2400;
    endFrequency = 2400;
  }

  oscillator.frequency.setValueAtTime(startFrequency, now);
  if (kind === "collision" || kind === "mud" || kind === "flat") {
    oscillator.frequency.exponentialRampToValueAtTime(Math.max(1, endFrequency), now + duration);
  }
  gain.gain.setValueAtTime(safeVolume, now);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
  oscillator.start(now);
  oscillator.stop(now + duration + 0.01);
  return {
    gain,
    source: oscillator,
    stop() {
      try { oscillator.stop(); } catch { /* already stopped */ }
      gain.disconnect();
    }
  };
}
