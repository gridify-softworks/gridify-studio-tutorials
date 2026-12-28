import { Injectable, signal } from '@angular/core';
import type { GrdGaugeZone } from '@gridify/studio';

/** The zones of the water: cold, right, hot and too hot. The gauge and the display in its middle take the same list. */
export const WATER_ZONES: GrdGaugeZone[] = [
  { from: 0, variant: 'accent' },
  { from: 40, variant: 'success' },
  { from: 75, variant: 'warning' },
  { from: 85, variant: 'danger' },
];

/** The zone of the pressure that is too high. */
export const PRESSURE_ZONES: GrdGaugeZone[] = [{ from: 2.5, variant: 'danger' }];

/** A number rounded to a number of digits after the point. */
const round = (value: number, digits: number) => Math.round(value * 10 ** digits) / 10 ** digits;

/**
 * A pretend boiler: its sensors are read every second, as if a controller sent them. The burner keeps the water near
 * the target: it goes on two degrees below it and off two degrees above it. The pressure follows the temperature, and
 * the pump works harder when the water is hot.
 */
@Injectable({ providedIn: 'root' })
export class Boiler {
  /** The temperature the water is kept at, °C. */
  readonly target = signal(70);
  /** The sensors are read every second; false pauses them. */
  readonly running = signal(true);
  /** The temperature of the water, °C. */
  readonly water = signal(58);
  /** The pressure in the circuit, bar. */
  readonly pressure = signal(1.8);
  /** How hard the pump works, %. */
  readonly pump = signal(45);
  /** The burner heats now. */
  readonly burner = signal(true);

  constructor() {
    setInterval(() => {
      if (this.running()) this.read();
    }, 1000);
  }

  /** Heats the water by 12 °C at once, as if the burner had got stuck for a while. */
  heatUp(): void {
    this.water.update((water) => Math.min(98, water + 12));
    this.follow();
  }

  /** One reading of the sensors. */
  private read(): void {
    const water = this.water();
    if (water < this.target() - 2) this.burner.set(true);
    if (water > this.target() + 2) this.burner.set(false);
    const change = this.burner() ? 0.8 : -0.5;
    this.water.set(round(water + change + (Math.random() - 0.5) * 0.4, 1));
    this.follow();
  }

  /** The pressure and the pump after the temperature of the water. */
  private follow(): void {
    const water = this.water();
    this.pressure.set(round(1 + (water - 20) * 0.022 + (Math.random() - 0.5) * 0.04, 2));
    this.pump.set(Math.round(35 + (water - 20) * 0.6 + (Math.random() - 0.5) * 6));
  }
}
