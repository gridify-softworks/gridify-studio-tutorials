# 092 – A ribbon control of your own

This tutorial gives a ribbon a control that the library does not have: the zoom of a note, a slider with the percent after it. The control is a component on the base class of the controls of the ribbon (`GrdRibbonControl`), registered under a name (`provideGrdRibbonControls`), and it works in the ribbon and in a toolbar (`grd-toolbar`), with the KeyTip, the long tooltip and the actions of the ribbon. You will learn how to:

- write a control: extend `GrdRibbonControl`, read its item (`value()`, `disabled()`, `accessibleName()`) and write it back (`writeValue()`, `commit()`);
- give a control inputs of its own (`min`, `max`, `step`), which an item sets in `inputs`;
- register it under a name (`provideGrdRibbonControls({ zoom: ZoomControl })`) and use it as `{ type: 'zoom' }`, or give it by its class with `grdRibbonControl()`, which checks the inputs;
- use the same control in a toolbar, with the same signal.

```
npm run tutorial 092
```

In the root of the repository: one `npm i` there is enough for all the tutorials, and every tutorial has an address of its own (see [the tutorials](../README.md)).

Open http://localhost:30092 and drag the zoom of the ribbon.

## Step by step

The application of 150 (or one made by `npm run tutorial:eject 150 path/to/new-folder` in the root of the repository): the same `src/styles.scss`, the icons of the ribbon in `src/app/app-icons.ts`, the control in `src/app/zoom-control.ts`, and a new `src/app/app.ts` and `src/app/app.config.ts`.

### Step 1: the control

`src/app/zoom-control.ts`:

```ts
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
```

- **`GrdRibbonControl`** is the base class of every control of the ribbon, the built-in ones too. The ribbon gives the control its `item`, the data of the item, and the base reads it: `value()`, `label()`, `icon()`, `disabled()`, `choices()` and `accessibleName()` (the tooltip or the label, the name of a control that shows no text). They follow the item when it holds a signal.
- **`writeValue()`** writes the value back into the item, and **`commit()`** writes it and sends the action out (`(action)`). The slider writes while it is dragged (`valueChange`), so the note follows, and commits once when it is let go (`valueCommitted`), so `(action)` gets one action and not one for every step. An arrow key ends its change at once: one action for every key.
- **`min`, `max` and `step`** are inputs of its own, which an item gives in `inputs`.
- **The slider of the library** draws the control: it takes the height of a row of the ribbon (`--grd-control-height`), its text size and the colors of the theme. `showValue` with `valueText` writes the percent after the track, and a screen reader hears it too (`aria-valuetext`). A disabled item makes the slider disabled (`disabled()`), also for the keyboard.
- **The host** fills the cells of the item and may be narrower than its content (`flex: 1 1 auto; min-width: 0`).

### Step 2: the name of the control

```ts
import {
  ApplicationConfig,
  inject,
  provideAppInitializer,
  provideBrowserGlobalErrorListeners,
} from '@angular/core';
import { GrdIcons, provideGrdRibbonControls } from '@gridify/studio';
import { APP_ICONS } from './app-icons';
import { ZoomControl } from './zoom-control';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    // The icons of the ribbon are in the registry before the first component is drawn.
    provideAppInitializer(() => inject(GrdIcons).setMany(APP_ICONS)),
    // Our control, under the name that an item gives as its type: { type: 'zoom' }.
    provideGrdRibbonControls({ zoom: ZoomControl }),
  ],
};
```

- **`provideGrdRibbonControls`** registers controls under names, and an item names one in its `type`. It can be given more than once, and a name of your own wins over a built-in control of the same name.
- The icons of the ribbon are registered as well (`src/app/app-icons.ts`).

### Step 3: the control in the ribbon

`src/app/app.ts` has a ribbon with the tabs _Home_ and _View_. The section _Zoom_ of _View_:

