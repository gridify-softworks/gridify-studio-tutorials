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
