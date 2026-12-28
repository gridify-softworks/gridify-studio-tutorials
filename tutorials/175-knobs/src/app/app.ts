import { DecimalPipe } from '@angular/common';
import { Component, inject, signal } from '@angular/core';
import { GrdAppHeader, GrdDigitalDisplay, GrdKnob, GrdLed } from '@gridify/studio';
import { FAN_SPEEDS, Room } from './room';

@Component({
  selector: 'app-root',
  imports: [DecimalPipe, GrdAppHeader, GrdDigitalDisplay, GrdKnob, GrdLed],
  template: `
    <grd-app-header
      productName="Thermostat"
      subtitle="knobs"
      icon="grd:logo"
      preferences="theme density"
    />
    <main>
      <div class="page">
        <p>
          Turn the ring to set the temperature: drag its thumb, or click it and use the arrow keys
          or the mouse wheel. The triangle inside the ring is the temperature of the room.
        </p>

        <div class="panel">
          <!-- The temperature that is set: a ring with steps of 0.5 °C, a scale, and the room as a marker. -->
          <grd-knob
            appearance="ring"
            size="280"
            min="10"
            max="30"
            step="0.5"
            majorTicks="5"
            minorTicks="1"
            [marker]="room.measured()"
            ariaLabel="Temperature"
            [(value)]="room.target"
            (valueCommitted)="save($event)"
          >
            <!-- What stands in the middle of the ring instead of the value. -->
            <grd-digital-display
              [value]="room.target()"
              format="99.9"
              unit="°C"
              variant="accent"
              ariaLabel="Temperature that is set"
            />
            <span class="now">Now {{ room.measured() | number: '1.1-1' }} °C</span>
            <grd-led variant="warning" size="small" [on]="room.heating()" label="Heating" />
          </grd-knob>

          <div class="dials">
            <!-- The fan: named positions instead of numbers. -->
            <grd-knob label="Fan" [options]="fanSpeeds" size="150" [(value)]="room.fan" />

            <!-- The correction of the sensor: a dial filled from 0 to either side. -->
            <grd-knob
              label="Correction"
              min="-3"
              max="3"
              step="0.5"
              origin="0"
              unit="°C"
              [valueText]="signed"
              [(value)]="room.correction"
            />
          </div>
        </div>

        <p class="saved">{{ saved() }}</p>
      </div>
    </main>
  `,
  styles: `
    /* The ring, and the two dials beside it; one under another on a narrow screen. */
    .panel {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 24px 48px;
    }
    .dials {
      display: flex;
      align-items: flex-end;
      gap: 32px;
    }
    .now {
      font-size: 12px;
      opacity: 0.75;
    }
    .saved {
      font-family: var(--grd-font-mono);
    }
  `,
})
export class App {
  protected readonly room = inject(Room);
  protected readonly fanSpeeds = FAN_SPEEDS;

  /** What the last save sent: the ring tells its value once, at the end of a change. */
  protected readonly saved = signal('Nothing saved yet.');

  /** The text of a correction: a plus before a number above 0, a real minus before one below it. */
  protected readonly signed = (value: number) =>
    (value > 0 ? '+' : value < 0 ? '−' : '') + Math.abs(value);

  /** Saves the temperature that is set, as if to a server: once a change ends, not at every step of a drag. */
  protected save(value: number): void {
    this.saved.set(`Saved ${value.toFixed(1)} °C at ${new Date().toLocaleTimeString()}.`);
  }
}
