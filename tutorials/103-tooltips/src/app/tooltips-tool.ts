import { Component, inject } from '@angular/core';
import {
  GrdButton,
  GrdControlDefaults,
  type GrdOption,
  GrdSelect,
  GrdSwitch,
  GrdToggleGroup,
  type GrdTooltipPosition,
  type GrdTooltipTitles,
} from '@gridify/studio';

/** A tool: the defaults of every tooltip of the application. The next tooltip follows them. */
@Component({
  selector: 'app-tooltips-tool',
  imports: [GrdButton, GrdSelect, GrdSwitch, GrdToggleGroup],
  template: `
    <grd-select
      label="Place"
      [options]="places"
      [value]="defaults.tooltipPosition()"
      (valueChange)="defaults.tooltipPosition.set($event ?? 'top')"
    />
    <grd-select
      label="Wait before it comes"
      [options]="delays"
      [value]="defaults.tooltipDelay()"
      (valueChange)="defaults.tooltipDelay.set($event ?? 500)"
    />
    <grd-switch
      label="An arrow to the element"
      [checked]="defaults.tooltipArrow()"
      (checkedChange)="defaults.tooltipArrow.set($event)"
    />
    <grd-toggle-group
      label="Titles shown as these tooltips"
      [options]="titles"
      [value]="defaults.tooltipTitles()"
      (valueChange)="defaults.tooltipTitles.set($event ?? 'library')"
    />
    <grd-switch
      label="Tooltips"
      [checked]="defaults.tooltipEnabled()"
      (checkedChange)="defaults.tooltipEnabled.set($event)"
    />
    <grd-button label="Back to the start" (pressed)="reset()" />
  `,
  styles: `
    :host {
      display: flex;
      flex-direction: column;
      gap: 12px;
      padding: 8px 12px;
    }
  `,
})
export class TooltipsTool {
  /** The defaults of all the controls; the tooltips read six of them. */
  protected readonly defaults = inject(GrdControlDefaults);

  protected readonly places: GrdOption<GrdTooltipPosition>[] = [
    { value: 'top', label: 'Over the element' },
    { value: 'bottom', label: 'Under the element' },
    { value: 'start', label: 'At its start' },
    { value: 'end', label: 'At its end' },
    { value: 'auto', label: 'Under the pointer' },
  ];
  protected readonly delays: GrdOption<number>[] = [
    { value: 0, label: 'Not at all' },
    { value: 250, label: 'A quarter of a second' },
    { value: 500, label: 'Half a second' },
    { value: 1000, label: 'A second' },
  ];
  protected readonly titles: { value: GrdTooltipTitles; label: string }[] = [
    { value: 'library', label: 'Of the library' },
    { value: 'all', label: 'All' },
    { value: 'off', label: 'None' },
  ];

  /** Every setting goes back to its start: the value of provideGrdControlDefaults, else the library's. */
  protected reset(): void {
    for (const value of [
      this.defaults.tooltipPosition,
      this.defaults.tooltipDelay,
      this.defaults.tooltipArrow,
      this.defaults.tooltipTitles,
      this.defaults.tooltipEnabled,
    ]) {
      value.reset();
    }
  }
}
