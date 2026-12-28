# 149 – A whole page

This tutorial puts the layout elements of the series together into one page: the settings of a shop. You will learn how to:

- build a page of stacks, cards, a separator, a splitter, a property sheet, group boxes and an accordion, without CSS for the layout of its parts;
- put a property sheet into a pane of a splitter, beside a preview that follows the settings;
- set the look of every layout element of an application in one place (`provideGrdControlDefaults`);
- switch several defaults at once while the application runs (`GrdControlDefaults`), so that the whole page changes its look.

The tutorial ends the series about the layout of a page (141–149); it is the application of 141 with another page. 150 starts the series about the controls of forms.

```
npm run tutorial 149
```

In the root of the repository: one `npm i` there is enough for all the tutorials, and every tutorial has an address of its own (see [the tutorials](../README.md)).

Open http://localhost:30149 and choose **Soft** in the look of the page: the cards, the separator, the sheet, the group boxes and the accordion change together.

## Step by step

The application of 141 (or one made by `npm run tutorial:eject 141 path/to/new-folder` in the root of the repository): the same `src/styles.scss`, a new `src/app/app.ts`, and two more files: `src/app/looks.ts` and `src/app/app.config.ts`.

### Step 1: the parts of the page

The page is a column of 141 (`grd-stack`). Its parts stand one under another, each made of the elements of one tutorial:

- a row of the intro and the select of the look, its two ends apart (`justify="between"`, 141);
- three cards of the figures of the day in a row that wraps (144);
- a separator with a word at its start (142);
- a splitter with the settings and the preview (148);
- a row of the buttons, Reset apart from Cancel and Save (141).

### Step 2: the settings beside a preview

The splitter has two columns: the settings take the room that is left, and the preview starts at 280 px, between 200 and 420. The place of the splitter has a height, and the property sheet fills its pane, so a page of the sheet that is taller than the room scrolls inside it:

```html
<div style="height: 30em">
  <grd-splitter [(columns)]="columns">
    <grd-split-pane>
      <grd-property-sheet ariaLabel="Settings" [(selected)]="page" style="height: 100%">
        …
      </grd-property-sheet>
    </grd-split-pane>
    <grd-split-pane style="padding-left: 8px">
      <grd-card heading="Preview" description="What the customers see"> … </grd-card>
    </grd-split-pane>
  </grd-splitter>
</div>
```

The preview reads the same signals as the fields, so it changes as the user types and ticks the days.

### Step 3: pages of group boxes

Each page of the sheet (146) is a column of group boxes (143). The contact has a row of the post code and the city; the days are check boxes in two columns with a gap of their own; the payments end with an accordion of two expanders (145):

```html
<grd-property-page name="payments" label="Payments" icon="grd:key">
  <grd-stack gap="16px">
    <grd-group-box heading="Ways to pay" gap="8px">
      <grd-checkbox label="Card" [checked]="true" [reserveMessageSpace]="false" />
      …
    </grd-group-box>
    <grd-accordion ariaLabel="More about payments">
      <grd-expander heading="Fees" description="What a customer pays for a way">…</grd-expander>
      <grd-expander heading="Refunds" description="When the money goes back">…</grd-expander>
    </grd-accordion>
  </grd-stack>
</grd-property-page>
```

### Step 4: the look in one place

No element of the page sets its look. Every one of them takes it from `GrdControlDefaults`, and `app.config.ts` gives the defaults of the application at the start:

```ts
export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    // The look of every layout element of the application, in one place: the stacks, the group
    // boxes, the cards, the property sheets, the separators and the accordions that set none.
    provideGrdControlDefaults({ stackGap: '0.5em', ...LOOKS.classic }),
  ],
};
```

A look is a set of defaults that go together, in a file of its own:

```ts
export const LOOKS: Record<'classic' | 'soft', Look> = {
  classic: {
    groupBoxLegendStyle: 'plain',
    cardAppearance: 'outlined',
    sheetAppearance: 'outlined',
    separatorLine: 'solid',
    accordionLayout: 'joined',
  },
  soft: {
    groupBoxLegendStyle: 'pill',
    cardAppearance: 'filled',
    sheetAppearance: 'flat',
    separatorLine: 'fade',
    accordionLayout: 'separated',
  },
};
```

### Step 5: another look while the application runs

The select of the look writes the five defaults; every element that sets none follows at once:

```ts
protected setLook(look: keyof typeof LOOKS | null): void {
  if (!look) return;
  this.look.set(look);
  const values = LOOKS[look];
  this.defaults.groupBoxLegendStyle.set(values.groupBoxLegendStyle);
  this.defaults.cardAppearance.set(values.cardAppearance);
  this.defaults.sheetAppearance.set(values.sheetAppearance);
  this.defaults.separatorLine.set(values.separatorLine);
  this.defaults.accordionLayout.set(values.accordionLayout);
}
```

An application could keep the choice of the user (a setting of the user, `localStorage`) and call the same method at the start.

## Try it

1. **Choose Soft in the look of the page.** The titles of the group boxes become capsules, the cards are filled, the sheet is flat, the separator fades out, and the expanders of the payments are cards of their own. **Classic** brings the first look back.
2. **Type a name and a city, and tick Sunday.** The preview follows: _Open on every day_.
3. **Drag the line between the settings and the preview.** The preview stays between 200 and 420 px.
4. **Choose Payments and open Fees.** **Notifications** has three switches.
5. **Press Reset.** The values and the look of the start come back.
6. **Make the window narrow, and switch the theme and the density in the header.**

## The code

`src/app/app.ts`:

```ts
import { Component, computed, inject, signal } from '@angular/core';
import {
  GrdAccordion,
  GrdAppHeader,
  GrdButton,
  GrdCard,
  GrdCheckbox,
  GrdControlDefaults,
  GrdExpander,
  GrdGroupBox,
  GrdInput,
  type GrdOption,
  GrdPropertyPage,
  GrdPropertySheet,
  GrdSelect,
  GrdSeparator,
  GrdSplitPane,
  GrdSplitter,
  type GrdSplitTrack,
  GrdStack,
  GrdSwitch,
} from '@gridify/studio';
import { LOOKS } from './looks';

const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

@Component({
  selector: 'app-root',
  imports: [
    GrdAccordion,
    GrdAppHeader,
    GrdButton,
    GrdCard,
    GrdCheckbox,
    GrdExpander,
    GrdGroupBox,
    GrdInput,
    GrdPropertyPage,
    GrdPropertySheet,
    GrdSelect,
    GrdSeparator,
    GrdSplitPane,
    GrdSplitter,
    GrdStack,
    GrdSwitch,
  ],
  template: `
    <grd-app-header
      productName="A whole page"
      subtitle="the settings of a shop"
      icon="grd:logo"
      preferences="theme density"
    />
    <main>
      <grd-stack class="page" gap="24px">
        <grd-stack direction="row" align="last-baseline" justify="between" wrap>
          <p>
            The settings of a shop, made of the layout elements of 141–148: stacks, cards, a
            separator, a splitter, a property sheet, group boxes and an accordion.
          </p>
          <grd-select
            label="The look of the page"
            [options]="looks"
            [value]="look()"
            (valueChange)="setLook($event)"
            style="width: 12em"
          />
        </grd-stack>

        <grd-stack direction="row" gap="16px" wrap>
          <grd-card heading="Orders today" description="Since midnight" style="flex: 1 1 14em">
            <span style="font-size: 2em; font-weight: 600">12</span>
          </grd-card>
          <grd-card heading="Questions" description="From the customers" style="flex: 1 1 14em">
            <grd-button
              grd-card-actions
              label="Answer"
              appearance="flat"
              (pressed)="said.set('Answering the questions.')"
            />
            <span style="font-size: 2em; font-weight: 600">3</span>
          </grd-card>
          <grd-card heading="Low stock" description="Under five pieces" style="flex: 1 1 14em">
            <span style="font-size: 2em; font-weight: 600">2</span>
            <grd-button
              grd-card-footer
              label="Order more"
              (pressed)="said.set('Ordering the products.')"
            />
          </grd-card>
        </grd-stack>

        <grd-separator label="Settings" align="start" />

        <div style="height: 30em">
          <grd-splitter [(columns)]="columns">
            <grd-split-pane>
              <grd-property-sheet ariaLabel="Settings" [(selected)]="page" style="height: 100%">
                <grd-property-page name="shop" label="The shop" icon="grd:tool">
                  <grd-stack gap="16px">
                    <grd-group-box heading="Contact" icon="grd:user">
                      <grd-input label="Name" [(value)]="name" required />
                      <grd-input label="E-mail" type="email" [(value)]="email" />
                      <grd-stack direction="row" wrap>
                        <grd-input label="Post code" [(value)]="postCode" style="flex: 1 1 6em" />
                        <grd-input label="City" [(value)]="city" style="flex: 2 1 10em" />
                      </grd-stack>
                    </grd-group-box>
                    <grd-group-box
                      heading="Open on"
                      icon="grd:calendar"
                      gap="8px"
                      style="--grd-group-box-columns: repeat(2, minmax(0, 1fr))"
                    >
                      @for (day of days; track day) {
                        <grd-checkbox
                          [label]="day"
                          [checked]="openDays().includes(day)"
                          (checkedChange)="setOpen(day, $event)"
                          [reserveMessageSpace]="false"
                        />
                      }
                    </grd-group-box>
                  </grd-stack>
                </grd-property-page>

                <grd-property-page name="payments" label="Payments" icon="grd:key">
                  <grd-stack gap="16px">
                    <grd-group-box heading="Ways to pay" gap="8px">
                      <grd-checkbox label="Card" [checked]="true" [reserveMessageSpace]="false" />
                      <grd-checkbox label="Bank transfer" [reserveMessageSpace]="false" />
                      <grd-checkbox label="Cash on delivery" [reserveMessageSpace]="false" />
                    </grd-group-box>
                    <grd-accordion ariaLabel="More about payments">
                      <grd-expander heading="Fees" description="What a customer pays for a way">
                        <p>A card and a transfer cost nothing; cash on delivery costs 2 euros.</p>
                      </grd-expander>
                      <grd-expander heading="Refunds" description="When the money goes back">
                        <p>Within 14 days, the same way it came.</p>
                      </grd-expander>
                    </grd-accordion>
                  </grd-stack>
                </grd-property-page>

                <grd-property-page name="notifications" label="Notifications" icon="grd:alert">
                  <grd-group-box heading="Tell me about" gap="8px">
                    <grd-switch
                      label="A new order"
                      [checked]="true"
                      [reserveMessageSpace]="false"
                    />
                    <grd-switch label="A question" [checked]="true" [reserveMessageSpace]="false" />
                    <grd-switch label="Low stock" [reserveMessageSpace]="false" />
                  </grd-group-box>
                </grd-property-page>
              </grd-property-sheet>
            </grd-split-pane>

            <grd-split-pane style="padding-left: 8px">
              <grd-card heading="Preview" description="What the customers see">
                <grd-stack>
                  <b>{{ name() || 'The name of the shop' }}</b>
                  <span>{{ postCode() }} {{ city() }}</span>
                  <span>Open on {{ openText() }}</span>
                </grd-stack>
              </grd-card>
            </grd-split-pane>
          </grd-splitter>
        </div>

        <grd-stack direction="row" justify="between" wrap>
          <grd-button label="Reset" appearance="flat" (pressed)="reset()" />
          <grd-stack direction="row" gap="8px">
            <grd-button label="Cancel" (pressed)="said.set('Nothing was changed.')" />
            <grd-button
              label="Save"
              variant="primary"
              (pressed)="said.set('The settings would be saved now.')"
            />
          </grd-stack>
        </grd-stack>

        <p aria-live="polite">{{ said() }}</p>
      </grd-stack>
    </main>
  `,
})
export class App {
  /** The defaults of all the controls: the look of the page sets several of them at once. */
  private readonly defaults = inject(GrdControlDefaults);

  protected readonly days = DAYS;
  protected readonly name = signal('Corner shop');
  protected readonly email = signal('');
  protected readonly postCode = signal('110 00');
  protected readonly city = signal('Prague');
  protected readonly openDays = signal(DAYS.slice(0, 6));
  /** The page of the sheet that is shown. */
  protected readonly page = signal<string | null>('shop');
  /** The sheet takes the room that is left, the preview starts at 280 px. */
  protected readonly columns = signal<readonly GrdSplitTrack[]>([
    '1fr',
    { size: '280px', min: 200, max: 420 },
  ]);
  /** What the page was told last. */
  protected readonly said = signal('');

  protected readonly look = signal<keyof typeof LOOKS>('classic');
  protected readonly looks: GrdOption<keyof typeof LOOKS>[] = [
    { value: 'classic', label: 'Classic' },
    { value: 'soft', label: 'Soft' },
  ];

  protected readonly openText = computed(() =>
    this.openDays().length === 7 ? 'every day' : this.openDays().join(', ') || 'no day',
  );

  protected setOpen(day: string, open: boolean): void {
    this.openDays.update((days) =>
      open ? DAYS.filter((d) => d === day || days.includes(d)) : days.filter((d) => d !== day),
    );
  }

  /** A look sets the defaults of five layout elements; every element that sets none follows. */
  protected setLook(look: keyof typeof LOOKS | null): void {
    if (!look) return;
    this.look.set(look);
    const values = LOOKS[look];
    this.defaults.groupBoxLegendStyle.set(values.groupBoxLegendStyle);
    this.defaults.cardAppearance.set(values.cardAppearance);
    this.defaults.sheetAppearance.set(values.sheetAppearance);
    this.defaults.separatorLine.set(values.separatorLine);
    this.defaults.accordionLayout.set(values.accordionLayout);
  }

  protected reset(): void {
    this.name.set('Corner shop');
    this.email.set('');
    this.postCode.set('110 00');
    this.city.set('Prague');
    this.openDays.set(DAYS.slice(0, 6));
    this.setLook('classic');
    this.said.set('');
  }
}
```

