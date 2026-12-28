import { computed, Injectable, signal } from '@angular/core';
import type { GrdKnobOption } from '@gridify/studio';

/** The speeds of the fan: the positions of its knob. The value is what the code keeps, the label what the user sees. */
export const FAN_SPEEDS: GrdKnobOption[] = [
  { value: 0, label: 'Off' },
  { value: 1, label: '1' },
  { value: 2, label: '2' },
  { value: 3, label: '3' },
  { value: 4, label: 'Auto' },
];

/**
 * A pretend room with a thermostat. Every second the room gets warmer while it heats (faster with the fan) and cooler
 * while it does not; it heats while it is colder than the temperature that is set.
 */
@Injectable({ providedIn: 'root' })
export class Room {
  /** The temperature that is set, °C. */
  readonly target = signal(21.5);
  /** The speed of the fan: one of FAN_SPEEDS. */
  readonly fan = signal(4);
  /** The correction of the sensor, °C: it is added to what the sensor measures. */
  readonly correction = signal(0);

  /** What the sensor measures, °C. */
  private readonly sensor = signal(19.2);
  /** The temperature of the room as the thermostat shows it: the sensor with its correction, one digit after the point. */
  readonly measured = computed(() => Math.round((this.sensor() + this.correction()) * 10) / 10);
  /** The room heats while it is colder than the temperature that is set. */
  readonly heating = computed(() => this.measured() < this.target() - 0.2);

  constructor() {
    setInterval(() => {
      const step = this.heating() ? 0.1 + this.fan() * 0.03 : -0.05;
      this.sensor.update((value) => Math.round((value + step) * 100) / 100);
    }, 1000);
  }
}
