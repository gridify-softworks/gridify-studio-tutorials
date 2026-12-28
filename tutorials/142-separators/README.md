# 142 – Separators

This tutorial shows how to draw a line between the parts of a page. You will learn how to:

- put a line across the page with a word on it (`grd-separator`, `label`, `spacing`);
- stand lines up and down between the items of a row (`orientation="vertical"`);
- head the parts of a page with a line that has a word at its start (`align="start"`), and give one line a colour of its own (`--grd-separator-color`);
- choose how a line looks (`line`, `tone`, `thickness`, `length`, `align`);
- make a look the default of every separator (`GrdControlDefaults`).

The tutorial is from the series about the layout of a page (141–149); it is the application of 141 with another page.

```
npm run tutorial 142
```

In the root of the repository: one `npm i` there is enough for all the tutorials, and every tutorial has an address of its own (see [the tutorials](../README.md)).

Open http://localhost:30142 and press **Make it the default** at the bottom: every separator of the page that does not set its look takes the look of the preview.

## Step by step

The application of 141 (or one made by `npm run tutorial:eject 141 path/to/new-folder` in the root of the repository): the same `src/styles.scss`, a new `src/app/app.ts`.

### Step 1: a word on the line

`grd-separator` is a line across its place. `label` is a short word on the line, and `spacing` is the space above and below it:

```html
<grd-stack style="max-width: 22em">
  <grd-input label="E-mail" type="email" [(value)]="email" />
  <grd-password label="Password" [(value)]="password" />
  <grd-button label="Sign in" variant="primary" (pressed)="said.set('Signing in.')" />
  <grd-separator label="or" spacing="8px" />
  <grd-button label="Send me a link instead" (pressed)="said.set('A link is on its way.')" />
</grd-stack>
```

A horizontal separator is as wide as its place, here the column of 22em. Its role is `separator`, and the label is its name for a screen reader.

### Step 2: between the items of a row

`orientation="vertical"` stands the line up and down. A vertical separator is as high as the row it stands in, also in a row that centres its items, and `spacing` is then the space before and after it:

```html
<grd-stack direction="row" align="center" role="group" aria-label="Edit">
  <grd-button label="Copy" appearance="flat" (pressed)="said.set('Copy')" />
  <grd-separator orientation="vertical" spacing="4px" aria-hidden="true" />
  <grd-button label="Paste" appearance="flat" (pressed)="said.set('Paste')" />
  <grd-separator orientation="vertical" spacing="4px" aria-hidden="true" />
  <grd-button label="Delete" appearance="flat" (pressed)="said.set('Delete')" />
</grd-stack>
```

These lines only decorate: the row is a group with a name, and its buttons have theirs. A line that should not be heard at all is `aria-hidden="true"` on the tag.

### Step 3: parts of a page

With `align="start"` the word stands at the start of the line, and the line goes on after it, so a separator heads the part under it:

```html
<grd-separator label="Advanced" align="start" spacing="8px" />
```

The colour of a line comes from the theme. `--grd-separator-color` replaces it, on the separator or on any element above it; here the line of the last part takes the colour of the theme for a danger:

```html
<grd-separator
  label="Danger zone"
  align="start"
  spacing="8px"
  style="--grd-separator-color: var(--grd-danger-text)"
/>
```

### Step 4: the look

The selects of the page choose the look of the preview:

```html
<grd-separator
  label="Preview"
  spacing="16px"
  [line]="line()"
  [tone]="tone()"
  [thickness]="thickness()"
  [length]="length() || null"
  [align]="align()"
/>
```

- `line`: `solid`, `dashed`, `dotted` or `fade`, which is strongest in the middle and fades out to its ends (away from the word, when there is one);
- `tone`: `subtle` (a hairline that is only felt), `normal` (the colour of the borders of the theme) or `accent`;
- `thickness`: from 0.5 to 16 pixels;
- `length`: a CSS length or a number of pixels, for a line that is shorter than its place; without it the line fills the place;
- `align`: where a shorter line stands in its place, or where the word stands on a whole line.

The lists of the lines and the tones are a part of the library (`GRD_SEPARATOR_LINES`, `GRD_SEPARATOR_TONES`). A value that is not one of them counts as "not set", so a separator never loses its line by a mistake.

### Step 5: the look of every separator

A separator takes what it does not set itself from `GrdControlDefaults`. **Make it the default** writes the look of the preview there, and every separator of the page that does not set its look follows at once:

```ts
protected makeDefault(): void {
  const line = this.line();
  const tone = this.tone();
  const thickness = this.thickness();
  if (line) this.defaults.separatorLine.set(line);
  if (tone) this.defaults.separatorTone.set(tone);
  if (thickness) this.defaults.separatorThickness.set(thickness);
```

`reset()` gives back the starting values. An application that wants another look from the start writes it once in `app.config.ts`: `provideGrdControlDefaults({ separatorLine: 'fade', separatorSpacing: '1em' })`.

## Try it

1. **Choose `dashed`, `dotted` and `fade` in line, and the three tones.** The preview changes.
2. **Choose `80%` and `12em` in length, then `start` and `end` in align.** The shorter line moves; on the whole line, the word moves.
3. **Press Make it the default.** The line of _or_, the lines between Copy, Paste and Delete and the lines of the parts take the look of the preview. Danger zone keeps its colour. **Reset the defaults** gives the lines their look back.
4. **Switch the theme in the header** to a dark one: the lines take the colours of the theme.

## The code

`src/app/app.ts`:

```ts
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
```

`src/styles.scss` is the one of 141.

## How it fits together

- **A line, not a border.** A separator has no size of its own except what its line needs: a horizontal one is as wide as its place, a vertical one as high as its row. The page writes no `<hr>` and no `border-top` to style again and again.
- **The colour.** `tone` chooses one of the colours of the theme; `--grd-separator-color` replaces it, and then the tone is not used.
- **A word on the line.** A short, muted text that does not wrap and is cut with an ellipsis when there is no room. It is the name of the separator (`aria-label`), and the words inside are hidden from a screen reader. A vertical separator has no word.
- **Where a setting comes from.** The input of the separator, if it has one; otherwise the default of `GrdControlDefaults` (`separatorLine`, `separatorTone`, `separatorThickness`, `separatorSpacing`). A length or a spacing that is a text is taken as CSS as it is written.

## What you get without writing any of it

- **Accessibility**: the role `separator` with `aria-orientation`, the word as the name, no focus.
- **Right to left**: `start` and `end` follow the direction of the text.
- **Forced colours**: in the colours of the system, the line is drawn in the colour of the text, and `fade` is a plain line.
- **The theme**: every line follows the theme and its dark variant.

## Build it from 141

The quick way: `npm run tutorial:eject 142 path/to/new-folder` in the root of the repository writes this tutorial into a new folder as an Angular project of its own (see [Make a tutorial a project of its own](../README.md#make-a-tutorial-a-project-of-its-own)). By hand:

1. Make the application of 141 (see [Build it yourself from scratch](../141-columns-and-rows/README.md#build-it-yourself-from-scratch)), or eject 141.
2. Replace `src/app/app.ts` with the code above.
3. Run it:

   ```
   ng serve
   ```
