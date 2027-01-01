export class SeededRandom {
  private state: number;

  constructor(seed: number) {
    this.state = seed >>> 0 || 0x9e3779b9;
  }

  next(): number {
    // Mulberry32 gives repeatable placement and procedural noise from a fixed seed.
    this.state = (this.state + 0x6d2b79f5) >>> 0;
    let value = this.state;
    value = Math.imul(value ^ (value >>> 15), value | 1);
    value ^= value + Math.imul(value ^ (value >>> 7), value | 61);
    return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
  }

  range(min: number, max: number): number {
    return min + (max - min) * this.next();
  }

  integer(min: number, maxExclusive: number): number {
    return Math.floor(this.range(min, maxExclusive));
  }

  choose<T>(items: readonly T[]): T {
    if (items.length === 0) throw new Error("Cannot choose from an empty collection");
    return items[this.integer(0, items.length)]!;
  }
}

export function smoothNoise2D(x: number, z: number, seed: number): number {
  const hash = (ix: number, iz: number): number => {
    const raw = Math.sin(ix * 127.1 + iz * 311.7 + seed * 74.7) * 43758.5453;
    return (raw - Math.floor(raw)) * 2 - 1;
  };
  const ix = Math.floor(x);
  const iz = Math.floor(z);
  const fx = x - ix;
  const fz = z - iz;
  const sx = fx * fx * (3 - 2 * fx);
  const sz = fz * fz * (3 - 2 * fz);
  const a = hash(ix, iz);
  const b = hash(ix + 1, iz);
  const c = hash(ix, iz + 1);
  const d = hash(ix + 1, iz + 1);
  const top = a + (b - a) * sx;
  const bottom = c + (d - c) * sx;
  return top + (bottom - top) * sz;
}
