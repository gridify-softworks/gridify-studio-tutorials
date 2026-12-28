import { Component, computed, inject } from '@angular/core';
import {
  GrdAppHeader,
  GrdButton,
  type GrdControlVariant,
  type GrdDigitalIndicator,
  type GrdDigitalLine,
  GrdDigitalDisplay,
  GrdGroupBox,
  GrdLed,
} from '@gridify/studio';
import { type Flag, KARTS, type Lap, LAPS, Race, SPEED_ZONES } from './race';

/** The lamp of each flag: its color and its word. */
const FLAG_LAMPS: Record<Flag, { variant: GrdControlVariant; label: string }> = {
  grid: { variant: 'neutral', label: 'No flag yet' },
  green: { variant: 'success', label: 'Green flag' },
  yellow: { variant: 'warning', label: 'Yellow flag' },
  red: { variant: 'danger', label: 'Red flag' },
  finish: { variant: 'neutral', label: 'Chequered flag' },
};

/** The color of the fastest lap, as on the timing screens of the races. */
const PURPLE = '#a855f7';

@Component({
  selector: 'app-root',
  imports: [GrdAppHeader, GrdButton, GrdDigitalDisplay, GrdGroupBox, GrdLed],
  template: `
    <grd-app-header
      productName="Kart race"
      subtitle="displays and lamps"
      icon="grd:logo"
      preferences="theme density"
    />
    <main>
      <div class="page">
        <p>
          The timing board of a go-kart race of {{ laps }} laps. Press <b>Start</b>: the five red
          lights come on one by one, and when they turn green the race is on.
        </p>

        <div class="boxes">
          <grd-group-box heading="Start">
            <div class="stack">
              <!-- The start lights say what the countdown says: hidden from the screen readers. -->
              <div class="row" aria-hidden="true">
                @for (light of lights; track light) {
                  <grd-led size="32" [variant]="lightsVariant()" [on]="lit(light, start.time())" />
                }
              </div>

              <!-- The countdown to the start: ten seconds with tenths, red, and green at zero. -->
              <grd-digital-display
                #start
                mode="countdown"
                [duration]="10000"
                format="99.9"
                leadingZeros="blank"
                size="large"
                variant="danger"
                finishedVariant="success"
                ariaLabel="Start in"
                [(running)]="race.counting"
                (finished)="race.go()"
              />

              <div class="actions">
                <grd-button
                  label="Start"
                  variant="success"
                  [disabled]="race.flag() !== 'grid' || race.counting()"
                  (pressed)="race.counting.set(true)"
                />
                <grd-button
                  label="New race"
                  (pressed)="race.reset(); start.reset(); clock.reset()"
                />
              </div>
            </div>
          </grd-group-box>

          <grd-group-box heading="Race">
            <div class="stack">
              <div class="row">
                <!-- The time of the race: a stopwatch that runs while the race runs. -->
                <grd-digital-display
                  #clock
                  mode="stopwatch"
                  format="99:99.9"
                  size="large"
                  slant="8"
                  [running]="race.running()"
                  [indicators]="clockLabels()"
                  ariaLabel="Race time"
                />

                <!-- The time of a day where the track is, on a 12-hour clock. -->
                <div class="reading">
                  <span>Track time, New York</span>
                  <grd-digital-display
                    mode="time"
                    timeZone="America/New_York"
                    hour12
                    format="99:99"
                    blink
                    size="small"
                    ariaLabel="Track time"
                  />
                </div>
              </div>

              <!-- The flag: its color and word follow the race; a reader says the new word. -->
              <div class="row">
                <grd-led
                  shape="bar"
                  size="xlarge"
                  [variant]="flagLamp().variant"
                  [label]="flagLamp().label"
                  [on]="race.flag() !== 'grid'"
                  [animation]="race.flag() === 'yellow' ? 'blink' : 'none'"
                  announce
                />
                <grd-led
                  variant="danger"
                  animation="pulse"
                  label="Live"
                  badge
                  [on]="race.running()"
                />
              </div>

              <!-- What race control says, on a dot matrix of 24 characters. -->
              <grd-digital-display
                segments="matrix"
                displaySize="24x1"
                [value]="race.message()"
                panel
                ariaLabel="Race control"
              />

              <div class="actions">
                <grd-button
                  [label]="race.flag() === 'yellow' ? 'Green flag' : 'Yellow flag'"
                  variant="warning"
                  [disabled]="!race.running()"
                  (pressed)="race.yellow()"
                />
                <grd-button
                  [label]="race.flag() === 'red' ? 'Go on' : 'Red flag'"
                  variant="danger"
                  [disabled]="!race.running() && race.flag() !== 'red'"
                  (pressed)="race.red()"
                />
              </div>
            </div>
          </grd-group-box>

          <grd-group-box heading="Laps">
            <div class="stack">
              <div class="row">
                <!-- The last lap: purple for the fastest of all, green for a best of the kart. -->
                <div class="reading">
                  <span>Last lap</span>
                  <grd-digital-display
                    [value]="last().seconds"
                    format="99.999"
                    size="large"
                    [color]="last().kind === 'fastest' ? purple : null"
                    [variant]="last().kind === 'personal' ? 'success' : 'warning'"
                    [indicators]="last().driver"
                    ariaLabel="Last lap"
                  />
                </div>

                <!-- The fastest lap of the race, always purple. -->
                <div class="reading">
                  <span>Fastest lap</span>
                  <grd-digital-display
                    [value]="best().seconds"
                    format="99.999"
                    size="large"
                    [color]="purple"
                    [indicators]="best().driver"
                    ariaLabel="Fastest lap"
                  />
                </div>

                <!-- The speed of the leader, in the color of its zone. -->
                <div class="reading">
                  <span>Speed of the leader</span>
                  <grd-digital-display
                    [value]="race.speed()"
                    format="99.9"
                    unit="km/h"
                    [zones]="speedZones"
                    ariaLabel="Speed of the leader"
                  />
                </div>
              </div>
            </div>
          </grd-group-box>

          <grd-group-box heading="Standings">
            <div class="stack">
              <!-- A row for each kart: its place and name in its color, its gap to the leader. -->
              <grd-digital-display
                segments="14"
                displaySize="16x5"
                signed="always"
                [lines]="standings()"
                panel
                glow
                ariaLabel="Standings"
              />

              <!-- The colors of the karts; the lamp of the kart with the fastest lap beats. -->
              <div class="row">
                @for (kart of karts; track kart.id) {
                  <grd-led
                    shape="hexagon"
                    size="large"
                    [color]="kart.color"
                    [label]="kart.name"
                    [animation]="race.bestLap()?.kart === kart ? 'beat' : 'none'"
                  />
                }
              </div>
            </div>
          </grd-group-box>
        </div>
      </div>
    </main>
  `,
  styles: `
    /* The content of a box, one under another; a display wider than the box gets smaller. */
    .stack {
      display: grid;
      grid-template-columns: minmax(0, 1fr);
      gap: 16px;
      justify-items: start;
    }
    /* Lamps and displays side by side. */
    .row {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 12px 24px;
    }
    /* A reading: its name above the display. */
    .reading {
      display: grid;
      gap: 4px;
      justify-items: start;
    }
    .reading > span {
      font-size: 12px;
      opacity: 0.75;
    }
  `,
})
export class App {
  protected readonly race = inject(Race);
  protected readonly karts = KARTS;
  protected readonly laps = LAPS;
  protected readonly speedZones = SPEED_ZONES;
  protected readonly purple = PURPLE;
  protected readonly lights = [1, 2, 3, 4, 5];

