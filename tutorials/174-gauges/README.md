# 174 – Gauges

This tutorial shows the sensors of a boiler on gauges (`grd-gauge`): the temperature of the water, the pressure and the work of the pump, read every second. You will learn how to:

- show a value on a round scale, with its unit and its name (`value`, `max`, `unit`, `label`);
- draw ticks and numbers on the scale (`majorTicks`, `minorTicks`, `tickLabels`);
- color the parts of the scale, so that the bar takes the color of the zone the value is in (`zones`);
- mark a second value on the scale, here the target temperature (`marker`);
- point a needle at the value, or show it on a half circle (`pointer="needle"`, `shape="half"`, `decimals`);
- put your own content in the middle instead of the value: a digital display (`grd-digital-display`).

A gauge only shows a value; 175 sets one with a knob, which has the same scale. The tutorial is the application of 150 with another page.

```
npm run tutorial 174
```

In the root of the repository: one `npm i` there is enough for all the tutorials, and every tutorial has an address of its own (see [the tutorials](../README.md)).

Open http://localhost:30174 and watch the needle, then press **Heat up** twice.

## Step by step

The application of 150 (or one made by `npm run tutorial:eject 150 path/to/new-folder` in the root of the repository): the same `src/styles.scss`, a new `src/app/app.ts` and a pretend boiler in `src/app/boiler.ts`.

### Step 1: the sensors

`src/app/boiler.ts` plays the controller of a boiler: a signal for each sensor, read every second. The burner keeps the water near the target, the pressure follows the temperature. `WATER_ZONES` and `PRESSURE_ZONES` are the zones of the scales: each zone goes from its `from` up to the `from` of the next one, the last one to the end of the scale.

```ts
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
```

### Step 2: a gauge

A gauge shows a number between `min` (0 when it is not set) and `max` (100), and the middle writes it with its `unit`; `label` is its name, under the value, and what a screen reader calls it. A value outside the scale is drawn at its end and written as it is. Without a value (`null`) the scale is empty and the middle shows a dash.

```html
<grd-gauge [value]="boiler.pump()" shape="half" size="200" unit="%" label="Pump" />
```

`shape="half"` makes it a half circle; the default `arc` is a scale of 270 degrees. `size` is the width: `small`, `medium` (the default, 160 px), `large`, or a number of pixels.

### Step 3: a scale with zones

`majorTicks` and `minorTicks` are the distances of the ticks from `min`, and `tickLabels` the distance of the numbers (without it, a number at every major tick). The zones color the parts of the scale, and the bar takes the color of the zone the value is in. `marker` puts a small triangle at a second value: the target, 70 °C.

```html
<grd-gauge
  [value]="boiler.water()"
  max="100"
  size="260"
  majorTicks="10"
  minorTicks="5"
  tickLabels="20"
  [zones]="waterZones"
  [marker]="boiler.target()"
  label="Water"
>
  <grd-digital-display
    [value]="boiler.water()"
    format="99.9"
    unit="°C"
    [zones]="waterZones"
    ariaLabel="Water"
  />
</grd-gauge>
```

What stands between the tags stands in the middle instead of the value, with the label under it: here a digital display with the same zones, so it changes its color with the gauge. A zone of a gauge has the shape of a zone of the display, so one list serves both.

### Step 4: a needle

`pointer="needle"` points a needle at the value instead of filling the scale; the ticks hang inwards from a thin line, the numbers stand inside them and the value is written under the hub. `decimals` is the number of digits after the point (without it, as many as the range needs: two for a scale from 0 to 3).

```html
<grd-gauge
  [value]="boiler.pressure()"
  max="3"
  pointer="needle"
  size="200"
  majorTicks="0.5"
  minorTicks="0.1"
  tickLabels="1"
  [zones]="pressureZones"
  decimals="1"
  unit="bar"
  label="Pressure"
/>
```

### Step 5: run it

```
npm run tutorial 174
```

## Try it

1. **Watch the gauges.** Every second the water, the needle and the pump move a little; the bar and the needle glide to a new value instead of jumping.
2. **Press Heat up, then once more.** Each press makes the water 12 °C hotter. From about 70 °C the first press takes it past 75 °C: the bar and the display turn orange. The second takes it past 85 °C: they turn red, and the needle of the pressure goes into the red zone above 2.5 bar.
3. **Wait.** The burner light goes out above 72 °C, and the water cools down to the target: the colors come back by themselves.
4. **Press Pause.** The sensors stop, and so do the gauges; **Resume** goes on.
5. **Switch the theme to IDE Dark** in the header. The track, the ticks and the hub take the colors of the theme; the zones keep theirs.

## The code

`src/app/app.ts`:

