# 179 – Displays and lamps

This tutorial shows the timing board of a go-kart race with digital displays (`grd-digital-display`) and lamps (`grd-led`): the start lights with a countdown, the clock of the race, the laps, the standings and the flags, over a pretend race of five karts. You will learn how to:

- show a number on the places of a format, with a unit, in a color that follows the value (`value`, `format`, `unit`, `variant`, `color`, `zones`);
- count down and up: a countdown that says when it is over, a stopwatch that runs while the race runs (`mode="countdown"`, `mode="stopwatch"`, `[(running)]`, `(finished)`);
- read the time that a display shows, to light lamps with it (`time`);
- show the time of a day where the track is, on a 12-hour clock (`mode="time"`, `timeZone`, `hour12`);
- write words: rows on a display of 14 segments, a line on a dot matrix (`lines`, `displaySize`, `segments`);
- light lamps in colors, shapes, sizes and movements, and give them a word, a badge or a voice for the screen readers (`on`, `shape`, `animation`, `label`, `badge`, `announce`).

Displays and lamps take their colors from the theme, so the ones side by side look like one set; 174 and 175 put a display in the middle of a gauge and of a knob. The tutorial is the application of 150 with another page.

```
npm run tutorial 179
```

In the root of the repository: one `npm i` there is enough for all the tutorials, and every tutorial has an address of its own (see [the tutorials](../README.md)).

Open http://localhost:30179 and press **Start**.

## Step by step

The application of 150 (or one made by `npm run tutorial:eject 150 path/to/new-folder` in the root of the repository): the same `src/styles.scss`, a new `src/app/app.ts` and a pretend race in `src/app/race.ts`.

### Step 1: the race

