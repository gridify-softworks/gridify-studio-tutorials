# 141 – Columns and rows

This tutorial shows how to arrange the parts of a page in columns and rows without writing flex CSS of your own. You will learn how to:

- put elements one under another or side by side, with an even gap between them (`grd-stack`, `direction`, `gap`);
- put a row into a column, and let a row go on in a new line when there is no room (`wrap`);
- place the children across the direction and along it (`align`, `justify`), and stand a button level with a field that has a label above it (`align="last-baseline"`);
- put a small row into a line of text (`inline`);
- set the gap of every stack in one place (`GrdControlDefaults`, `stackGap`).

A series about the layout of a page starts here (141–149), one element at a time: the stack, the separator, the group box, the card, the expander and the accordion, the property sheet and the splitter, and at the end a whole page made of them. There is no docking engine: a header and a page. The application starts from an empty `ng new`.

```
npm run tutorial 141
```

In the root of the repository: one `npm i` there is enough for all the tutorials, and every tutorial has an address of its own (see [the tutorials](../README.md)).

Open http://localhost:30141 and choose another gap at the top of the page: every stack that sets no gap of its own follows at once.

## Step by step

An empty `ng new` with the library (see [Build it yourself from scratch](#build-it-yourself-from-scratch)).

### Step 1: a header and a page

`src/styles.scss` loads the styles of the library and lays out the frame: the header at the top, and under it a page that scrolls. How the parts of the page stand is not in this file. The page is only as wide as the window, up to 64em, and stands in the middle:

```scss
.page {
  max-width: 64em;
  margin: 0 auto;
}
```

The other tutorials of the series take this file as it is. The header of `App` names the application and has the selects of the theme and the density:

```html
<grd-app-header
  productName="Columns and rows"
  subtitle="the stack"
  icon="grd:logo"
  preferences="theme density"
/>
```

### Step 2: a column

`grd-stack` puts its children one under another (`direction="column"`, the default) with an even gap between them. The page itself is a stack, with a gap of its own between its parts:

```html
<grd-stack class="page" gap="24px">
  <p>…</p>
  …
</grd-stack>
```

`gap` is a CSS length (`24px`, `1em`, `var(--space)`) or a number of pixels. A stack without it takes the default gap, `0.3em` from the start (Step 7).

### Step 3: a row inside a column

A stack can stand inside a stack. The message is a column, and its first line is a row of two fields:

```html
<grd-stack style="max-width: 36em">
  <grd-stack direction="row" wrap>
    <grd-input label="Name" [(value)]="name" style="flex: 1 1 12em" />
    <grd-input label="E-mail" type="email" [(value)]="email" style="flex: 1 1 12em" />
  </grd-stack>
  <grd-select label="Subject" [options]="subjects" [(value)]="subject" />
  <grd-textarea label="Message" [rows]="4" [(value)]="message" />
</grd-stack>
```

The stack has no size of its own: its width is the CSS of the page (`max-width: 36em`). How much room a child takes is the CSS of that child: `flex: 1 1 12em` lets each field grow from 12em. `wrap` puts the e-mail under the name when the two do not fit side by side.

### Step 4: a row that wraps

A row of buttons with a gap of its own. A stack is only a layout: it has no role and takes no focus, so a stack that is a group of controls says so itself:

```html
<grd-stack direction="row" gap="8px" wrap role="group" aria-label="Format">
  <grd-button label="Bold" appearance="flat" />
  <grd-button label="Italic" appearance="flat" />
  …
</grd-stack>
```

The page makes the ten buttons with `@for` from a list of their names (see [The code](#the-code)).

### Step 5: across and along

`align` places the children across the direction of the stack, and `justify` along it: in a row, `align` is up and down and `justify` from side to side. The page has a select for each, so every value can be seen.

`align` is `stretch` (the default: the children fill the height of the row), `start`, `center`, `end`, `baseline` (the first lines of text) or `last-baseline`. A field has its label above the control and keeps a line under it for its message, so `last-baseline` is the one that stands a button level with the control of the field:

```html
<grd-stack direction="row" [align]="align()">
  <grd-input
    label="Search"
    hint="A word of the subject or of the message"
    [(value)]="query"
    style="flex: 1"
  />
  <grd-button label="Search" icon="grd:zoom" (pressed)="search()" />
</grd-stack>
```

`justify` places the children when there is room left: `start` (the default), `center`, `end`, `between`, `around` or `evenly`. With `between` and two children, the first stands at the start and the second at the end, so Clear stands apart from the two buttons on the right, which are a row of their own:

```html
<grd-stack direction="row" [justify]="justify()">
  <grd-button label="Clear" appearance="flat" (pressed)="clear()" />
  <grd-stack direction="row" gap="8px">
    <grd-button label="Cancel" (pressed)="said.set('Cancel')" />
    <grd-button label="Send" variant="primary" (pressed)="send()" />
  </grd-stack>
</grd-stack>
```

The lists of the values are a part of the library (`GRD_STACK_ALIGNS`, `GRD_STACK_JUSTIFIES`), and a value that is not one of them (a typo) counts as "not set": the default decides, so a stack never loses its layout by a mistake.

### Step 6: in a line of text

A stack is a block of the whole width. `inline` makes it as wide as its content and puts it into the line of the text around it:

```html
<p>
  Show
  <grd-stack inline direction="row" gap="4px" role="group" aria-label="Messages on a page">
    …
  </grd-stack>
  messages on a page.
</p>
```

### Step 7: one gap for all the stacks

A stack takes every setting it does not set itself from `GrdControlDefaults`, like the other controls of the library. The select at the top writes the default gap, and every stack that sets no gap follows at once; the page (`24px`) and the row of the format (`8px`) keep their own:

```ts
protected readonly defaults = inject(GrdControlDefaults);

protected setGap(gap: string | null): void {
  if (gap) this.defaults.stackGap.set(gap);
}
```

`defaults.stackGap.reset()` gives back the starting value. An application that wants another gap from the start writes it once in `app.config.ts`: `provideGrdControlDefaults({ stackGap: '0.5em' })`. The other settings have defaults of the same kind: `stackDirection`, `stackAlign`, `stackJustify`, `stackWrap` and `stackInline`.

## Try it

1. **Choose 1.5em at the top.** The fields of the message move apart, and so do the headings and what stands under them; the row of the format and the parts of the page keep their gaps. **Reset** gives back 0.3em.
2. **Make the window narrow.** The buttons of the format go on in a new line, and on a very narrow window the e-mail goes under the name.
3. **Choose `start`, `end` and `stretch` in align.** The button stands at the top, at the bottom or as high as the field; with `last-baseline` it stands level with the box of the field again.
4. **Choose every value of justify.** Clear and the two buttons move along the row.
5. **Press 10, 25 and 50 in the last line.** The row stands in the sentence, and the button that is chosen is the primary one.
6. **Switch the theme and the density in the header.**

## The code

`src/app/app.ts`:

```ts
import { Component, inject, signal } from '@angular/core';
import {
  GRD_STACK_ALIGNS,
  GRD_STACK_JUSTIFIES,
  GrdAppHeader,
  GrdButton,
  GrdControlDefaults,
  GrdInput,
  type GrdOption,
  GrdSelect,
  GrdStack,
  type GrdStackAlign,
  type GrdStackJustify,
  GrdTextarea,
} from '@gridify/studio';

/** Options of a select whose labels are the values themselves. */
const choices = <T extends string>(values: readonly T[]): GrdOption<T>[] =>
  values.map((value) => ({ value, label: value }));

@Component({
  selector: 'app-root',
  imports: [GrdAppHeader, GrdButton, GrdInput, GrdSelect, GrdStack, GrdTextarea],
  template: `
    <grd-app-header
      productName="Columns and rows"
      subtitle="the stack"
      icon="grd:logo"
      preferences="theme density"
    />
    <main>
      <grd-stack class="page" gap="24px">
        <p>
          Every arrangement on this page is a <b>grd-stack</b>: its children in a column or in a
          row, with an even gap between them. The page writes no flex CSS of its own.
        </p>

        <grd-stack direction="row" align="last-baseline" wrap>
          <grd-select
            label="The gap of every stack that sets none"
            [options]="gaps"
            [value]="defaults.stackGap()"
            (valueChange)="setGap($event)"
            style="width: 20em"
          />
          <grd-button label="Reset" (pressed)="defaults.stackGap.reset()" />
        </grd-stack>

        <grd-stack>
          <h2>A column</h2>
          <grd-stack style="max-width: 36em">
            <grd-stack direction="row" wrap>
              <grd-input label="Name" [(value)]="name" style="flex: 1 1 12em" />
              <grd-input label="E-mail" type="email" [(value)]="email" style="flex: 1 1 12em" />
            </grd-stack>
            <grd-select label="Subject" [options]="subjects" [(value)]="subject" />
            <grd-textarea label="Message" [rows]="4" [(value)]="message" />
          </grd-stack>
        </grd-stack>

        <grd-stack>
          <h2>A row that wraps</h2>
          <grd-stack direction="row" gap="8px" wrap role="group" aria-label="Format">
            @for (format of formats; track format) {
              <grd-button [label]="format" appearance="flat" (pressed)="said.set(format)" />
            }
          </grd-stack>
        </grd-stack>

        <grd-stack>
          <h2>Level with the field</h2>
          <grd-select label="align" [options]="aligns" [(value)]="align" style="width: 14em" />
          <grd-stack direction="row" [align]="align()">
            <grd-input
              label="Search"
              hint="A word of the subject or of the message"
              [(value)]="query"
              style="flex: 1"
            />
            <grd-button label="Search" icon="grd:zoom" (pressed)="search()" />
          </grd-stack>
        </grd-stack>

        <grd-stack>
          <h2>The room that is left</h2>
          <grd-select
            label="justify"
            [options]="justifies"
            [(value)]="justify"
            style="width: 14em"
          />
          <grd-stack direction="row" [justify]="justify()">
            <grd-button label="Clear" appearance="flat" (pressed)="clear()" />
            <grd-stack direction="row" gap="8px">
              <grd-button label="Cancel" (pressed)="said.set('Cancel')" />
              <grd-button label="Send" variant="primary" (pressed)="send()" />
            </grd-stack>
          </grd-stack>
        </grd-stack>

        <grd-stack>
          <h2>In a line of text</h2>
          <p>
            Show
            <grd-stack
              inline
              direction="row"
              gap="4px"
              role="group"
              aria-label="Messages on a page"
            >
              @for (size of sizes; track size) {
                <grd-button
                  [label]="size"
                  [variant]="size === pageSize() ? 'primary' : 'default'"
                  (pressed)="pageSize.set(size)"
                />
              }
            </grd-stack>
            messages on a page.
          </p>
        </grd-stack>

        <p aria-live="polite">{{ said() }}</p>
      </grd-stack>
    </main>
  `,
})
export class App {
  /** The defaults of all the controls: a stack that sets no gap takes stackGap from here. */
  protected readonly defaults = inject(GrdControlDefaults);

  protected readonly name = signal('');
  protected readonly email = signal('');
  protected readonly subject = signal<string | null>('question');
  protected readonly message = signal('');
  protected readonly query = signal('');
  protected readonly align = signal<GrdStackAlign | null>('last-baseline');
  protected readonly justify = signal<GrdStackJustify | null>('between');
  protected readonly pageSize = signal('25');
  /** What the page was told last. */
  protected readonly said = signal('');

  protected readonly gaps: GrdOption<string>[] = [
    { value: '0.3em', label: '0.3em, the default of the library' },
    { value: '0.75em', label: '0.75em' },
    { value: '1.5em', label: '1.5em' },
  ];
  protected readonly subjects: GrdOption<string>[] = [
    { value: 'question', label: 'A question' },
    { value: 'order', label: 'An order' },
    { value: 'complaint', label: 'A complaint' },
  ];
  protected readonly formats =
    'Bold Italic Underline Link Picture Table Quote Code Undo Redo'.split(' ');
  /** The values of align and justify, as the library lists them. */
  protected readonly aligns = choices(GRD_STACK_ALIGNS);
  protected readonly justifies = choices(GRD_STACK_JUSTIFIES);
  protected readonly sizes = ['10', '25', '50'];

  /** The select sets the default; every stack without a gap of its own follows at once. */
  protected setGap(gap: string | null): void {
    if (gap) this.defaults.stackGap.set(gap);
  }

  protected search(): void {
    this.said.set(this.query() ? `Searching for "${this.query()}".` : 'Type a word to search for.');
  }

  protected send(): void {
    this.said.set(this.message() ? 'The message would be sent now.' : 'Write a message first.');
  }

  protected clear(): void {
    for (const value of [this.name, this.email, this.message, this.query]) value.set('');
    this.said.set('');
  }
}
```

`src/styles.scss`:

```scss
/* The themes, the density of the controls and the text styles of Gridify. */
@use '@gridify/studio/styles';

/* Without a docking engine nothing paints the page: the body takes the background and the text color of the theme. */
html,
body {
  height: 100%;
  margin: 0;
  font-family: var(--grd-font-main);
  background: var(--grd-bg-main);
  color: var(--grd-text-main);
}

/* The page under the header: it scrolls, the header stays. */
app-root {
  display: flex;
  flex-direction: column;
  height: 100%;
}
main {
  flex: 1;
  min-height: 0;
  overflow: auto;
  padding: 12px 16px 24px;
}

/* The page: as wide as the window up to 64em, in the middle. How its parts stand is the work of the layout elements, not of this file. */
.page {
  max-width: 64em;
  margin: 0 auto;
}
.page p {
  margin: 0;
  max-width: 75ch;
  line-height: 1.45;
}
.page h2 {
  margin: 0;
  font-size: 1.05rem;
  font-weight: 600;
}
```

`src/app/app.config.ts` is the one of `ng new` without the router: `provideBrowserGlobalErrorListeners()`.

## How it fits together

- **A stack is only a layout.** It has no size, no padding, no border, no role and no focus. Its width and its padding are the CSS of the page, and a child that should grow or should not shrink is the CSS of that child (`flex: 1`, `flex: none`). A stack with the attribute `hidden` is not shown.
- **Across and along.** `direction` says which way the children go; `align` is across that direction and `justify` along it. The two baseline values are for a row; in a column they act as `start`.
- **Where a setting comes from.** The input of the stack, if it has one; otherwise the default of `GrdControlDefaults`, which always has a value (the one of the library, or the one of `provideGrdControlDefaults`). A wrong value counts as not set.
- **Stacks inside stacks.** A page is a column of parts, a part is a column of a heading and its content, a line of fields is a row. Each level has its own gap and its own placement.

## What you get without writing any of it

- **The flex box**: the direction, the gap, the placement and the wrapping, set by names instead of by CSS properties, and checked: a typo does not break the layout.
- **The baseline of a field**: `last-baseline` stands a button level with the box of a field, whether or not the field keeps a line under it for its message.
- **One place for the defaults**: the gap and the other settings of every stack, at the start or while the application runs.
- **The theme and the density**: the fields and the buttons in the stacks follow the selects in the header, in light and dark.

## Build it yourself from scratch

The quick way: `npm run tutorial:eject 141 path/to/new-folder` in the root of the repository writes this tutorial into a new folder as an Angular project of its own (see [Make a tutorial a project of its own](../README.md#make-a-tutorial-a-project-of-its-own)). The steps below make the same project by hand.

1. Create an Angular application (Angular 21):

   ```
   npx @angular/cli@21 new columns-and-rows --style=scss --ssr=false --skip-tests
   cd columns-and-rows
   ```

   Accept the defaults for any other question.

2. Install the library from npm (see step 2 of 010, also about the `.npmrc`):

   ```
   npm install @gridify/studio
   ```

3. In `angular.json`, raise the `initial` budget of the production build (`maximumWarning: 1MB`, `maximumError: 2MB`; the starter budget of 500 kB is too small for the library).

4. Write `src/styles.scss` as above.

5. Replace `src/app/app.ts` with the code above. The template of `App` is inline, so `app.html` and `app.scss` can go. This application has no routes: `app.routes.ts` can go too, and so can `provideRouter(routes)` in `app.config.ts`.

6. Run it:

   ```
   ng serve
   ```
