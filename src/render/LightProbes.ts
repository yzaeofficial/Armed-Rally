import * as THREE from "three";

export interface ProbeGrid {
  version: 1;
  origin: readonly [number, number, number];
  cellSize: number;
  dims: readonly [number, number, number];
  coefficients: Float32Array;
}

function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

export function decodeBase64Float32(base64: string): Float32Array {
  const binary = atob(base64);
  if (binary.length % 4 !== 0) throw new Error("Probe coefficient bytes must be divisible by four");
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) bytes[i] = binary.charCodeAt(i);
  return new Float32Array(bytes.buffer);
}

export function parseProbeGrid(value: unknown): ProbeGrid | null {
  if (!isObject(value) || value.version !== 1 || typeof value.cellSize !== "number" || value.cellSize <= 0 ||
      !Array.isArray(value.origin) || !Array.isArray(value.dims) || typeof value.coefficients !== "string") return null;
  if (value.origin.length !== 3 || value.dims.length !== 3) return null;
  const origin = value.origin;
  const dims = value.dims;
  if (!origin.every((n) => typeof n === "number" && Number.isFinite(n)) ||
      !dims.every((n) => Number.isInteger(n) && typeof n === "number" && n > 0)) return null;
  try {
    const coefficients = decodeBase64Float32(value.coefficients);
    const count = (dims[0] as number) * (dims[1] as number) * (dims[2] as number);
    if (coefficients.length !== count * 27) return null;
    return {
      version: 1,
      origin: [origin[0] as number, origin[1] as number, origin[2] as number],
      cellSize: value.cellSize,
      dims: [dims[0] as number, dims[1] as number, dims[2] as number],
      coefficients
    };
  } catch {
    return null;
  }
}

export function sampleProbeCoefficients(grid: ProbeGrid, position: THREE.Vector3): Float32Array {
  const [nx, ny, nz] = grid.dims;
  const gx = Math.max(0, Math.min(nx - 1, (position.x - grid.origin[0]) / grid.cellSize));
  const gy = Math.max(0, Math.min(ny - 1, (position.y - grid.origin[1]) / grid.cellSize));
  const gz = Math.max(0, Math.min(nz - 1, (position.z - grid.origin[2]) / grid.cellSize));
  const x0 = Math.floor(gx), y0 = Math.floor(gy), z0 = Math.floor(gz);
  const x1 = Math.min(nx - 1, x0 + 1), y1 = Math.min(ny - 1, y0 + 1), z1 = Math.min(nz - 1, z0 + 1);
  const tx = gx - x0, ty = gy - y0, tz = gz - z0;
  const out = new Float32Array(27);
  const probes = [
    [x0, y0, z0, (1 - tx) * (1 - ty) * (1 - tz)],
    [x1, y0, z0, tx * (1 - ty) * (1 - tz)],
    [x0, y1, z0, (1 - tx) * ty * (1 - tz)],
    [x1, y1, z0, tx * ty * (1 - tz)],
    [x0, y0, z1, (1 - tx) * (1 - ty) * tz],
    [x1, y0, z1, tx * (1 - ty) * tz],
    [x0, y1, z1, (1 - tx) * ty * tz],
    [x1, y1, z1, tx * ty * tz]
  ] as const;
  for (const [x, y, z, weight] of probes) {
    const probeIndex = (z * ny + y) * nx + x;
    const offset = probeIndex * 27;
    for (let coefficient = 0; coefficient < 27; coefficient += 1) {
      out[coefficient] += grid.coefficients[offset + coefficient]! * weight;
    }
  }
  return out;
}

export function createLightProbe(grid: ProbeGrid, position: THREE.Vector3): THREE.LightProbe {
  const values = sampleProbeCoefficients(grid, position);
  const probe = new THREE.LightProbe();
  probe.intensity = 1;
  for (let index = 0; index < 9; index += 1) {
    probe.sh.coefficients[index]!.set(values[index * 3]!, values[index * 3 + 1]!, values[index * 3 + 2]!);
  }
  return probe;
}
