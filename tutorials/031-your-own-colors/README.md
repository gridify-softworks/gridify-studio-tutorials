# 031 – Your own colors

This tutorial shows how to give the library the color of your own brand: the booking page of a made-up hotel in its teal, in every theme of the library, light or dark. You will learn how to:

- set the accent of the library and the colors that go with it, with CSS variables in `src/styles.scss` (`--grd-accent`, `--grd-accent-contrast`, `--grd-accent-glow`, `--grd-link-color`);
- write the rule so that it holds in every theme: on `:root` and on the body;
- give the dark themes a lighter color in the same rule (`light-dark()`);
- change a variable of one component (the line under `grd-app-header`);
- give one part of the page a density of its own (`data-grd-density`);
- draw elements of your own with the variables of the theme, so that they change with it.

It goes deeper into the themes of 030. There is no docking engine: a header and a page, as in the form controls of 150, and the tutorial is the application of 150 with another page and a few rules more in `src/styles.scss`.

```
npm run tutorial 031
```

In the root of the repository: one `npm i` there is enough for all the tutorials, and every tutorial has an address of its own (see [the tutorials](../README.md)).

Open http://localhost:30031, pick _IDE Dark_ in the select of the themes, and turn _Our colors_ off and on.

## Step by step

The application of 150 (or one made by `npm run tutorial:eject 150 path/to/new-folder` in the root of the repository): a new `src/app/app.ts`, and `src/styles.scss` with the colors at its start.

### Step 1: a page of controls

The page is a booking of a room in group boxes: a name, a select, a toggle group, a slider, radio buttons, a check box, switches, buttons, a progress bar and badges, the controls of 150–154. The boxes stand in two columns, each a grid of its own, so that a short box does not leave a gap beside a tall one:

```scss
.column {
  display: grid;
  gap: 16px;
}
```

Nothing in the template is about colors. Every control takes its colors from the CSS variables of the theme, and that is where the brand goes in.

### Step 2: the accent of the brand

`src/styles.scss` sets four variables of the theme, after the styles of the library:

```scss
@use '@gridify/studio/styles';

:root.our-colors,
:root.our-colors body {
  --grd-accent: #0f766e;
  --grd-accent-contrast: #ffffff;
  --grd-accent-glow: rgb(15 118 110 / 18%);
  --grd-link-color: #0f5550;
}
```

- **`--grd-accent`** is the main color: what is on, chosen or the first thing to press. The fill of a check box, a radio button, a switch and the chosen button of a toggle group, the bar of a slider and of a progress bar, a primary button, the badge `accent`, the frame of a field with the focus, the chosen option of a list.
- **`--grd-accent-contrast`** is the text and the icons on the accent: the label of _Book_, the check mark of _Breakfast_. It has to stay readable on the accent (4.5 : 1 at least).
- **`--grd-accent-glow`** is the soft halo around a field or a control with the focus.
- **`--grd-link-color`** is the accent where it is the color of a text: the name in the header, a flat button (_Clear_), a link. A text needs more contrast than a fill, so it is a step darker than the accent; it stays readable on the headers and on the page of every light theme.

**Why the two selectors.** A theme keeps its colors in one of two places. IDE Light, the theme of the plain page, sets them on `:root`; every other theme is a class on the body (`body.grd-theme-cappuccino`) that sets them all again there. A rule on `:root` alone would be covered by the body in every theme but IDE Light, and a rule on the body alone would miss the colors that IDE Light makes of its accent on `:root` (the background of a button under the pointer is `var(--grd-accent)`, worked out where it is set). So the rule sets the variables in both places.