  /** The start lights: red until the race is on, green while it runs, red again when it stops. */
  protected readonly lightsVariant = computed(() => (this.race.running() ? 'success' : 'danger'));

  /** The lamp of the flag. */
  protected readonly flagLamp = computed(() => FLAG_LAMPS[this.race.flag()]);

  /** The labels beside the clock of the race: the last lap, and the end. */
  protected readonly clockLabels = computed<GrdDigitalIndicator[]>(() => [
    { text: 'FINAL LAP', on: this.race.lap() === LAPS && this.race.running(), variant: 'warning' },
    { text: 'FINISH', on: this.race.flag() === 'finish' },
  ]);

  /** The last lap and the fastest lap, as the displays show them. */
  protected readonly last = computed(() => this.reading(this.race.lastLap()));
  protected readonly best = computed(() => this.reading(this.race.bestLap()));

  /** The rows of the standings: on the right the lap of the leader, and the gaps of the others. */
  protected readonly standings = computed<GrdDigitalLine[]>(() =>
    this.race.places().map((place, i) => ({
      left: { text: `${i + 1} ${place.kart.name}`, color: place.kart.color },
      right:
        i === 0
          ? `LAP ${this.race.lap()}/${LAPS}`
          : { value: place.gap === null ? null : place.gap / 1000, format: '-99.99' },
    })),
  );

  /**
   * Whether a start light is lit, by the time left on the countdown (ms): none before the last
   * five seconds, then one more every second; after the start all of them, until the finish.
   */
  protected lit(light: number, left: number): boolean {
    if (this.race.flag() !== 'grid') return this.race.flag() !== 'finish';
    return this.race.counting() && 6 - Math.ceil(left / 1000) >= light;
  }

  /** A lap on a display: its time in seconds (no lap: dashes), and the driver in its color. */
  private reading(lap: Lap | null) {
    return {
      seconds: lap ? lap.time / 1000 : null,
      kind: lap?.kind,
      driver: lap ? [{ text: lap.kart.name, color: lap.kart.color }] : [],
    };
  }
}
