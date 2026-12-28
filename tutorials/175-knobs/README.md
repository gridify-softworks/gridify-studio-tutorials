# 175 – Knobs

This tutorial shows a thermostat set with knobs (`grd-knob`): a ring for the temperature, a switch of the fan and a correction of the sensor, over a pretend room that warms up and cools down. You will learn how to:

- set a number by turning, two-way into a signal (`[(value)]`, `min`, `max`, `step`);
- choose the look: a ring with room in the middle, or a knob to turn (`appearance="ring"`, the default `dial`);
- show a second value that the user does not set, here the temperature of the room (`marker`);
- put your own content in the middle of a ring: a digital display, a text and a lamp;
- switch between named positions instead of numbers (`options`);
- fill the arc from a value in the middle, and write the value as you like (`origin`, `valueText`, `unit`);
- save a value once a change ends, not at every step of a drag (`(valueCommitted)`).

A knob sets a value; 174 shows one on a gauge, which has the same scale. The tutorial is the application of 150 with another page.

```
npm run tutorial 175
```

In the root of the repository: one `npm i` there is enough for all the tutorials, and every tutorial has an address of its own (see [the tutorials](../README.md)).

Open http://localhost:30175 and drag the white thumb of the ring.

## Step by step

The application of 150 (or one made by `npm run tutorial:eject 150 path/to/new-folder` in the root of the repository): the same `src/styles.scss`, a new `src/app/app.ts` and a pretend room in `src/app/room.ts`.

### Step 1: the room

`src/app/room.ts` keeps what the knobs set in signals (the temperature that is set, the fan, the correction of the sensor) and plays the room: every second it gets warmer while it heats and cooler while it does not. `FAN_SPEEDS` are the positions of the fan: the `value` is what the code keeps, the `label` what the user sees.

```ts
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
```

### Step 2: a ring

A knob holds a number inside `min` and `max`, on the grid of `step` from `min`; `[(value)]` binds it to a signal both ways. `appearance="ring"` draws a ring with a thumb: a press sets the value where it is, and the thumb follows the pointer. `majorTicks` and `minorTicks` are the distances of the ticks, with a number at every major tick, and `marker` is a small triangle at a value that the user does not set: the temperature of the room.

```html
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
```

What stands between the tags stands in the middle of the ring instead of the value: a digital display of the temperature that is set, the temperature of the room and a lamp that is lit while the room heats. `ariaLabel` names the knob for a screen reader, which reads its value as `21.5`, or as the text of `valueText` with the `unit`.

### Step 3: the end of a change

The value changes all through a drag, and the signal with it. `(valueCommitted)` tells it once, when the pointer lets go, after a key or after a turn of the wheel: the moment to save it.

```ts
protected save(value: number): void {
  this.saved.set(`Saved ${value.toFixed(1)} °C at ${new Date().toLocaleTimeString()}.`);
}
```

### Step 4: named positions

`options` makes the knob a switch: the names stand around the scale, the knob goes from one position to the next, and its value is the `value` of the position (`min`, `max` and `step` do not count then). Without `appearance` a knob is a `dial`: a knob to turn, with its `label` above it and its value under it.

```html
<grd-knob label="Fan" [options]="fanSpeeds" size="150" [(value)]="room.fan" />
```

### Step 5: from the middle

`origin` is the value the arc is filled from, here 0: a correction below 0 fills to the left of the top and one above it to the right, and a dot marks the 0. `valueText` writes the value as your function says (here with its sign) and `unit` comes after it.

```html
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
```

### Step 6: run it

```
npm run tutorial 175
```

## Try it

1. **Drag the thumb of the ring** to 24 °C. The display follows at once; the line at the bottom says _Saved 24.0 °C_ only when you let go.
2. **Watch the triangle.** While the room is colder than the ring, _Heating_ is lit and the triangle (the room) moves towards the thumb. Turn the fan to _Off_: the room warms up more slowly.
3. **Click the thumb (or Tab to the ring) and use the keys.** Up and Right add 0.5 °C, Down and Left take it away, Page Up and Page Down move by 2 °C, Home and End go to 10 and 30. Each key saves at once.
4. **Turn the mouse wheel over the ring.** While the ring has the focus the wheel turns it; over a knob without the focus the page scrolls on.
5. **Drag round the Correction knob.** It turns by as much as the pointer turns round it, wherever the drag starts; the arc fills from the dot at the top, and the text under it is `+1.5 °C` or `−1.5 °C`. The room on the ring changes with it.
6. **Switch the theme to IDE Dark** in the header. The caps of the knobs keep a tint of the accent, in both themes.

## The code

`src/app/app.ts`:

```ts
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
```

`src/styles.scss`, `src/app/app.config.ts` and `src/main.ts` are the ones of 150.

## How it fits together

- **A knob is a slider.** For a screen reader it is a `slider` with its range and its value; it has the focus in the order of the page, the keys of a slider, and the wheel while it has the focus.
- **The value stays on the grid.** Whatever the code puts in, the knob shows the value on the grid of `step` inside the limits (a switch the nearest position), and the user can set only those.
- **A dial turns, a ring jumps.** A `dial` turns by the turn of the pointer round it, so it never jumps; a `ring` takes the value where it is pressed, and its thumb does not jump across the gap at the bottom of the scale.
- **The middle is yours.** Without content the ring writes the value and the label in the middle; with content it shows the content. A press on the content does not turn the knob.

## What you get without writing any of it

- **The keys**: the arrows, Page Up and Page Down, Home and End; a disabled knob is out of the order of the focus, a `readonly` one keeps its value.
- **Angular forms**: `[formControl]`, `formControlName` and `ngModel` work as with any field.
- **The scale**: the ticks, the numbers in the language of the application, the names of the positions, the dot of the origin.
- **The theme and the density**, as in 150.

## More

- **The default size** of every knob that sets none: `provideGrdControlDefaults({ knobSize: 'large' })` (48, 72 or 96 px for a dial, 120, 180 or 240 px for a ring).
- **A knob in a form**: `<grd-knob label="Volume" formControlName="volume" />`; a reset form turns it to `min`.
- **States**: `disabled` dims it, `readonly` lets it be focused but not turned.
- **The colors of the page**: `variant` (`success`, `warning`, `danger`, `neutral`), and the tokens `--grd-knob-color`, `--grd-knob-face`, `--grd-knob-thumb` and others (see the README of the knob).

## Build it from 150

The quick way: `npm run tutorial:eject 175 path/to/new-folder` in the root of the repository writes this tutorial into a new folder as an Angular project of its own (see [Make a tutorial a project of its own](../README.md#make-a-tutorial-a-project-of-its-own)). By hand:

1. Make the application of 150 (see [Build it yourself from scratch](../150-text-fields/README.md#build-it-yourself-from-scratch)), or eject 150.
2. Add `src/app/room.ts` and replace `src/app/app.ts` with the code above.
3. Run it:

   ```
   ng serve
   ```
