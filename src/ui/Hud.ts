import type { Vehicle } from "../vehicle/Vehicle";
import type { RaceManager } from "../race/Race";

const TIRE_IDS = ["tire-fl", "tire-fr", "tire-rl", "tire-rr"] as const;
const TIRE_LABELS = ["FL", "FR", "RL", "RR"] as const;
const RACE_POSITIONS = ["1st", "2nd", "3rd"] as const;

function setText(documentRef: Document, id: string, value: string): void {
  const element = documentRef.getElementById(id);
  if (element && element.textContent !== value) element.textContent = value;
}

function formatTime(seconds: number): string {
  const minutes = Math.floor(seconds / 60);
  const remaining = seconds % 60;
  return \`\${String(minutes).padStart(2, "0")}:\${remaining.toFixed(1).padStart(4, "0")}\`;
}

export class Hud {
  private readonly document: Document;

  constructor(documentRef: Document) {
    this.document = documentRef;
  }

  update(vehicle: Vehicle, race: RaceManager): void {
    const speed = Math.round(vehicle.getSpeed() * 3.6).toString();
    const progress = race.getProgress(vehicle);
    const lap = Math.min(3, progress.lap + 1);
    setText(this.document, "speed", speed);
    setText(this.document, "lap", \`Lap \${lap}/3\`);
    setText(this.document, "lap-time", formatTime(progress.lapElapsed));
    setText(this.document, "race-timer", formatTime(race.elapsedSeconds));
    setText(this.document, "race-position", RACE_POSITIONS[Math.min(2, race.getPosition(vehicle) - 1)] ?? "3rd");

    for (let index = 0; index < TIRE_IDS.length; index += 1) {
      const tire = vehicle.damage.tires[index]!;
      const element = this.document.getElementById(TIRE_IDS[index]!);
      if (!element) continue;
      element.classList.toggle("sag", !tire.isFlat && tire.sagRemaining > 0);
      element.classList.toggle("flat", tire.isFlat);
      const label = tire.isFlat ? \`\${TIRE_LABELS[index]} F\` : tire.sagRemaining > 0 ? \`\${tireLabels[index]} S\` : tireLabels[index]!;
      if (element.textContent !== label) element.textContent = label;
    }

    const frontLeft = vehicle.damage.tires[0]!;
    const frontRight = vehicle.damage.tires[1]!;
    const rearFlat = vehicle.damage.tires[2]!.isFlat || vehicle.damage.tires[3]!.isFlat;
    let warning = "PASSENGER IDLE";
    if (vehicle.damage.shredded) warning = "RIM DRAG, SLOW";
    else if (rearFlat && vehicle.getSpeed() > 11.1) warning = "FISHTAIL";
    else if (frontLeft.isFlat || (frontLeft.sagRemaining > 0 && frontLeft.health <= 70)) warning = "PULL LEFT";
    else if (frontRight.isFlat || (frontRight.sagRemaining > 0 && frontRight.health <= 70)) warning = "PULL RIGHT";
    setText(this.document, "vehicle-warning", warning);
  }
}