```ts
// Our control, by the name that app.config.ts registers it under, with its own inputs.
{
  type: 'zoom',
  col: 1,
  row: 1,
  label: 'Zoom',
  value: this.zoom,
  inputs: { min: 25, max: 200, step: 5 },
  keytip: 'Z',
  description:
    'Drag the slider, or press the arrow keys, to make the note bigger or smaller.',
},
{
  type: 'button',
  col: 1,
  row: 2,
  icon: 'grd:zoom',
  label: '100 %',
  action: 'zoom-100',
},
```

- **`type: 'zoom'`** is the name from `app.config.ts`. Otherwise the item is as any other: a place in the grid (`col`, `row`), a `label`, a `value` and a `keytip`.
- **`value`** is the signal `zoom` of the page: the control reads it and writes it, and the note takes it as its size (`[style.font-size.%]="zoom()"`).
- **`inputs`** are the inputs of the control: the zoom goes from 25 to 200 %, in steps of 5.
- **`description`** is the long tooltip, which the cell of the ribbon shows over the control: the control has no code for it.
- **_100 %_** is a button of the library that sets the signal (Step 5): the control follows, because it reads the value.

### Step 4: the same control in a toolbar

<!-- prettier-ignore -->
```html
<grd-toolbar class="status" ariaLabel="Status" [items]="status" (action)="onAction($event)" />
```

```ts
/** The status line: our control in a toolbar, by its class, so the compiler checks its inputs. */
protected readonly status: GrdToolbarItem[] = [
  { type: 'label', label: 'Zoom' },
  grdRibbonControl(
    ZoomControl,
    { min: 25, max: 200, step: 5 },
    { label: 'Zoom', value: this.zoom },
  ),
];
```

- **`grd-toolbar`** draws the controls of the ribbon, so a control of your own works there too.
- **`grdRibbonControl(ZoomControl, inputs, item)`** makes an item from the class of the control. The compiler checks the inputs: a name that the control does not have, or a number written as a text, does not compile. A name in `type` can stand in a file (091), a class cannot.
- **The same signal** is the value of both items, so the two sliders show the same zoom.

### Step 5: the actions

```ts
/** What the ribbon and the toolbar sent, the last one first. */
protected readonly entries = signal<string[]>([]);

protected onAction({ item, value }: GrdRibbonActionEvent): void {
  if (item.action === 'zoom-100') this.zoom.set(100);
  const name = item.action ?? grdRead(item.label) ?? item.type;
  const entry = value === undefined ? name : `${name} = ${String(value)}`;
  this.entries.update((entries) => [entry, ...entries].slice(0, 6));
}
```

- **`(action)`** of the ribbon and of the toolbar get the same event (`GrdRibbonActionEvent`): the item and its value. Our control sends one, such as `Zoom = 150`, when the slider is let go.
- **_100 %_** has an `action` of its own, and the page sets the zoom for it.

### Step 6: run it

```
npm run tutorial 092
```

## Try it

1. **Drag the zoom of the ribbon.** The note grows while you drag, the slider of the status line follows, and _What reached (action)_ gets one line when you let go, such as `Zoom = 150`.
2. **Press _100 %_.** Both sliders go back to 100 %.
3. **Press Alt, then V and Z.** V is the tab _View_, and Z the KeyTip of our control: the focus is on its slider. The arrow keys zoom in steps of 5, and every key sends an action.
4. **Point at the zoom.** The long tooltip of the ribbon shows its label and its description.
5. **Tab to the status line** and use the arrow keys there: the ribbon follows.
6. **Press Ctrl+B** (⌘B on a Mac). _Bold_ of the tab _Home_, a control of the library, is on, and the note is bold.
7. **Switch the theme to IDE Dark and the density to Spacious** in the header. The slider is as high as a row of the ribbon in that density, in the colors of the theme.

## The code

`src/app/app-icons.ts`:

```ts
// The icons of the ribbon: SVG texts, registered under names of their own in app.config.ts. They
// are drawn the way the icons of the library are: a 16 x 16 viewBox, no width and height (the
// button gives the size), in currentColor.

const LINE =
  'fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"';
const LETTER = (text: string, extra = '') =>
  `<svg viewBox="0 0 16 16" aria-hidden="true"><text x="8" y="12.25" text-anchor="middle" font-family="Georgia, serif" font-size="12" fill="currentColor" ${extra}>${text}</text></svg>`;

export const APP_ICONS: Record<string, string> = {
  'app:bold': LETTER('B', 'font-weight="700"'),
  'app:italic': LETTER('I', 'font-style="italic"'),
  'app:underline': `<svg viewBox="0 0 16 16" aria-hidden="true"><text x="8" y="10.75" text-anchor="middle" font-family="Georgia, serif" font-size="11" fill="currentColor">U</text><path ${LINE} d="M3.5 14h9"/></svg>`,
};
```

`src/app/app.ts`:

```ts
import { Component, signal } from '@angular/core';
import {
  GrdAppHeader,
  grdRead,
  GrdRibbon,
  type GrdRibbonActionEvent,
  grdRibbonControl,
  type GrdRibbonTab,
  GrdToolbar,
  type GrdToolbarItem,
} from '@gridify/studio';
import { ZoomControl } from './zoom-control';

@Component({
  selector: 'app-root',
  imports: [GrdAppHeader, GrdRibbon, GrdToolbar],
  template: `
    <grd-app-header
      productName="Notes"
      subtitle="a ribbon control of your own"
      icon="grd:logo"
      preferences="theme density"
    />
    <grd-ribbon [tabs]="tabs" [(activeTab)]="tab" (action)="onAction($event)" />
    <main>
      <div class="page">
        <article
          class="note"
          [style.font-size.%]="zoom()"
          [class.bold]="bold()"
          [class.italic]="italic()"
          [class.underline]="underline()"
        >
          <h1>Release notes</h1>
          <p>
            The search finds a word as you type it, and the list of results keeps its place when you
            go back to it.
          </p>
          <p>The shop shows the prices of the week, and a basket keeps what you put in it.</p>
        </article>

        <section>
          <h2>What reached (action)</h2>
          <ul class="log">
            @for (entry of entries(); track $index) {
              <li>{{ entry }}</li>
            } @empty {
              <li>Nothing yet. Drag the zoom of the ribbon.</li>
            }
          </ul>
        </section>
      </div>
    </main>
    <grd-toolbar class="status" ariaLabel="Status" [items]="status" (action)="onAction($event)" />
  `,
  styles: `
    .note {
      padding: 1em 1.5em;
      border: 1px solid var(--grd-border-color);
      border-radius: 6px;
      background: var(--grd-bg-panel);
      line-height: 1.5;
    }
    .note h1 {
      margin: 0 0 0.5em;
      font-size: 1.5em;
    }
    .note p {
      margin: 0 0 0.75em;
    }
    .bold {
      font-weight: 700;
    }
    .italic {
      font-style: italic;
    }
    .underline {
      text-decoration: underline;
    }
    h2 {
      margin: 0 0 6px;
      font-size: 1rem;
    }
    .log {
      margin: 0;
      padding-left: 18px;
      font-family: var(--grd-font-mono);
    }
    .status {
      border-top: 1px solid var(--grd-border-color);
    }
  `,
})
export class App {
  protected readonly bold = signal(false);
  protected readonly italic = signal(false);
  protected readonly underline = signal(false);
  /** The zoom of the note in percent: our control writes it, in the ribbon and the status line. */
  protected readonly zoom = signal(100);
  protected readonly tab = signal('view');

  protected readonly tabs: GrdRibbonTab[] = [
    {
      id: 'home',
      label: 'Home',
      sections: [
        {
          id: 'font',
          title: 'Font',
          items: [
            {
              type: 'toggle-button',
              col: 1,
              row: 1,
              icon: 'app:bold',
              label: 'Bold',
              checked: this.bold,
              shortcut: 'Mod+B',
              inputs: { iconOnly: true },
            },
            {
              type: 'toggle-button',
              col: 2,
              row: 1,
              icon: 'app:italic',
              label: 'Italic',
              checked: this.italic,
              shortcut: 'Mod+I',
              inputs: { iconOnly: true },
            },
            {
              type: 'toggle-button',
              col: 3,
              row: 1,
              icon: 'app:underline',
              label: 'Underline',
              checked: this.underline,
              shortcut: 'Mod+U',
              inputs: { iconOnly: true },
            },
          ],
        },
      ],
    },
    {
      id: 'view',
      label: 'View',
      sections: [
        {
          id: 'zoom',
          title: 'Zoom',
          items: [
            // Our control, by the name that app.config.ts registers it under, with its own inputs.
            {
              type: 'zoom',
              col: 1,
              row: 1,
              label: 'Zoom',
              value: this.zoom,
              inputs: { min: 25, max: 200, step: 5 },
              keytip: 'Z',
              description:
                'Drag the slider, or press the arrow keys, to make the note bigger or smaller.',
            },
            {
              type: 'button',
              col: 1,
              row: 2,
              icon: 'grd:zoom',
              label: '100 %',
              action: 'zoom-100',
            },
          ],
        },
      ],
    },
  ];

  /** The status line: our control in a toolbar, by its class, so the compiler checks its inputs. */
  protected readonly status: GrdToolbarItem[] = [
    { type: 'label', label: 'Zoom' },
    grdRibbonControl(
      ZoomControl,
      { min: 25, max: 200, step: 5 },
      { label: 'Zoom', value: this.zoom },
    ),
  ];

  /** What the ribbon and the toolbar sent, the last one first. */
  protected readonly entries = signal<string[]>([]);

  protected onAction({ item, value }: GrdRibbonActionEvent): void {
    if (item.action === 'zoom-100') this.zoom.set(100);
    const name = item.action ?? grdRead(item.label) ?? item.type;
    const entry = value === undefined ? name : `${name} = ${String(value)}`;
    this.entries.update((entries) => [entry, ...entries].slice(0, 6));
  }
}
```