`src/app/looks.ts`:

```ts
import type {
  GrdAccordionLayout,
  GrdCardAppearance,
  GrdGroupBoxLegendStyle,
  GrdSeparatorLine,
  GrdSheetAppearance,
} from '@gridify/studio';

/** A look of the whole page: the defaults of the layout elements that go together. */
export interface Look {
  groupBoxLegendStyle: GrdGroupBoxLegendStyle;
  cardAppearance: GrdCardAppearance;
  sheetAppearance: GrdSheetAppearance;
  separatorLine: GrdSeparatorLine;
  accordionLayout: GrdAccordionLayout;
}

export const LOOKS: Record<'classic' | 'soft', Look> = {
  classic: {
    groupBoxLegendStyle: 'plain',
    cardAppearance: 'outlined',
    sheetAppearance: 'outlined',
    separatorLine: 'solid',
    accordionLayout: 'joined',
  },
  soft: {
    groupBoxLegendStyle: 'pill',
    cardAppearance: 'filled',
    sheetAppearance: 'flat',
    separatorLine: 'fade',
    accordionLayout: 'separated',
  },
};
```

`src/app/app.config.ts`:

```ts
import { ApplicationConfig, provideBrowserGlobalErrorListeners } from '@angular/core';
import { provideGrdControlDefaults } from '@gridify/studio';
import { LOOKS } from './looks';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    // The look of every layout element of the application, in one place: the stacks, the group
    // boxes, the cards, the property sheets, the separators and the accordions that set none.
    provideGrdControlDefaults({ stackGap: '0.5em', ...LOOKS.classic }),
  ],
};
```

