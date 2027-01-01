export interface TireDamage {
  health: number;
  sagRemaining: number;
  isFlat: boolean;
}

export interface DamageState {
  tires: [TireDamage, TireDamage, TireDamage, TireDamage];
  heat: number;
  shredded: boolean;
  sparkRemaining: number;
  effects: DamageEffects;
}

export interface DamageEffects {
  yawTorque: number;
  fishtailTorque: number;
  rimDrag: number;
  rimSpark: boolean;
  newlyFlat: number[];
  newlyShredded: boolean;
}

export const SAG_DURATION_SECONDS = 5;
export const FLAT_GRIP = 0.35;
export const SAG_GRIP_BASE = 0.6;
export const PULL_TORQUE_MAX = 1200;
export const FISHTAIL_TORQUE = 800;
export const FISHTAIL_FREQUENCY_HZ = 2.5;
export const SHRED_HEAT_THRESHOLD = 100;
export const FLAT_HEAT_RATE = 5;
export const COOLING_RATE = 2;
export const HEAT_MIN_SPEED_MPS = 5.6;
export const FISHTAIL_MIN_SPEED_MPS = 11;
export const RIM_SPARK_INTERVAL_SECONDS = 0.1;

function createDamageEffects(): DamageEffects {
  return {
    yawTorque: 0,
    fishtailTorque: 0,
    rimDrag: 0,
    rimSpark: false,
    newlyFlat: [],
    newlyShredded: false
  };
}

export function createDamageState(): DamageState {
  const tire = (): TireDamage => ({ health: 100, sagRemaining: 0, isFlat: false });
  return {
    tires: [tire(), tire(), tire(), tire()],
    heat: 0,
    shredded: false,
    sparkRemaining: RIM_SPARK_INTERVAL_SECONDS,
    effects: createDamageEffects()
  };
}

export function cloneDamageState(state: DamageState): DamageState {
  return {
    tires: state.tires.map((tire) => ({ ...tire })) as DamageState["tires"],
    heat: state.heat,
    shredded: state.shredded,
    sparkRemaining: state.sparkRemaining,
    effects: {
      ...state.effects,
      newlyFlat: [...state.effects.newlyFlat]
    }
  };
}

export function onTireHit(state: DamageState, wheelIndex: number): boolean {
  if (!Number.isInteger(wheelIndex) || wheelIndex < 0 || wheelIndex > 3) return false;
  const tire = state.tires[wheelIndex]!;
  if (tire.isFlat) return false;
  if (tire.sagRemaining > 0) {
    // A repeated hit halves the remaining sag time rather than restarting the damage cycle.
    tire.sagRemaining *= 0.5;
  } else {
    tire.health = 100;
    tire.sagRemaining = SAG_DURATION_SECONDS;
  }
  return true;
}

export function tickTire(tire: TireDamage, dt: number): boolean {
  if (tire.isFlat || tire.sagRemaining <= 0) return false;
  tire.sagRemaining = Math.max(0, tire.sagRemaining - Math.max(0, dt));
  if (tire.sagRemaining < 1e-6) tire.sagRemaining = 0;
  tire.health = 100 * Math.min(1, Math.max(0, tire.sagRemaining / SAG_DURATION_SECONDS));
  if (tire.sagRemaining === 0) {
    tire.isFlat = true;
    tire.health = 0;
    return true;
  }
  return false;
}

export function getWheelGrip(tire: TireDamage): number {
  if (tire.isFlat) return FLAT_GRIP;
  if (tire.sagRemaining > 0) return SAG_GRIP_BASE + 0.4 * (tire.health / 100);
  return 1;
}

export function visualSagOffset(tire: TireDamage): number {
  if (tire.isFlat) return -0.18;
  if (tire.sagRemaining > 0) return -0.12 * (1 - tire.health / 100);
  return 0;
}

export function frontPullTorque(wheelIndex: number, tire: TireDamage, brake: number): number {
  if (wheelIndex !== 0 && wheelIndex !== 1) return 0;
  if (!tire.isFlat && tire.sagRemaining <= 0) return 0;
  const damageFactor = tire.isFlat ? 1 : 0.7 * (1 - tire.health / 100);
  const sideSign = wheelIndex === 0 ? 1 : -1;
  return sideSign * PULL_TORQUE_MAX * damageFactor * (1 + 0.5 * Math.max(0, Math.min(1, brake)));
}

export function fishtailTorque(
  state: DamageState,
  speed: number,
  elapsedSeconds: number,
  throttle: number
): number {
  if (!state.tires[2]!.isFlat && !state.tires[3]!.isFlat) return 0;
  if (speed <= FISHTAIL_MIN_SPEED_MPS) return 0;
  const speedFactor = Math.max(0, Math.min(1, (speed - FISHTAIL_MIN_SPEED_MPS) / 10));
  const throttleFactor = Math.max(0, Math.min(1, throttle));
  return FISHTAIL_TORQUE *
    Math.sin(2 * Math.PI * FISHTAIL_FREQUENCY_HZ * elapsedSeconds) *
    speedFactor * throttleFactor;
}

export function updateDamage(
  state: DamageState,
  dt: number,
  speed: number,
  elapsedSeconds: number,
  throttle = 1,
  brake = 0
): DamageEffects {
  const effects = state.effects;
  effects.newlyFlat.length = 0;
  let yawTorque = 0;
  for (let index = 0; index < 4; index += 1) {
    const tire = state.tires[index]!;
    if (tickTire(tire, dt)) effects.newlyFlat.push(index);
    if (index < 2) yawTorque += frontPullTorque(index, tire, brake);
  }

  let anyFlat = false;
  for (let index = 0; index < 4; index += 1) {
    if (state.tires[index]!.isFlat) anyFlat = true;
  }
  if (anyFlat && speed > HEAT_MIN_SPEED_MPS) state.heat = Math.min(SHRED_HEAT_THRESHOLD, state.heat + FLAT_HEAT_RATE * dt);
  else state.heat = Math.max(0, state.heat - COOLING_RATE * dt);

  let newlyShredded = false;
  if (!state.shredded && state.heat >= SHRED_HEAT_THRESHOLD) {
    state.shredded = true;
    newlyShredded = true;
  }

  let rimSpark = false;
  let rimDrag = 0;
  if (state.shredded && speed > 5) {
    state.sparkRemaining -= dt;
    if (state.sparkRemaining <= 0) {
      rimSpark = true;
      state.sparkRemaining += RIM_SPARK_INTERVAL_SECONDS;
    }
    // Rim drag rises with road speed and caps acceleration losses to a manageable arcade response.
    rimDrag = Math.min(950, 180 + speed * 24);
  } else if (!state.shredded) {
    state.sparkRemaining = RIM_SPARK_INTERVAL_SECONDS;
  }

  effects.yawTorque = yawTorque;
  effects.fishtailTorque = fishtailTorque(state, speed, elapsedSeconds, throttle);
  effects.rimDrag = rimDrag;
  effects.rimSpark = rimSpark;
  effects.newlyShredded = newlyShredded;
  return effects;
}

export function resetDamage(state: DamageState): void {
  for (const tire of state.tires) {
    tire.health = 100;
    tire.sagRemaining = 0;
    tire.isFlat = false;
  }
  state.heat = 0;
  state.shredded = false;
  state.sparkRemaining = RIM_SPARK_INTERVAL_SECONDS;
  state.effects.yawTorque = 0;
  state.effects.fishtailTorque = 0;
  state.effects.rimDrag = 0;
  state.effects.rimSpark = false;
  state.effects.newlyFlat.length = 0;
  state.effects.newlyShredded = false;
}
