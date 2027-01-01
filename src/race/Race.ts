import * as THREE from "three";
import { Track, type TrackSpawn } from "../world/Track";

export interface RaceVehicle {
  readonly id: string;
  readonly position: THREE.Vector3;
  getSpeed(): number;
  getYaw(): number;
}

export interface RaceCarProgress {
  lap: number;
  nextCheckpoint: number;
  checkpointsPassed: number;
  lastPassedCheckpoint: number;
  previousSignedDistance: number;
  loopReady: boolean;
  lapElapsed: number;
  lapTimes: number[];
  finished: boolean;
  dnf: boolean;
}

const CHECKPOINT_HALF_WIDTH = 6;
const COUNTDOWN_SECONDS = 3;
const PLAYER_LAPS_TO_FINISH = 3;
const ENEMY_DNF_DELAY_SECONDS = 20;

export function didCrossCheckpoint(previousDistance: number, currentDistance: number): boolean {
  return previousDistance < 0 && currentDistance >= 0;
}

function signedPlaneDistance(position: THREE.Vector3, checkpoint: THREE.Vector3, tangent: THREE.Vector3): number {
  return (position.x - checkpoint.x) * tangent.x +
    (position.z - checkpoint.z) * tangent.z;
}

function sideDistance(position: THREE.Vector3, checkpoint: THREE.Vector3, tangent: THREE.Vector3): number {
  const sideX = tangent.z;
  const sideZ = -tangent.x;
  return Math.abs((position.x - checkpoint.x) * sideX + (position.z - checkpoint.z) * sideZ);
}

function createProgress(car: RaceVehicle, track: Track): RaceCarProgress {
  const checkpoint = track.checkpoints[0]!;
  return {
    lap: 0,
    nextCheckpoint: 0,
    checkpointsPassed: 0,
    lastPassedCheckpoint: -1,
    previousSignedDistance: signedPlaneDistance(car.position, checkpoint.position, checkpoint.tangent),
    loopReady: false,
    lapElapsed: 0,
    lapTimes: [],
    finished: false,
    dnf: false
  };
}

export class RaceManager {
  private readonly track: Track;
  private readonly cars: readonly RaceVehicle[];
  private readonly progress = new Map<RaceVehicle, RaceCarProgress>();
  private raceTime = 0;
  private countdown = COUNTDOWN_SECONDS;
  private finishedAt: number | null = null;

  constructor(track: Track, cars: readonly RaceVehicle[]) {
    this.track = track;
    this.cars = cars;
    this.resetStates();
  }

  private resetStates(): void {
    this.progress.clear();
    for (const car of this.cars) this.progress.set(car, createProgress(car, this.track));
    this.raceTime = 0;
    this.countdown = COUNTDOWN_SECONDS;
    this.finishedAt = null;
  }

  get isGo(): boolean {
    return this.countdown <= 0 && !this.finished;
  }

  get countdownLabel(): string {
    if (this.countdown > 2) return "3";
    if (this.countdown > 1) return "2";
    if (this.countdown > 0) return "1";
    if (this.countdown > -0.75) return "GO";
    return "";
  }

  get elapsedSeconds(): number {
    return this.raceTime;
  }

  get finished(): boolean {
    const player = this.cars[0];
    return player ? (this.progress.get(player)?.finished ?? false) : false;
  }

  private progressScore(car: RaceVehicle): number {
    const item = this.progress.get(car);
    if (!item) return -1;
    return item.lap * 8 + item.checkpointsPassed + this.fractionToNextCheckpoint(car, item);
  }

  getPosition(car: RaceVehicle): number {
    if (!this.progress.has(car)) return this.cars.length;
    const current = this.progressScore(car);
    let position = 1;
    for (const other of this.cars) {
      if (other !== car && this.progressScore(other) > current) position += 1;
    }
    return position;
  }

  getProgress(car: RaceVehicle): RaceCarProgress {
    return this.progress.get(car) ?? createProgress(car, this.track);
  }

  private fractionToNextCheckpoint(car: RaceVehicle, state: RaceCarProgress): number {
    const target = this.track.checkpoints[state.nextCheckpoint]!;
    const distance = car.position.distanceTo(target.position);
    return Math.max(0, 1 - distance / Math.max(1, this.track.length / 8));
  }