`src/styles.scss` is the one of 141.

## How it fits together

- **Each element does one thing.** The stack arranges, the separator parts, the group box groups fields, the card frames a part, the expander hides a part, the property sheet divides into pages, and the splitter shares the room. A page is made of them the way a sentence is made of words.
- **The page writes no layout CSS.** The parts of the page stand where the elements put them; the CSS of the page is only the frame (141) and a few sizes (`flex`, a height for the splitter).
- **One place for the look.** The defaults of `GrdControlDefaults` are the look of every element that sets none: at the start from `provideGrdControlDefaults`, and at any time from the code. An element that sets its look itself keeps it.

## What you get without writing any of it

- **A consistent page**: the same gaps, frames, titles and lines everywhere, in every theme and density.
- **A look that can change**: five defaults, and the whole page follows.
- **Everything of 141–148**: the keys of the tabs, the expanders and the lines, the accessibility of every element, the drag of the splitter.

## Build it from 141

The quick way: `npm run tutorial:eject 149 path/to/new-folder` in the root of the repository writes this tutorial into a new folder as an Angular project of its own (see [Make a tutorial a project of its own](../README.md#make-a-tutorial-a-project-of-its-own)). By hand:

1. Make the application of 141 (see [Build it yourself from scratch](../141-columns-and-rows/README.md#build-it-yourself-from-scratch)), or eject 141.
2. Write `src/app/looks.ts`, and replace `src/app/app.ts` and `src/app/app.config.ts` with the code above.
3. Run it:

   ```
   ng serve
   ```