**Why it wins.** `:root.our-colors body` has a class more than `body.grd-theme-cappuccino`, so it wins wherever it stands in the file. A rule without the class (an application that always has its colors, see [More](#more)) weighs as much as the rules of the themes and wins because it comes after them: keep it after `@use '@gridify/studio/styles'`.

The colors that a theme makes of its accent come along by themselves: a theme sets them next to its accent (the fill of a checked box is the accent mixed with a little white, `--grd-toggle-on-bg`), and they are worked out on the body, with the accent of the body, which is ours now.

### Step 3: light and dark

The dark teal is a good fill on a light surface and a poor one on a dark surface, and as the color of a text it can hardly be read there (1.9 : 1 on the panels of IDE Dark). A dark theme needs a lighter teal, and white text is not readable on a light teal, so the text on it gets dark. `light-dark()` holds both colors:

```scss
:root.our-colors,
:root.our-colors body {
  --grd-accent: light-dark(#0f766e, #2dd4bf);
  --grd-accent-contrast: light-dark(#ffffff, #042f2e);
  --grd-accent-glow: light-dark(rgb(15 118 110 / 18%), rgb(45 212 191 / 28%));
  --grd-link-color: light-dark(#0f5550, #5eead4);
}
```

`light-dark(a, b)` is the first color in a light theme and the second in a dark one. Every dark theme of the library says `color-scheme: dark` (so that the browser draws its scrollbars and lists dark too), and `light-dark()` reads that wherever the color is used: no code has to know which theme is on. It works in Chrome and Edge 123, Firefox 120 and Safari 17.5, and newer.

### Step 4: a switch to compare

The rules have the class `our-colors` in them, and a switch of the page puts the class on `<html>` and takes it away, so that the page can be seen in the accent of the theme too:

```html
<grd-switch label="Our colors" [(checked)]="ourColors" />
<p class="note" aria-live="polite">{{ themeText() }}</p>
```

```ts
protected readonly theme = inject(GrdTheme);
private readonly root = inject(DOCUMENT).documentElement;

protected readonly ourColors = signal(true);

constructor() {
  effect(() => this.root.classList.toggle('our-colors', this.ourColors()));
}
```

The text under the switch tells which teal the theme takes. `GrdTheme` is the service of the themes that the select of the header uses: `theme()` is the id of the theme that is on, `themes` the list of all of them with their names, and `isDark()` says whether it is a dark one, as `light-dark()` does in the styles:

```ts
protected readonly themeText = computed(() => {
  const id = this.theme.theme();
  const name = this.theme.themes.find((theme) => theme.id === id)?.label ?? id;
  if (!this.ourColors()) return `${name}, in the accent of the theme.`;
  return this.theme.isDark()
    ? `${name} is a dark theme: the lighter teal.`
    : `${name} is a light theme: the darker teal.`;
});
```

An application that always has its colors needs neither the switch nor the class (see [More](#more)).

### Step 5: a variable of one component

A component has variables of its own besides the ones of the theme, and they are set on its tag. The header draws a line under itself with `--grd-app-header-border`; the brand makes it a thick line in the accent:

```scss
:root.our-colors grd-app-header {
  --grd-app-header-border: 3px solid var(--grd-accent);
}
```

`var(--grd-accent)` is ours there, so the line is the darker teal in a light theme and the lighter one in a dark theme. The header has `--grd-app-header-bg` and `--grd-app-header-name-color` too; the variables of every component are on its card in the reference (see [More](#more)).

### Step 6: one part denser

The select of the density in the header sets the attribute `data-grd-density` on `<html>`. The same attribute on any element gives the controls inside it the density of that name, whatever the header says:

```html
<grd-group-box heading="Filters" data-grd-density="compact">
  <grd-input label="Search" placeholder="A room or a word" [(value)]="search" />
  <grd-select label="Sort by" [options]="sorts" [(value)]="sort" />
  <grd-checkbox label="Only rooms with a sea view" [(checked)]="seaView" />
</grd-group-box>
```

The densities are `dense`, `compact`, `classic`, `relaxed` and `spacious`.

### Step 7: elements of your own

An element of the application is drawn with the same variables, so it changes with the theme and takes the brand like the rest. The card _Teal Bay_ at the end of the page:

```scss
.tile {
  padding: 12px 16px;
  border: 1px solid var(--grd-border-color);
  border-inline-start: 4px solid var(--grd-accent);
  border-radius: 6px;
  background: var(--grd-bg-panel);
  color: var(--grd-text-main);
  font-size: var(--grd-font-size, 13px);
}
.tile h2 {
  margin: 0 0 6px;
  font-size: 1.15em;
  color: var(--grd-link-color, var(--grd-accent));
}
```

`--grd-bg-panel` is the surface of a panel, `--grd-border-color` its frame, `--grd-text-main` its text, and `--grd-font-size` the size of the text of the controls, which follows the density. The heading is the accent as a text, so it takes `--grd-link-color`. The swatches in the box _Our colors_ are drawn the same way, each with one variable.

### Step 8: run it

```
npm run tutorial 031
```

## Try it

1. **Pick _IDE Dark_** in the select of the themes. The teal gets lighter, and the text on it dark: the label of _Book_, the check mark of _Breakfast_, the swatch _Aa_. The box says _IDE Dark is a dark theme: the lighter teal._
2. **Turn _Our colors_ off.** The page takes the blue accent of IDE Dark, the line under the header goes back to a thin line of the frame, and the box says _IDE Dark, in the accent of the theme._ Turn it on again.
3. **Pick _Cappuccino_, then _Golden Hour_.** With _Our colors_ off, the accent is the mocha of Cappuccino and the ochre of Golden Hour; with it on, the page is teal in both: the darker one in Cappuccino, the lighter one in Golden Hour.
4. **Pick _Retro Blue_.** The check box _Breakfast_, the radio button _One wide bed_ and the switches that are on are pale teal with a teal frame: this theme fills them with its accent mixed into white, and its accent is ours now.
5. **Pick _Desktop Blue_ and point at a button of _Nights_.** It lights up yellow. That is the color of a button under the pointer in this theme (`--grd-button-hover-bg`), one that the theme sets for itself and does not make of its accent, so our rule leaves it as it is.
6. **Pick _Spacious_** in the select of the density. The fields of _A room_ grow; the fields of _Filters_ stay as small as they were, because that box has a density of its own.
7. **Press Tab until _Name_ has the focus.** The frame of the field is teal, with a pale teal halo around it. Type a name and press _Book_: the line under the buttons says what was booked, the bar of _Tonight_ grows by a room, and the badge counts one room less.
8. **Open the select _Room_.** The option under the pointer is pale teal with a teal line at its start, and the chosen one has a teal check mark.

## The code

`src/app/app.ts`:

```ts
import { Component, DOCUMENT, computed, effect, inject, signal } from '@angular/core';
import {
  GrdAppHeader,
  GrdBadge,
  GrdButton,
  GrdCheckbox,
  GrdGroupBox,
  GrdInput,
  type GrdOption,
  GrdProgressBar,
  GrdRadioGroup,
  type GrdRadioOption,
  GrdSelect,
  GrdSlider,
  GrdSwitch,
  GrdTheme,
  GrdToggleGroup,
  type GrdToggleOption,
} from '@gridify/studio';

/** The rooms of the hotel, as the select offers them. */
const ROOMS: GrdOption<string>[] = [
  { value: 'single', label: 'Single room' },
  { value: 'double', label: 'Double room' },
  { value: 'suite', label: 'Suite with a sea view' },
];

/** The rooms of the hotel, all booked or not. */
const ALL_ROOMS = 40;

@Component({
  selector: 'app-root',
  imports: [
    GrdAppHeader,
    GrdBadge,
    GrdButton,
    GrdCheckbox,
    GrdGroupBox,
    GrdInput,
    GrdProgressBar,
    GrdRadioGroup,
    GrdSelect,
    GrdSlider,
    GrdSwitch,
    GrdToggleGroup,
  ],
  template: `
    <grd-app-header
      productName="Your own colors"
      subtitle="the accent of a brand in every theme"
      icon="grd:logo"
      preferences="theme density"
    />
    <main>
      <div class="page">
        <p>
          The booking page of Teal Bay, a made-up hotel, in the color of the hotel: a teal accent
          instead of the accent of the theme, in every theme. The color is a few CSS variables in
          styles.scss; the code only turns them off and on. Pick a theme in the header, and turn Our
          colors off and on.
        </p>

        <div class="boxes">
          <div class="column">
            <grd-group-box heading="Our colors">
              <grd-switch label="Our colors" [(checked)]="ourColors" />
              <p class="note" aria-live="polite">{{ themeText() }}</p>
              <!-- each swatch is drawn with a variable of the theme, as it is now -->
              <ul class="swatches">
                <li><span class="swatch accent"></span><code>--grd-accent</code></li>
                <li><span class="swatch contrast">Aa</span><code>--grd-accent-contrast</code></li>
                <li><span class="swatch glow"></span><code>--grd-accent-glow</code></li>
                <li><span class="swatch link">Aa</span><code>--grd-link-color</code></li>
              </ul>
            </grd-group-box>

            <grd-group-box heading="Tonight">
              <grd-progress-bar
                label="Rooms booked"
                [value]="booked()"
                [max]="allRooms"
                showValue
              />
              <div class="badges">
                <grd-badge variant="accent">New</grd-badge>
                <grd-badge variant="success" dot>Sea view free</grd-badge>
                <grd-badge variant="warning">{{ allRooms - booked() }} rooms left</grd-badge>
              </div>
            </grd-group-box>

            <!-- one part of the page in a density of its own, whatever the header says -->
            <grd-group-box heading="Filters" data-grd-density="compact">
              <grd-input label="Search" placeholder="A room or a word" [(value)]="search" />
              <grd-select label="Sort by" [options]="sorts" [(value)]="sort" />
              <grd-checkbox label="Only rooms with a sea view" [(checked)]="seaView" />
            </grd-group-box>
          </div>

          <div class="column">
            <grd-group-box heading="A room">
              <grd-input label="Name" placeholder="Your name" [(value)]="name" />
              <grd-select label="Room" [options]="rooms" [(value)]="room" />
              <grd-toggle-group label="Nights" [options]="nightOptions" [(value)]="nights" />
              <grd-slider
                label="Budget a night"
                [min]="60"
                [max]="300"
                [step]="10"
                showValue
                [valueText]="euros"
                [(value)]="budget"
              />
              <grd-radio-group label="Beds" [options]="beds" [(value)]="bed" />
              <grd-checkbox label="Breakfast" [(checked)]="breakfast" />
              <grd-switch label="Late check-out" [(checked)]="lateCheckOut" />
              <div class="actions">
                <grd-button label="Book" icon="grd:check" variant="primary" (pressed)="book()" />
                <grd-button label="Clear" appearance="flat" variant="primary" (pressed)="clear()" />
              </div>
              <p class="note" aria-live="polite">{{ verdict() }}</p>
            </grd-group-box>

            <!-- an element of the application, drawn with the variables of the theme -->
            <section class="tile">
              <h2>Teal Bay</h2>
              <p>
                This card is not a component of the library. Its background, its frame, its text and
                the line at its start are variables of the theme, so it changes with the theme and
                takes our colors like the rest of the page.
              </p>
            </section>
          </div>
        </div>
      </div>
    </main>
  `,
})
export class App {
  protected readonly theme = inject(GrdTheme);
  private readonly root = inject(DOCUMENT).documentElement;

  protected readonly rooms = ROOMS;
  protected readonly allRooms = ALL_ROOMS;
  protected readonly nightOptions: GrdToggleOption<number>[] = [
    { value: 1, label: '1' },
    { value: 2, label: '2' },
    { value: 3, label: '3' },
    { value: 7, label: 'A week' },
  ];
  protected readonly beds: GrdRadioOption[] = [
    { value: 'one', label: 'One wide bed' },
    { value: 'two', label: 'Two beds' },
  ];
  protected readonly sorts: GrdOption<string>[] = [
    { value: 'price', label: 'Price' },
    { value: 'size', label: 'Size' },
    { value: 'floor', label: 'Floor' },
  ];
  protected readonly euros = (value: number): string => `${value} EUR`;

  /** Our colors: styles.scss gives them to the page while <html> has the class our-colors. */
  protected readonly ourColors = signal(true);

  protected readonly name = signal('');
  protected readonly room = signal<string | null>('double');
  protected readonly nights = signal<number | null>(2);
  protected readonly budget = signal(120);
  protected readonly bed = signal<string | null>('one');
  protected readonly breakfast = signal(true);
  protected readonly lateCheckOut = signal(false);
  protected readonly booked = signal(31);
  protected readonly verdict = signal('');

  protected readonly search = signal('');
  protected readonly sort = signal<string | null>('price');
  protected readonly seaView = signal(false);

  /** The theme by its name, and which of the two colors of light-dark() it takes. */
  protected readonly themeText = computed(() => {
    const id = this.theme.theme();
    const name = this.theme.themes.find((theme) => theme.id === id)?.label ?? id;
    if (!this.ourColors()) return `${name}, in the accent of the theme.`;
    return this.theme.isDark()
      ? `${name} is a dark theme: the lighter teal.`
      : `${name} is a light theme: the darker teal.`;
  });

  constructor() {
    // The class that turns our colors on. An application that always has its colors
    // writes the rules of styles.scss without the class and needs none of this.
    effect(() => this.root.classList.toggle('our-colors', this.ourColors()));
  }

  protected book(): void {
    if (this.booked() >= ALL_ROOMS) {
      this.verdict.set('The hotel is full tonight.');
      return;
    }
    this.booked.update((count) => count + 1);
    const room = ROOMS.find((option) => option.value === this.room())?.label ?? 'A room';
    const nights = this.nights() ?? 1;
    const guest = this.name().trim() || 'a guest';
    const stay = nights === 1 ? '1 night' : `${nights} nights`;
    this.verdict.set(`${room}, ${stay}, booked for ${guest}.`);
  }

  protected clear(): void {
    this.name.set('');
    this.room.set('double');
    this.nights.set(2);
    this.budget.set(120);
    this.bed.set('one');
    this.breakfast.set(true);
    this.lateCheckOut.set(false);
    this.verdict.set('');
  }
}
```

`src/styles.scss`:

```scss
/* The themes, the density of the controls and the text styles of Gridify. */
@use '@gridify/studio/styles';

/* Our colors: the teal of Teal Bay instead of the accent of the theme, in every theme, while
   <html> has the class our-colors. IDE Light keeps its colors on :root, every other theme on
   the body (body.grd-theme-cappuccino), so the rule sets them in both places. light-dark()
   takes the first color in a light theme and the second in a dark one. */
:root.our-colors,
:root.our-colors body {
  --grd-accent: light-dark(#0f766e, #2dd4bf);
  --grd-accent-contrast: light-dark(#ffffff, #042f2e);
  --grd-accent-glow: light-dark(rgb(15 118 110 / 18%), rgb(45 212 191 / 28%));
  --grd-link-color: light-dark(#0f5550, #5eead4);
}

/* A variable of one component: a line in our color under the header. */
:root.our-colors grd-app-header {
  --grd-app-header-border: 3px solid var(--grd-accent);
}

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
.page {
  display: grid;
  gap: 16px;
  max-width: 64em;
  margin: 0 auto;
}
.page > p {
  margin: 0;
  max-width: 75ch;
  line-height: 1.45;
}

/* Two columns of boxes side by side while there is room for them, one under another on a narrow screen. */
.boxes {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 22em), 1fr));
  gap: 16px;
  align-items: start;
}
.column {
  display: grid;
  gap: 16px;
}

/* A row of buttons, a row of badges, a line of text in a box. */
.actions,
.badges {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
}
.badges {
  margin-top: 10px;
}
.note {
  margin: 0;
}

/* The swatches: each is drawn with a variable of the theme, as it is now. */
.swatches {
  display: grid;
  gap: 8px;
  margin: 0;
  padding: 0;
  list-style: none;
}
.swatches li {
  display: flex;
  align-items: center;
  gap: 10px;
}
.swatches code {
  font-family: var(--grd-font-mono);
}
.swatch {
  display: inline-grid;
  place-items: center;
  width: 3.5em;
  height: 1.8em;
  border: 1px solid var(--grd-border-color);
  border-radius: 4px;
  background: var(--grd-bg-panel);
  font-weight: 600;
}
.swatch.accent,
.swatch.contrast {
  background: var(--grd-accent);
  color: var(--grd-accent-contrast);
}
.swatch.glow {
  box-shadow: 0 0 0 4px var(--grd-accent-glow);
}
.swatch.link {
  color: var(--grd-link-color, var(--grd-accent));
}

/* An element of the application, drawn with the variables of the theme: the size of the text of
   the controls (it follows the density), the surface of a panel, its frame and its text. */
.tile {
  padding: 12px 16px;
  border: 1px solid var(--grd-border-color);
  border-inline-start: 4px solid var(--grd-accent);
  border-radius: 6px;
  background: var(--grd-bg-panel);
  color: var(--grd-text-main);
  font-size: var(--grd-font-size, 13px);
}
.tile h2 {
  margin: 0 0 6px;
  font-size: 1.15em;
  /* the accent as the color of a text: the link color, which every theme makes readable */
  color: var(--grd-link-color, var(--grd-accent));
}
.tile p {
  margin: 0;
  line-height: 1.45;
}
```

`src/app/app.config.ts`, `src/main.ts` and `src/index.html` are the ones of 150 (with the title _Your own colors_).

## How it fits together

- **A variable is inherited, and the nearest one wins.** The themes set their variables on `:root` and on the body, and every element of the page inherits them from there. A variable set on an element (the header, a box, a card) is what that element and everything inside it see, and nothing outside. That is why one component, or one part of the page, can have colors or a density of its own.
- **A variable is worked out where it is set.** `--grd-toggle-on-bg: color-mix(in srgb, var(--grd-accent) 90%, #ffffff)` set on the body takes the accent of the body, and an element below gets the result. So a rule that changes the accent has to change it where the theme sets it (on `:root` and the body, as here); a rule that set the accent only on one box would give the box its accent, but not the colors that the theme made of the old one.
- **The rest of the theme stays.** The rule sets only the accent and its family: the surfaces, the text, the lines and the colors of success, warning and danger (the two other badges) are still the theme's, and so is what a theme colors for itself (the yellow of a button of Desktop Blue under the pointer).
- **The theme and the density are remembered**, as in 030: the header saves them in `localStorage`. _Our colors_ is a signal of the page and starts on again after a reload.

## What you get without writing any of it

- **Every control takes the brand**: the check box, the radio button, the switch, the toggle group, the slider, the progress bar, a primary and a flat button, the badge `accent`, the frame and the halo of a field with the focus, the options of a select, and the name in the header.
- **The text on the accent stays readable**: every control that writes on the accent writes in `--grd-accent-contrast`.
- **The colors that a theme makes of its accent follow it**: the fill of a checked box, the pale fill of Retro Blue, the background of a button under the pointer in IDE Light and IDE Dark.
- **The theme and the density in the header**, as in 150.

## More

- **Always in your colors**: leave the class out, `:root, :root body { … }` after `@use '@gridify/studio/styles'`, and the switch and the `effect` go.
- **One color for light and dark**: a color without `light-dark()` serves every theme, if it is readable on both (the fill, the text on it and the link color: 4.5 : 1 at least).
- **With a docking engine**: `--grd-accent-doc` and `--grd-accent-tool` are the colors of the documents and the tools (the line over the selected tab, the frame of the panel with the focus, the marker where a dragged tab lands). They are colors of their own in every theme; set them in the same rule, for example `--grd-accent-doc: var(--grd-accent);`.
- **What a theme colors for itself**: `--grd-button-hover-bg`, `--grd-button-hover-color` and `--grd-button-hover-border` (a button under the pointer), `--grd-selected-bg` and `--grd-selected-color` (the highlighted item of a menu), `--grd-toggle-on-bg` (the fill of a control that is on). Add them to the rule when the brand should have them too.
- **The colors in the code**: `inject(GrdTheme).isDark()` says whether the theme is dark, for whatever the code draws itself (a chart, a map).
- **All the variables**: the chapter _CSS variables_ of the reference in the package (`node_modules/@gridify/studio/REFERENCE.md`) lists every variable of the themes, of the density and of the text styles with what it is for, and the card of a component lists its own. The playground shows them with their values in the theme that is on: _Help › Reference › CSS variables_.
- **One look for the whole application**: `provideGrdTheme({ defaults: { light: 'cappuccino', dark: 'golden-hour' } })` in `app.config.ts` starts in the themes of your choice, and `preferences="density"` leaves the select of the themes out of the header. A theme of your own cannot join the select: it lists the themes of the library, and `setTheme` takes only their ids. Your colors go over any of them.

## Build it from 150

The quick way: `npm run tutorial:eject 031 path/to/new-folder` in the root of the repository writes this tutorial into a new folder as an Angular project of its own (see [Make a tutorial a project of its own](../README.md#make-a-tutorial-a-project-of-its-own)). By hand:

1. Make the application of 150 (see [Build it yourself from scratch](../150-text-fields/README.md#build-it-yourself-from-scratch)), or eject 150.
2. Replace `src/app/app.ts` and `src/styles.scss` with the code above.
3. Run it:

   ```
   ng serve
   ```