  update(dt: number): void {
    const step = Math.max(0, dt);
    if (this.countdown > 0) {
      this.countdown = Math.max(0, this.countdown - step);
      return;
    }
    if (this.countdown > -0.75) this.countdown -= step;
    this.raceTime += step;
    for (const car of this.cars) {
      const state = this.progress.get(car);
      if (!state || state.finished || state.dnf) continue;
      state.lapElapsed += step;
      const checkpoint = this.track.checkpoints[state.nextCheckpoint]!;
      const currentDistance = signedPlaneDistance(car.position, checkpoint.position, checkpoint.tangent);
      const crossedForward = didCrossCheckpoint(state.previousSignedDistance, currentDistance);
      const insideWidth = sideDistance(car.position, checkpoint.position, checkpoint.tangent) <= CHECKPOINT_HALF_WIDTH;
      if (crossedForward && insideWidth) this.passCheckpoint(car, state);
      // After a checkpoint advances, establish the signed distance for the newly expected plane.
      const activeCheckpoint = this.track.checkpoints[state.nextCheckpoint]!;
      state.previousSignedDistance = signedPlaneDistance(
        car.position,
        activeCheckpoint.position,
        activeCheckpoint.tangent
      );
    }

    const player = this.cars[0];
    if (player && this.progress.get(player)?.finished) {
      if (this.finishedAt === null) this.finishedAt = this.raceTime;
      if (this.raceTime - this.finishedAt >= ENEMY_DNF_DELAY_SECONDS) {
        for (const car of this.cars.slice(1)) {
          const state = this.progress.get(car);
          if (state && !state.finished) state.dnf = true;
        }
      }
    }
  }

  private passCheckpoint(_car: RaceVehicle, state: RaceCarProgress): void {
    const passedIndex = state.nextCheckpoint;
    state.lastPassedCheckpoint = passedIndex;
    state.checkpointsPassed += 1;
    if (passedIndex === 7) state.loopReady = true;
    if (passedIndex === 0 && state.loopReady) {
      state.lap += 1;
      state.lapTimes.push(state.lapElapsed);
      state.lapElapsed = 0;
      state.loopReady = false;
      if (state.lap >= PLAYER_LAPS_TO_FINISH && _car === this.cars[0]) {
        state.finished = true;
        this.finishedAt = this.raceTime;
      }
      if (state.lap >= PLAYER_LAPS_TO_FINISH && _car !== this.cars[0]) state.finished = true;
    }
    state.nextCheckpoint = (passedIndex + 1) % 8;
  }

  resyncVehicle(car: RaceVehicle): void {
    const state = this.progress.get(car);
    if (!state) return;
    const checkpoint = this.track.checkpoints[state.nextCheckpoint]!;
    state.previousSignedDistance = signedPlaneDistance(car.position, checkpoint.position, checkpoint.tangent);
  }

  lastPassedSpawn(car: RaceVehicle): TrackSpawn {
    const state = this.progress.get(car);
    if (!state || state.lastPassedCheckpoint < 0) return this.track.getSpawn(0);
    const checkpoint = this.track.checkpoints[state.lastPassedCheckpoint]!;
    const tangent = checkpoint.tangent;
    const position = checkpoint.position.clone().addScaledVector(tangent, -3);
    return {
      position,
      yaw: Math.atan2(tangent.x, tangent.z)
    };
  }

  resultsText(): string {
    return this.cars.map((car, index) => {
      const state = this.progress.get(car);
      if (!state) return \`\${index + 1}. \${car.id}: no result\`;
      const status = state.dnf ? "DNF" : state.finished ? "FINISHED" : \`\${state.lap}/3 laps\`;
      const total = this.formatTime(state.lapTimes.reduce((sum, value) => sum + value, 0));
      const laps = state.lapTimes.map((time, lap) => \`Lap \${lap + 1}: \${this.formatTime(time)}\`).join(" · ");
      return \`\${index + 1}. \${car.id}: \${status} · \${total}\${laps ? \` · \${laps}\` : ""}\`;
    }).join("\n");
  }

  private formatTime(seconds: number): string {
    const minutes = Math.floor(seconds / 60);
    const remainder = seconds - minutes * 60;
    return \`\${String(minutes).padStart(2, "0")}:\${remainder.toFixed(1).padStart(4, "0")}\`;
  }

  restart(): void {
    this.resetStates();
  }
}