```ts
import { Component, inject } from '@angular/core';
import { GrdAppHeader, GrdButton, GrdDigitalDisplay, GrdGauge, GrdLed } from '@gridify/studio';
import { Boiler, PRESSURE_ZONES, WATER_ZONES } from './boiler';

@Component({
  selector: 'app-root',
  imports: [GrdAppHeader, GrdButton, GrdDigitalDisplay, GrdGauge, GrdLed],
  template: `
    <grd-app-header
      productName="Boiler room"
      subtitle="gauges"
      icon="grd:logo"
      preferences="theme density"
    />
    <main>
      <div class="page">
        <p>
          The sensors of a boiler, read every second. The burner keeps the water near 70 °C;
          <b>Heat up</b> warms it at once, and the gauges show it in the colors of their zones.
        </p>

        <div class="gauges">
          <!-- The water: a scale with ticks and numbers, zones, the target as a marker, and a display in the middle. -->
          <grd-gauge
            [value]="boiler.water()"
            max="100"
            size="260"
            majorTicks="10"
            minorTicks="5"
            tickLabels="20"
            [zones]="waterZones"
            [marker]="boiler.target()"
            label="Water"
          >
            <grd-digital-display
              [value]="boiler.water()"
              format="99.9"
              unit="°C"
              [zones]="waterZones"
              ariaLabel="Water"
            />
          </grd-gauge>

          <!-- The pressure: a needle, a red zone from 2.5 bar, one digit after the point. -->
          <grd-gauge
            [value]="boiler.pressure()"
            max="3"
            pointer="needle"
            size="200"
            majorTicks="0.5"
            minorTicks="0.1"
            tickLabels="1"
            [zones]="pressureZones"
            decimals="1"
            unit="bar"
            label="Pressure"
          />

          <!-- The pump: a half circle, a share in percent. -->
          <grd-gauge [value]="boiler.pump()" shape="half" size="200" unit="%" label="Pump" />
        </div>

        <div class="actions">
          <grd-button label="Heat up" variant="danger" (pressed)="boiler.heatUp()" />
          <grd-button
            [label]="boiler.running() ? 'Pause' : 'Resume'"
            (pressed)="boiler.running.set(!boiler.running())"
          />
          <grd-led variant="danger" [on]="boiler.burner()" label="Burner" />
        </div>
      </div>
    </main>
  `,
  styles: `
    /* The gauges side by side, on their bottom edge, one under another on a narrow screen. */
    .gauges {
      display: flex;
      flex-wrap: wrap;
      align-items: flex-end;
      gap: 24px 40px;
    }
  `,
})
export class App {
  protected readonly boiler = inject(Boiler);
  protected readonly waterZones = WATER_ZONES;
  protected readonly pressureZones = PRESSURE_ZONES;
}
```

`src/styles.scss`, `src/app/app.config.ts` and `src/main.ts` are the ones of 150.

## How it fits together

- **A gauge only shows.** It is a `meter` for a screen reader, with the range, the value held inside it and the text of the value with its unit (`aria-valuetext`); it takes no focus. A value that the user sets is a knob, `grd-knob` (175).
- **The color comes from the zone.** The bar and the needle take the color of the zone the value is in (the number keeps the color of the text, a display in the middle colors itself by its own zones); below the first zone (or without zones) the color of `variant` (`accent`, `success`, `warning`, `danger` or `neutral`).
- **The layout is in pixels.** The texts and the lines keep their size, so a larger gauge has room for more ticks and numbers; give a gauge with numbers around its scale a larger `size`.
- **The middle is yours.** Without content the middle writes the value; with content it shows the content, and the label stays under it.

## What you get without writing any of it

- **The scale**: the ticks, the numbers in the language of the application (`1,234.5`; `locale` for another one), the zones, the marker.
- **The motion**: a new value glides in; a user who asks for less motion (`prefers-reduced-motion`) gets one that jumps.
- **Accessibility**: the `meter` with its values and its name (the `label`, or `ariaLabel`), the colors of the system in the forced colors of Windows.
- **The theme and the density**, as in 150.

## More

- **The default size** of every gauge that sets none: `provideGrdControlDefaults({ gaugeSize: 'large' })`.
- **A value from the middle**: `min="-50" max="50" origin="0"` fills the bar from 0 to either side (a balance, a deviation).
- **A text of your own**: `[valueText]="perMille"` writes the value as your function says.
- **The colors of the page**: the tokens `--grd-gauge-color`, `--grd-gauge-track`, `--grd-gauge-tick`, `--grd-gauge-label` and others (see the README of the gauge).

## Build it from 150

The quick way: `npm run tutorial:eject 174 path/to/new-folder` in the root of the repository writes this tutorial into a new folder as an Angular project of its own (see [Make a tutorial a project of its own](../README.md#make-a-tutorial-a-project-of-its-own)). By hand:

1. Make the application of 150 (see [Build it yourself from scratch](../150-text-fields/README.md#build-it-yourself-from-scratch)), or eject 150.
2. Add `src/app/boiler.ts` and replace `src/app/app.ts` with the code above.
3. Run it:

   ```
   ng serve
   ```
