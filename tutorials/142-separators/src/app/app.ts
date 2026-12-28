import { Component, inject, signal } from '@angular/core';
import {
  GRD_SEPARATOR_LINES,
  GRD_SEPARATOR_TONES,
  GrdAppHeader,
  GrdButton,
  GrdControlDefaults,
  GrdInput,
  type GrdOption,
  GrdPassword,
  GrdSelect,
  GrdSeparator,
  type GrdSeparatorAlign,
  type GrdSeparatorLine,
  type GrdSeparatorTone,
  GrdStack,
} from '@gridify/studio';

/** Options of a select whose labels are the values themselves. */
const choices = <T extends string | number>(values: readonly T[]): GrdOption<T>[] =>
  values.map((value) => ({ value, label: String(value) }));

@Component({
  selector: 'app-root',
  imports: [GrdAppHeader, GrdButton, GrdInput, GrdPassword, GrdSelect, GrdSeparator, GrdStack],
  template: `
    <grd-app-header
      productName="Separators"
      subtitle="lines between the parts of a page"
      icon="grd:logo"
      preferences="theme density"
    />
    <main>
      <grd-stack class="page" gap="24px">
        <p>
          A separator is a line between the parts of a page: across the page, or up and down between
          the items of a row, with a word on it when the line needs one.
        </p>

        <grd-stack>
          <h2>A word on the line</h2>
          <grd-stack style="max-width: 22em">
            <grd-input label="E-mail" type="email" [(value)]="email" />
            <grd-password label="Password" [(value)]="password" />
            <grd-button label="Sign in" variant="primary" (pressed)="said.set('Signing in.')" />
            <grd-separator label="or" spacing="8px" />
            <grd-button
              label="Send me a link instead"
              (pressed)="said.set('A link is on its way.')"
            />
          </grd-stack>
        </grd-stack>

        <grd-stack>
          <h2>Between the items of a row</h2>
          <grd-stack direction="row" align="center" role="group" aria-label="Edit">
            <grd-button label="Copy" appearance="flat" (pressed)="said.set('Copy')" />
            <grd-separator orientation="vertical" spacing="4px" aria-hidden="true" />
            <grd-button label="Paste" appearance="flat" (pressed)="said.set('Paste')" />
            <grd-separator orientation="vertical" spacing="4px" aria-hidden="true" />
            <grd-button label="Delete" appearance="flat" (pressed)="said.set('Delete')" />
          </grd-stack>
        </grd-stack>

        <grd-stack>
          <h2>Parts of a page</h2>
          <grd-stack style="max-width: 36em">
            <p>Your name and your e-mail are shown to the people you write to.</p>
            <grd-separator label="Advanced" align="start" spacing="8px" />
            <p>The messages are kept for a year, and then they go to the archive.</p>
            <grd-separator
              label="Danger zone"
              align="start"
              spacing="8px"
              style="--grd-separator-color: var(--grd-danger-text)"
            />
            <grd-stack direction="row">
              <grd-button
                label="Delete the account"
                variant="danger"
                (pressed)="said.set('Nothing is deleted in a tutorial.')"
              />
            </grd-stack>
          </grd-stack>
        </grd-stack>

        <grd-stack>
          <h2>The look</h2>
          <grd-stack direction="row" wrap>
            <grd-select label="line" [options]="lines" [(value)]="line" style="width: 9em" />
            <grd-select label="tone" [options]="tones" [(value)]="tone" style="width: 9em" />
            <grd-select
              label="thickness"
              [options]="thicknesses"
              [(value)]="thickness"
              style="width: 9em"
            />
            <grd-select label="length" [options]="lengths" [(value)]="length" style="width: 9em" />
            <grd-select label="align" [options]="aligns" [(value)]="align" style="width: 9em" />
          </grd-stack>
          <grd-separator
            label="Preview"
            spacing="16px"
            [line]="line()"
            [tone]="tone()"
            [thickness]="thickness()"
            [length]="length() || null"
            [align]="align()"
          />
          <grd-stack direction="row" gap="8px">
            <grd-button label="Make it the default" (pressed)="makeDefault()" />
            <grd-button label="Reset the defaults" (pressed)="resetDefaults()" />
          </grd-stack>
        </grd-stack>

        <p aria-live="polite">{{ said() }}</p>
      </grd-stack>
    </main>
  `,
})
export class App {
  /** The defaults of all the controls: a separator takes from here what it does not set itself. */
  private readonly defaults = inject(GrdControlDefaults);

  protected readonly email = signal('');
  protected readonly password = signal('');
  /** What the page was told last. */
  protected readonly said = signal('');

  // The look of the preview, chosen in the selects.
  protected readonly line = signal<GrdSeparatorLine | null>('fade');
  protected readonly tone = signal<GrdSeparatorTone | null>('accent');
  protected readonly thickness = signal<number | null>(2);
  protected readonly length = signal<string | null>('');
  protected readonly align = signal<GrdSeparatorAlign | null>('center');

  protected readonly lines = choices(GRD_SEPARATOR_LINES);
  protected readonly tones = choices(GRD_SEPARATOR_TONES);
  protected readonly thicknesses = choices([1, 2, 4, 8]);
  protected readonly lengths: GrdOption<string>[] = [
    { value: '', label: 'full' },
    { value: '80%', label: '80%' },
    { value: '12em', label: '12em' },
  ];
  protected readonly aligns = choices<GrdSeparatorAlign>(['start', 'center', 'end']);

  /** The look of the preview becomes the default: every separator that does not set it follows. */
  protected makeDefault(): void {
    const line = this.line();
    const tone = this.tone();
    const thickness = this.thickness();
    if (line) this.defaults.separatorLine.set(line);
    if (tone) this.defaults.separatorTone.set(tone);
    if (thickness) this.defaults.separatorThickness.set(thickness);
    this.said.set('The look of the preview is the default now.');
  }

  protected resetDefaults(): void {
    this.defaults.separatorLine.reset();
    this.defaults.separatorTone.reset();
    this.defaults.separatorThickness.reset();
    this.said.set('The defaults of the library again.');
  }
}
