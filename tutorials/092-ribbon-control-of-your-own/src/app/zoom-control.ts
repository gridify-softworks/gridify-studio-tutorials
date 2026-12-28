import { Component, computed, input } from '@angular/core';
import { GrdRibbonControl, GrdSlider } from '@gridify/studio';

/**
 * A control of our own for the ribbon and the toolbar: the zoom of the note, a slider of the
 * library with the percent after it. The ribbon gives it its item; it reads the value of the
 * item and writes it back.
 */
@Component({
  selector: 'app-zoom-control',
  imports: [GrdSlider],
  template: `
    <grd-slider
      showValue
      [min]="min()"
      [max]="max()"
      [step]="step()"
      [value]="current()"
      [valueText]="percent"
      [disabled]="disabled()"
      [ariaLabel]="accessibleName()"
      (valueChange)="writeValue($event)"
      (valueCommitted)="commit($event)"
    />
  `,
  styles: `
    /* The control takes the room of its cells, and may be narrower than its content. */
    :host {
      display: flex;
      align-items: center;
      flex: 1 1 auto;
      min-width: 0;
    }
    grd-slider {
      --grd-slider-width: 7em;
    }
  `,
})
export class ZoomControl extends GrdRibbonControl {
  /** Inputs of its own: an item gives them in `inputs`. */
  readonly min = input(25);
  readonly max = input(200);
  readonly step = input(5);

  /** The value of the item: a number of percent, 100 while it has none. */
  protected readonly current = computed(() => Number(this.value() ?? 100));
  /** What the slider writes after the track, and what a screen reader says. */
  protected readonly percent = (value: number) => `${value} %`;
}