## How it fits together

- **A control is the same in the ribbon and in a toolbar.** Both host the controls of the ribbon and give them their item; the control reads it and writes it.
- **The value lives with the item.** A signal in `value` is shared by everything that shows it: two controls, a button and the page.
- **The control draws, the ribbon does the rest**: the place in the grid, the KeyTip, the long tooltip, the disabled state, the shrinking of the sections and the actions.

## What you get without writing any of it

- **The KeyTip** of the item (Alt, the tab, a letter): it puts the focus on the first field of the control (here the slider), or presses its first button.
- **The long tooltip** of `description`, and a disabled item that is dimmed and takes no pointer.
- **The height and the text size of a row** of the ribbon in every density, and the colors of the theme through the slider of the library.
- **A screen reader** hears the slider by the name of the item (`accessibleName()`), and its value as a percent.

## More

- **Choices**: a control reads the `choices()` of its item, and `grdRibbonMenuItems()` makes them a menu of the library (`grd-dropdown-button`).
- **Its size in the grid**: `static defaultRowSpan` gives the rows of an item that says none (`'all'` for a tall control), and `static fillsCells = true` makes the control fill its cells, with `justify` aligning its content.
- **In a file**: a control registered by name can stand in the file of the Ribbon Editor (091), as `{ "type": "zoom", "inputs": { "max": 300 } }`.

## Build it from 150

The quick way: `npm run tutorial:eject 092 path/to/new-folder` in the root of the repository writes this tutorial into a new folder as an Angular project of its own (see [Make a tutorial a project of its own](../README.md#make-a-tutorial-a-project-of-its-own)). By hand:

1. Make the application of 150 (see [Build it yourself from scratch](../150-text-fields/README.md#build-it-yourself-from-scratch)), or eject 150.
2. Add `src/app/app-icons.ts` and `src/app/zoom-control.ts`, and replace `src/app/app.ts` and `src/app/app.config.ts` with the code above.
3. Run it:

   ```
   ng serve
   ```