`src/app/race.ts` plays a race of five karts on a short track. While the race runs, the karts drive; a kart that crosses the line finishes a lap, and the first one to finish 8 laps wins. A yellow flag slows them down, a red flag stops the race. Its signals are what the board shows (the whole file is under [The code](#the-code)):

```ts
import { computed, Injectable, signal } from '@angular/core';
import type { GrdDigitalZone } from '@gridify/studio';

/** A kart: its number, the name of its driver and its color on the board. */
export interface Kart {
  readonly id: number;
  readonly name: string;
  readonly color: string;
}

/** A lap that a kart finished: whose it was, how long it took (ms), and how good it was. */
export interface Lap {
  readonly kart: Kart;
  readonly time: number;
  /** `fastest`: the best of the race so far; `personal`: the best of this kart; else `slower`. */
  readonly kind: 'fastest' | 'personal' | 'slower';
}

/** A place in the race: the kart, the laps it finished, its gap to the leader at the line (ms). */
export interface Place {
  readonly kart: Kart;
  readonly laps: number;
  /** `null` until the kart crossed the line once. */
  readonly gap: number | null;
}

/** The flag: on the grid, race on (green), slow down (yellow), stopped (red), over (chequered). */
export type Flag = 'grid' | 'green' | 'yellow' | 'red' | 'finish';

/** The karts of the race. */
export const KARTS: Kart[] = [
  { id: 1, name: 'Ana', color: '#ef4444' },
  { id: 2, name: 'Ben', color: '#3b82f6' },
  { id: 3, name: 'Cleo', color: '#14b8a6' },
  { id: 4, name: 'Dan', color: '#eab308' },
  { id: 5, name: 'Eva', color: '#ec4899' },
];

/** The laps of a race. */
export const LAPS = 8;

/** The colors of the speed: green, orange from 65 km/h, red from 75 km/h. */
export const SPEED_ZONES: GrdDigitalZone[] = [
  { from: 0, variant: 'success' },
  { from: 65, variant: 'warning' },
  { from: 75, variant: 'danger' },
];

/**
 * A pretend race of go-karts on a short track. While the race runs, the karts drive; a kart that
 * crosses the line finishes a lap, and the first kart to finish all the laps wins. A yellow flag
 * slows the karts down, a red flag stops the race.
 */
@Injectable({ providedIn: 'root' })
export class Race {
  /** What the flag says. */
  readonly flag = signal<Flag>('grid');
  /** The countdown to the start runs. */
  readonly counting = signal(false);
  /** The race runs: the karts drive and the clock of the race goes. */
  readonly running = computed(() => this.flag() === 'green' || this.flag() === 'yellow');

  /** The karts in their order, the leader first. */
  readonly places = signal<Place[]>([]);
  /** The lap the leader drives now (the last one once the race is over). */
  readonly lap = computed(() => Math.min(LAPS, (this.places()[0]?.laps ?? 0) + 1));
  /** The last lap that a kart finished. */
  readonly lastLap = signal<Lap | null>(null);
  /** The fastest lap of the race. */
  readonly bestLap = signal<Lap | null>(null);
  /** The speed of the leader, km/h. */
  readonly speed = signal(0);
  /** The kart that won. */
  readonly winner = signal<Kart | null>(null);

  /** What race control says. */
  readonly message = computed(() => {
    switch (this.flag()) {
      case 'grid':
        return this.counting() ? 'Lights on: get ready' : 'Karts on the grid';
      case 'green':
        return 'Green flag: race on';
      case 'yellow':
        return 'Yellow flag: slow down';
      case 'red':
        return 'Red flag: race stopped';
      case 'finish':
        return `${this.winner()?.name} wins the race`;
    }
  });

  // go(), yellow(), red() and reset() change the flag; the karts drive while the race runs.
}
```

`SPEED_ZONES` are the colors of the speed: a zone goes from its `from` up to the `from` of the next one.

### Step 2: the start

A countdown runs for `duration` milliseconds while `running` is true. `[(running)]` binds it to `race.counting` both ways: **Start** sets it, and at zero the display sets it back, says `(finished)` once and stays at zero. `format` gives the places of the time: `99.9` is the seconds with tenths, and `leadingZeros="blank"` leaves the first place empty under 10 seconds (the time modes show their zeros). The digits are red (`variant`) until zero, and green then (`finishedVariant`).

```html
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
```

A countdown counts from the clock of the computer, not from its ticks, and its signal `time` is the time that is left, in milliseconds, as it was when the digits were drawn. The five start lights read it through the name of the display in the template (`#start`), so they come on with the digits: the first one at 5.0, one more every second, and all of them green at 0.0, when the race is on.

```html
<div class="row" aria-hidden="true">
  @for (light of lights; track light) {
  <grd-led size="32" [variant]="lightsVariant()" [on]="lit(light, start.time())" />
  }
</div>
```

```ts
protected lit(light: number, left: number): boolean {
  if (this.race.flag() !== 'grid') return this.race.flag() !== 'finish';
  return this.race.counting() && 6 - Math.ceil(left / 1000) >= light;
}
```

A lamp is lit or off (`on`): an off lamp is a pale ghost of its color, so it is still seen as a lamp that can light up. `size` is its height in pixels (or `small` to `xlarge`). The lights only repeat what the countdown says, so they are hidden from the screen readers (`aria-hidden`); the countdown has a name of its own, _Start in_.

**New race** puts the karts back on the grid and calls `reset()` of the two displays: the countdown goes back to 10.0 and the clock of the race to zero.

### Step 3: the clock of the race

A stopwatch counts up while `running` is true and keeps its time when it stops. Bound to `race.running()`, it stops at a red flag and at the finish, and goes on from where it was. `99:99.9` is the minutes, the seconds and the tenths; `slant` leans the digits like an italic display. `indicators` are small labels beside the digits, lit or dim: `FINAL LAP` lights in the last lap, `FINISH` at the end.

```html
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
```

```ts
protected readonly clockLabels = computed<GrdDigitalIndicator[]>(() => [
  { text: 'FINAL LAP', on: this.race.lap() === LAPS && this.race.running(), variant: 'warning' },
  { text: 'FINISH', on: this.race.flag() === 'finish' },
]);
```

Beside it is the time of a day where the track is: `mode="time"` in the time zone of New York (an IANA name, which the browser knows: no library). `hour12` makes it a 12-hour clock with the labels AM and PM, `99:99` is the hours and the minutes, and `blink` blinks the colon.

```html
<grd-digital-display
  mode="time"
  timeZone="America/New_York"
  hour12
  format="99:99"
  blink
  size="small"
  ariaLabel="Track time"
/>
```

### Step 4: the flags

One lamp shows the flag. `shape="bar"` is a pill, like a flag; its color (`variant`) and its word (`label`) come from `FLAG_LAMPS`, it is off on the grid, and it blinks under a yellow flag (`animation="blink"`). `announce` makes it a status: when its word changes, a screen reader says the new flag.

```ts
const FLAG_LAMPS: Record<Flag, { variant: GrdControlVariant; label: string }> = {
  grid: { variant: 'neutral', label: 'No flag yet' },
  green: { variant: 'success', label: 'Green flag' },
  yellow: { variant: 'warning', label: 'Yellow flag' },
  red: { variant: 'danger', label: 'Red flag' },
  finish: { variant: 'neutral', label: 'Chequered flag' },
};
```

```html
<grd-led
  shape="bar"
  size="xlarge"
  [variant]="flagLamp().variant"
  [label]="flagLamp().label"
  [on]="race.flag() !== 'grid'"
  [animation]="race.flag() === 'yellow' ? 'blink' : 'none'"
  announce
/>
<grd-led variant="danger" animation="pulse" label="Live" badge [on]="race.running()" />
```

`badge` puts the lamp and its word in a pill, and `pulse` sends a ring out of the lamp: the sign of something live, lit while the race runs. Under them race control says what happens, on a dot matrix: `segments="matrix"` draws any text, small letters too, and `displaySize="24x1"` gives it 24 places, so its width does not change with the text. `panel` puts the digits on a dark plate with a frame.

```html
<grd-digital-display
  segments="matrix"
  displaySize="24x1"
  [value]="race.message()"
  panel
  ariaLabel="Race control"
/>
```

### Step 5: laps in colors

A number is drawn on the places of `format`: `99.999` has two digits, a point and three decimals, so a lap of 14.2 seconds is `14.200`. A lap that did not happen yet is `null`, which the display shows as dashes. The color says how good the lap is, as on the timing screens of the races: `color` (any CSS color) wins over `variant`, so the fastest lap of the race is purple, a best lap of its kart green (`success`) and a slower one orange (`warning`). `indicators` writes the driver beside it, in the color of the kart.

```html
<grd-digital-display
  [value]="last().seconds"
  format="99.999"
  size="large"
  [color]="last().kind === 'fastest' ? purple : null"
  [variant]="last().kind === 'personal' ? 'success' : 'warning'"
  [indicators]="last().driver"
  ariaLabel="Last lap"
/>
```

```ts
private reading(lap: Lap | null) {
  return {
    seconds: lap ? lap.time / 1000 : null,
    kind: lap?.kind,
    driver: lap ? [{ text: lap.kart.name, color: lap.kart.color }] : [],
  };
}
```

The speed of the leader takes its color from its value: `zones` are the colors from a value up (`SPEED_ZONES`), and `unit` writes `km/h` after the digits, in the letters of the page.

```html
<grd-digital-display
  [value]="race.speed()"
  format="99.9"
  unit="km/h"
  [zones]="speedZones"
  ariaLabel="Speed of the leader"
/>
```

### Step 6: the standings

`lines` are the rows of a display: a row has a `left` part from the left edge and a `right` part up to the right edge, each in a color of its own. `segments="14"` draws the whole alphabet (7 segments draw the digits and only the letters that look like something), and `displaySize="16x5"` makes the display a grid of 16 places in 5 rows, like the module of a real board. `signed="always"` writes `+` before a gap, and `glow` makes the lit segments glow.

```html
<grd-digital-display
  segments="14"
  displaySize="16x5"
  signed="always"
  [lines]="standings()"
  panel
  glow
  ariaLabel="Standings"
/>
```

```ts
protected readonly standings = computed<GrdDigitalLine[]>(() =>
  this.race.places().map((place, i) => ({
    left: { text: `${i + 1} ${place.kart.name}`, color: place.kart.color },
    right:
      i === 0
        ? `LAP ${this.race.lap()}/${LAPS}`
        : { value: place.gap === null ? null : place.gap / 1000, format: '-99.99' },
  })),
);
```

The leader has the lap it drives on the right; the others have their gap to it in seconds, from the moment they crossed the line, with the place of the sign in front (`-` in the format). Under the display, a lamp for each kart: in the color of the kart (`color`, any CSS color), a hexagon (`shape`), and the lamp of the kart with the fastest lap beats like a heart (`animation="beat"`).

```html
@for (kart of karts; track kart.id) {
<grd-led
  shape="hexagon"
  size="large"
  [color]="kart.color"
  [label]="kart.name"
  [animation]="race.bestLap()?.kart === kart ? 'beat' : 'none'"
/>
}
```

### Step 7: run it

```
npm run tutorial 179
```

## Try it

1. **Press Start.** The countdown is red; at 5.0 the first start light comes on, and one more every second. At 0.0 the lights and the countdown turn green, the clock of the race starts, the flag is green and _Live_ pulses.
2. **Watch the first lap end**, after about 14 seconds. The standings get their gaps, and _Last lap_ and _Fastest lap_ show the lap in purple with the name of the driver. A later lap is green when it is the best of its kart and orange when it is slower; the lamp of the kart with the fastest lap beats.
3. **Press Yellow flag.** The flag blinks yellow, race control says _Yellow flag: slow down_, and the karts drive slower: the speed goes down and the laps get longer. Press **Green flag**.
4. **Press Red flag.** The clock of the race stops, the five lights turn red and _Live_ goes out. Press **Go on**: the clock goes on from where it stopped.
5. **Wait for the last lap.** _FINAL LAP_ lights beside the clock; at the end come _FINISH_, the chequered flag and the winner on the dot matrix. Press **New race** for another race.
6. **Switch the theme to IDE Dark** in the header, and make the window narrow: the boxes go one under another, and a display wider than its box gets smaller.
7. **Use a screen reader.** A display is read as its name and what it shows (_Race time: 01:12.4_), and the flag lamp says the new flag when it changes.

## The code

`src/app/app.ts`:

```ts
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
```

`src/app/race.ts`:

```ts
import { computed, Injectable, signal } from '@angular/core';
import type { GrdDigitalZone } from '@gridify/studio';

/** A kart: its number, the name of its driver and its color on the board. */
export interface Kart {
  readonly id: number;
  readonly name: string;
  readonly color: string;
}

/** A lap that a kart finished: whose it was, how long it took (ms), and how good it was. */
export interface Lap {
  readonly kart: Kart;
  readonly time: number;
  /** `fastest`: the best of the race so far; `personal`: the best of this kart; else `slower`. */
  readonly kind: 'fastest' | 'personal' | 'slower';
}

/** A place in the race: the kart, the laps it finished, its gap to the leader at the line (ms). */
export interface Place {
  readonly kart: Kart;
  readonly laps: number;
  /** `null` until the kart crossed the line once. */
  readonly gap: number | null;
}

/** The flag: on the grid, race on (green), slow down (yellow), stopped (red), over (chequered). */
export type Flag = 'grid' | 'green' | 'yellow' | 'red' | 'finish';

/** The karts of the race. */
export const KARTS: Kart[] = [
  { id: 1, name: 'Ana', color: '#ef4444' },
  { id: 2, name: 'Ben', color: '#3b82f6' },
  { id: 3, name: 'Cleo', color: '#14b8a6' },
  { id: 4, name: 'Dan', color: '#eab308' },
  { id: 5, name: 'Eva', color: '#ec4899' },
];

/** The laps of a race. */
export const LAPS = 8;

/** The colors of the speed: green, orange from 65 km/h, red from 75 km/h. */
export const SPEED_ZONES: GrdDigitalZone[] = [
  { from: 0, variant: 'success' },
  { from: 65, variant: 'warning' },
  { from: 75, variant: 'danger' },
];

/** A kart on the track: the laps it finished, how far it is in the lap (0 to 1), and its times. */
interface Run {
  readonly kart: Kart;
  /** The time of a good lap of this kart, ms. */
  readonly pace: number;
  laps: number;
  distance: number;
  /** When it started the lap it drives now (the time of the race, ms). */
  lapStart: number;
  /** How long the lap it drives now takes at full speed, ms. */
  lapTime: number;
  best: number | null;
  gap: number | null;
}

/**
 * A pretend race of go-karts on a short track. While the race runs, the karts drive; a kart that
 * crosses the line finishes a lap, and the first kart to finish all the laps wins. A yellow flag
 * slows the karts down, a red flag stops the race.
 */
@Injectable({ providedIn: 'root' })
export class Race {
  /** What the flag says. */
  readonly flag = signal<Flag>('grid');
  /** The countdown to the start runs. */
  readonly counting = signal(false);
  /** The race runs: the karts drive and the clock of the race goes. */
  readonly running = computed(() => this.flag() === 'green' || this.flag() === 'yellow');

  /** The karts in their order, the leader first. */
  readonly places = signal<Place[]>([]);
  /** The lap the leader drives now (the last one once the race is over). */
  readonly lap = computed(() => Math.min(LAPS, (this.places()[0]?.laps ?? 0) + 1));
  /** The last lap that a kart finished. */
  readonly lastLap = signal<Lap | null>(null);
  /** The fastest lap of the race. */
  readonly bestLap = signal<Lap | null>(null);
  /** The speed of the leader, km/h. */
  readonly speed = signal(0);
  /** The kart that won. */
  readonly winner = signal<Kart | null>(null);

  /** What race control says. */
  readonly message = computed(() => {
    switch (this.flag()) {
      case 'grid':
        return this.counting() ? 'Lights on: get ready' : 'Karts on the grid';
      case 'green':
        return 'Green flag: race on';
      case 'yellow':
        return 'Yellow flag: slow down';
      case 'red':
        return 'Red flag: race stopped';
      case 'finish':
        return `${this.winner()?.name} wins the race`;
    }
  });

  /** The time of the race, ms: it goes while the race runs. */
  private time = 0;
  /** The karts on the track. */
  private runs: Run[] = [];
  /** When the leader finished each lap (the time of the race): the gaps are counted from it. */
  private leaderAt: number[] = [];

  constructor() {
    this.reset();
    let last = Date.now();
    setInterval(() => {
      const now = Date.now();
      // In steps of a tenth of a second: a tab that was in the background catches up at once.
      for (let ms = now - last; ms > 0 && this.running(); ms -= 100) this.drive(Math.min(ms, 100));
      last = now;
    }, 100);
  }

  /** The lights went out: the race starts. */
  go(): void {
    if (this.flag() === 'grid') this.flag.set('green');
  }

  /** A yellow flag, or green again after one. */
  yellow(): void {
    if (this.flag() === 'green') this.flag.set('yellow');
    else if (this.flag() === 'yellow') this.flag.set('green');
    this.publish();
  }

  /** A red flag stops the race; after one the race goes on. */
  red(): void {
    if (this.running()) this.flag.set('red');
    else if (this.flag() === 'red') this.flag.set('green');
    this.publish();
  }

  /** The karts back on the grid, for a new race. */
  reset(): void {
    this.flag.set('grid');
    this.counting.set(false);
    this.time = 0;
    this.leaderAt = [];
    this.runs = KARTS.map((kart, i) => {
      const pace = 14200 + i * 200;
      return {
        kart,
        pace,
        laps: 0,
        distance: 0,
        lapStart: 0,
        lapTime: pace,
        best: null,
        gap: null,
      };
    });
    this.lastLap.set(null);
    this.bestLap.set(null);
    this.winner.set(null);
    this.publish();
  }

  /** The karts drive for `ms` milliseconds of the race. */
  private drive(ms: number): void {
    // Under a yellow flag every kart drives at 70 % of its speed.
    const slow = this.flag() === 'yellow' ? 0.7 : 1;
    this.time += ms;
    for (const run of this.runs) {
      run.distance += (ms * slow) / run.lapTime;
      if (run.distance < 1) continue;
      // The moment it crossed the line, inside these milliseconds.
      const crossed = this.time - ((run.distance - 1) * run.lapTime) / slow;
      this.finishLap(run, crossed - run.lapStart);
      run.laps++;
      run.distance -= 1;
      run.lapStart = crossed;
      // The next lap: the pace of the kart and a little luck, from 0.3 s faster to 0.7 s slower.
      run.lapTime = run.pace - 300 + Math.random() * 1000;
      // The first kart at the end of a lap leads; the others are behind it by the time between.
      this.leaderAt[run.laps] ??= crossed;
      run.gap = crossed - this.leaderAt[run.laps];
      if (run.laps === LAPS) {
        this.winner.set(run.kart);
        this.flag.set('finish');
        break;
      }
    }
    this.publish();
  }

  /** A kart finished a lap: is it the fastest of the race, the best of the kart, or neither? */
  private finishLap(run: Run, time: number): void {
    const best = this.bestLap();
    let kind: Lap['kind'] = 'slower';
    if (!best || time < best.time) kind = 'fastest';
    else if (run.best === null || time < run.best) kind = 'personal';
    if (run.best === null || time < run.best) run.best = time;
    const lap: Lap = { kart: run.kart, time, kind };
    if (kind === 'fastest') this.bestLap.set(lap);
    this.lastLap.set(lap);
  }

  /** The signals after a step: the order of the karts and the speed of the leader. */
  private publish(): void {
    // As on a timing board: more laps first; with as many laps, the first one over the line.
    const order = [...this.runs].sort((a, b) => b.laps - a.laps || a.lapStart - b.lapStart);
    this.places.set(order.map((run) => ({ kart: run.kart, laps: run.laps, gap: run.gap })));
    // Three straights and three corners in a lap: 42 km/h in a corner, up to 78 km/h on a straight.
    const slow = this.flag() === 'yellow' ? 0.7 : 1;
    const curve = Math.sin(order[0].distance * Math.PI * 3) ** 2;
    this.speed.set(this.running() ? Math.round((42 + 36 * curve) * slow * 10) / 10 : 0);
  }
}
```

`src/styles.scss`, `src/app/app.config.ts` and `src/main.ts` are the ones of 150.

## How it fits together

- **A display is a picture with a name.** A screen reader reads it as an image whose name is its `ariaLabel` and what it shows; a clock, a stopwatch and a countdown are a timer, which a reader does not say at every tick. `announce` makes a display or a lamp a status that is said when it changes: use it for the one that matters.
- **The time comes from the clock.** A stopwatch and a countdown count from the time of the computer, not from their ticks, so a tab that was in the background catches up at once (the pretend race does the same).
- **One alphabet for the places.** `format` is written like the mask of `grd-mask-input`: `9` a digit, `.` after it the decimal point, `:` a colon, `-` the place of the sign. A number that does not fit is shown as dashes, and so is no number.
- **Three ways to color.** `variant` takes a color of the theme (`success`, `warning`, `danger`, `accent`, `neutral`), `color` takes any CSS color and wins over it, and `zones` choose the color by the value. A lamp has the same variants, so a display and the lamps beside it match.
- **A lamp says what it means.** A color alone is no answer for the people who cannot see it: a lamp has a word beside it (`label`) or a name for the screen readers (`ariaLabel`).

## What you get without writing any of it

- **Sharp in every size**: the digits are drawn with the segments of a real display, as SVG, with no font and no library.
- **Less motion**: the blinking and the movements of the lamps stop for a user who asks for less motion.
- **The colors of the system** (forced colors): the segments and the lamps keep their colors, which are the whole point of them.
- **Right to left**: the digits read from left to right as on a device, and the unit stays after them.
- **The theme and the density**, as in 150.

## More

- **Defaults for the whole application**: `provideGrdControlDefaults({ digitalSegments: '14', digitalGlow: true, ledShape: 'rounded', ledGlow: false })`; every display and lamp that sets none follows them.
- **A stopwatch with its own buttons**: `showControls` adds start, pause, lap and reset under it; `(lap)` gives every lap with its time and the time since the lap before.
- **A countdown to a moment**: `[until]="startAt"` runs by itself, without `running`.
- **Alarms**: a time display with `alarms` says `(alarm)` at their times and lights `ALARM` (`silence()` puts it out).
- **The look**: `ghost` (how much light a segment that is off keeps), `thickness`, `gap` and `finishedBlink`, and the tokens `--grd-digital-bg`, `--grd-digital-blink-duration`, `--grd-led-duration` and `--grd-led-gap`.

## Build it from 150

The quick way: `npm run tutorial:eject 179 path/to/new-folder` in the root of the repository writes this tutorial into a new folder as an Angular project of its own (see [Make a tutorial a project of its own](../README.md#make-a-tutorial-a-project-of-its-own)). By hand:

1. Make the application of 150 (see [Build it yourself from scratch](../150-text-fields/README.md#build-it-yourself-from-scratch)), or eject 150.
2. Add `src/app/race.ts` and replace `src/app/app.ts` with the code above.
3. Run it:

   ```
   ng serve
   ```
