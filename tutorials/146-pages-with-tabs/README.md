# 146 – Pages with tabs

This tutorial shows how to divide a part of a page into pages with a tab for each. You will learn how to:

- write the pages of a property sheet in the template (`grd-property-sheet`, `grd-property-page`), with an icon, a badge and a tooltip on a tab;
- know which page is shown and show another one from the code (`[(selected)]`, `selectNext()`, `selectPrevious()`);
- put the tabs at the top, at the bottom or at a side, and choose their alignment and look (`tabPosition`, `tabAlign`, `appearance`);
- keep the sheet as high as its highest page (`equalHeight`), and give it a height of its own;
- make a page when it is first shown and keep it (`grdPropertyPageContent`), keep a tab out of reach (`disabled`), and put a button at the end of the tabs (`grdSheetTools`);
- keep the user on a page that has changes that are not saved, and ask first (`(selectionChanging)`, `GrdMessageBox`).

The tutorial is from the series about the layout of a page (141–149); it is the application of 141 with another page. 147 makes the pages from data.

```
npm run tutorial 146
```

In the root of the repository: one `npm i` there is enough for all the tutorials, and every tutorial has an address of its own (see [the tutorials](../README.md)).

Open http://localhost:30146, choose the tab **Mail** and press **Read them**: the number on the tab goes.

## Step by step

The application of 141 (or one made by `npm run tutorial:eject 141 path/to/new-folder` in the root of the repository): the same `src/styles.scss`, a new `src/app/app.ts`.

### Step 1: pages in the template

A `grd-property-page` between the tags of `grd-property-sheet` is a page, and its content is what stands between its own tags. `label` is the text of its tab, `icon` stands before it, `badge` after it (a number is a count), and `tooltip` is the title of the tab, which the library shows as its tooltip (see 103):

```html
<grd-property-sheet #sheet ariaLabel="Settings" [(selected)]="page">
  <grd-property-page name="general" label="General" icon="grd:tool">
    <grd-input label="The name of the shop" [(value)]="shopName" />
    <grd-checkbox label="The shop is open" [(checked)]="open" />
    …
  </grd-property-page>

  <grd-property-page name="mail" label="Mail" icon="grd:document" [badge]="unread() || null">
    …
  </grd-property-page>

  <grd-property-page
    name="security"
    label="Security"
    icon="grd:lock"
    tooltip="Passwords and sessions"
  >
    …
  </grd-property-page>
  …
</grd-property-sheet>
```

The badge is a signal of the page: **Read them** on the page of the mail sets it to 0. A number is a count, and a count of 0 is still shown, so the page gives the badge `null` then, and the number on the tab goes.

### Step 2: the page that is shown

`[(selected)]` is the `name` of the page that is shown. A tab writes it, and the page can write it to show another page. `#sheet` is a template reference, so the buttons call the methods of the sheet:

```html
<grd-button label="Previous page" (pressed)="sheet.selectPrevious()" />
<grd-button label="Next page" (pressed)="sheet.selectNext()" />
<span>The page that is shown: {{ page() }}</span>
```

`selectNext()` and `selectPrevious()` go round at the ends and pass a page that cannot be chosen; `select(name)` shows a page by its name. The keys do the same on the tabs: the arrows, Home and End.

### Step 3: where the tabs stand

The selects at the top choose three inputs of the sheet:

- `tabPosition`: `top` (the default), `bottom`, `start` or `end`, the sides of the text, so they turn round in right-to-left text. At a side, the text of a tab runs along it;
- `tabAlign`: `start`, `center`, `end`, or `stretch`, where every tab takes the same share of the edge;
- `appearance`: `outlined`, a frame and a tinted bar of tabs, or `flat`, only the rule between the tabs and the page.

A sheet is as high as the page that is shown, never as long as its tabs: a column of tabs at the side takes the height that the sheet has, and scrolls with two small arrows when the tabs do not fit. So the sheet gets a height of its own while the tabs are at a side (`(selectionChanging)` is for step 7):

```html
<grd-property-sheet
  #sheet
  ariaLabel="Settings"
  [(selected)]="page"
  [tabPosition]="position()"
  [tabAlign]="align()"
  [appearance]="look()"
  [equalHeight]="equal()"
  [style.height]="sideTabs() ? '26em' : null"
  (selectionChanging)="leaving($event)"
>
  …
</grd-property-sheet>
```

```ts
protected readonly sideTabs = computed(
  () => this.position() === 'start' || this.position() === 'end',
);
```

A page that is taller than the room scrolls inside the sheet; the tabs stay.

### Step 4: pages of the same height

Without a height, the sheet takes the height of every page, so it grows and shrinks when the tab changes. `equalHeight` keeps it as high as the highest page: all the pages are made at once and lie one over another, and only the page that is shown is drawn.

### Step 5: a page made when it is first shown

What stands between the tags of a page is made at once, with the template around the sheet. A template in `<ng-template grdPropertyPageContent>` is made when the page is first shown, and kept when it is left, so what was typed into it stays:

```html
<grd-property-page name="advanced" label="Advanced" icon="grd:key">
  <ng-template grdPropertyPageContent><app-advanced /></ng-template>
</grd-property-page>
```

```ts
@Component({
  selector: 'app-advanced',
  imports: [GrdInput],
  template: `
    <p>This page was made at {{ madeAt }}.</p>
    <grd-input label="A note that stays" [(value)]="note" />
  `,
})
export class Advanced {
  protected readonly madeAt = new Date().toLocaleTimeString();
  protected readonly note = signal('');
}
```

`destroyHidden` on the sheet takes such a page away when it is left and makes it again when it is shown.

### Step 6: a tab out of reach, and a tool

A `disabled` page has a tab that cannot be chosen, and the keys and `selectNext()` pass it by. An element with the attribute `grdSheetTools` stands at the end of the tabs, in their bar:

```html
<grd-property-page name="billing" label="Billing" disabled>
  <p>The invoices.</p>
</grd-property-page>

<!-- A tool stands upright: at a side, Help shows only its icon, so the column stays narrow. -->
<grd-button
  grdSheetTools
  label="Help"
  icon="grd:help"
  [iconOnly]="sideTabs()"
  appearance="flat"
  (pressed)="said.set('Help for the page ' + page())"
/>
```

Its icon is the question mark of the library, `grd:help`. A tool stands upright, also when the tabs stand at a side, and a column of tabs is as wide as its widest tool: the word Help would make every tab twice as wide. So at a side the button shows only its icon (`iconOnly`, bound to `sideTabs()` of step 3), and its label is then its tooltip and the name that a screen reader says.

### Step 7: a page that keeps the user

The page General has a **Save** button now. Its two fields hold what is typed; what was saved last is a signal of its own, and a computed signal says whether the two differ:

```html
<grd-stack direction="row" gap="8px" align="center">
  <grd-button
    label="Save"
    variant="primary"
    [disabled]="!generalChanged()"
    (pressed)="saveGeneral()"
  />
  <span>{{ generalChanged() ? 'Changes that are not saved' : 'Saved' }}</span>
</grd-stack>
```

```ts
/** What the page General saved last; the two fields hold what is typed. */
private readonly savedGeneral = signal({ name: 'Corner shop', open: true });
/** The page General has changes that are not saved. */
protected readonly generalChanged = computed(
  () => this.shopName() !== this.savedGeneral().name || this.open() !== this.savedGeneral().open,
);
```

Before the sheet shows another page itself (a tab, the keys, `selectNext()`, `selectPrevious()`, `select()`), it tells the page with `(selectionChanging)="leaving($event)"`, and the page can stop it:

```ts
/**
 * Before the sheet shows another page. Leaving General with changes that are not saved: the
 * move is stopped, and the user says what becomes of the changes.
 */
protected leaving(event: GrdChangingEvent<string | null>): void {
  if (event.from !== 'general' || !this.generalChanged()) return;
  // The handler cannot wait for the answer: the move is stopped now, and made after it.
  event.cancel();
  void this.box
    .question('Save the changes of the page General?', { buttons: 'yesNoCancel' })
    .closed.then((answer) => {
      // Cancel, Escape and the cross: the user stays on the page, with the changes.
      if (answer !== 'yes' && answer !== 'no') return;
      if (answer === 'yes') {
        this.saveGeneral();
      } else {
        this.shopName.set(this.savedGeneral().name);
        this.open.set(this.savedGeneral().open);
      }
      // The page that writes selected is never asked.
      this.page.set(event.to);
    });
}
```

- **The event** says the page that is shown (`from`), the page that would be shown (`to`), and who asks (`source`: `user` for a tab and the keys, `api` for the methods of the sheet). `event.cancel()` keeps the page that is shown, and its tab stays the one that is chosen.
- **The handler cannot wait.** The sheet decides as soon as the handler returns, so the move is stopped first, and the page shows the other page itself after the answer: it writes `page`, the signal of `[(selected)]`, and the sheet never asks about a page that the application writes.
- **`GrdMessageBox.question`** with the buttons `yesNoCancel` (tutorial 070) answers with the id of a button: **Yes** saves and goes on, **No** puts the saved values back and goes on, **Cancel** (and Esc, and the cross) stays on the page with the changes.

## Try it

1. **Choose Mail and press Read them.** The number on the tab goes.
2. **Press Next page a few times.** The line above the sheet says which page is shown; Billing is passed by, and after Advanced comes General again.
3. **Choose Advanced, type a note, choose another tab and come back.** The note is there, and the time when the page was made is the same.
4. **Choose `start`, then `end`, in tabPosition.** The tabs stand at the side, the sheet has a height, and Help shows only its icon; with `bottom` they stand under the page.
5. **Choose `stretch` in tabAlign and `flat` in appearance.**
6. **Turn on equalHeight and change the tab.** The sheet keeps its height.
7. **Put the focus on a tab and press the arrows, Home and End.**
8. **Change the name of the shop and choose another tab.** _Save the changes of the page General?_ **Cancel** (or Esc) stays on General with the change; **No** goes on, and the name is as it was saved; **Yes** saves it and goes on. **Save** on the page saves at once, and then nothing asks.

## The code

`src/app/app.ts`:

```ts
import { Component, computed, inject, signal } from '@angular/core';
import {
  GrdAppHeader,
  GrdButton,
  type GrdChangingEvent,
  GrdCheckbox,
  GrdInput,
  GrdMessageBox,
  type GrdOption,
  GrdPropertyPage,
  GrdPropertyPageContentTemplate,
  GrdPropertySheet,
  GrdSelect,
  type GrdSheetAppearance,
  type GrdSheetTabAlign,
  type GrdSheetTabPosition,
  GrdStack,
  GrdSwitch,
} from '@gridify/studio';

/** Options of a select whose labels are the values themselves. */
const choices = <T extends string>(values: readonly T[]): GrdOption<T>[] =>
  values.map((value) => ({ value, label: value }));

/** A page that is made when it is first shown: it shows when it was made, and keeps what is typed. */
@Component({
  selector: 'app-advanced',
  imports: [GrdInput],
  template: `
    <p>This page was made at {{ madeAt }}.</p>
    <grd-input label="A note that stays" [(value)]="note" />
  `,
})
export class Advanced {
  protected readonly madeAt = new Date().toLocaleTimeString();
  protected readonly note = signal('');
}

@Component({
  selector: 'app-root',
  imports: [
    Advanced,
    GrdAppHeader,
    GrdButton,
    GrdCheckbox,
    GrdInput,
    GrdPropertyPage,
    GrdPropertyPageContentTemplate,
    GrdPropertySheet,
    GrdSelect,
    GrdStack,
    GrdSwitch,
  ],
  template: `
    <grd-app-header
      productName="Pages with tabs"
      subtitle="the property sheet"
      icon="grd:logo"
      preferences="theme density"
    />
    <main>
      <grd-stack class="page" gap="24px">
        <p>
          A property sheet shows one page at a time, with a tab for every page: the settings of an
          application, a form in parts, the properties of a thing.
        </p>

        <grd-stack direction="row" align="last-baseline" wrap>
          <grd-select
            label="tabPosition"
            [options]="positions"
            [(value)]="position"
            style="width: 9em"
          />
          <grd-select label="tabAlign" [options]="aligns" [(value)]="align" style="width: 9em" />
          <grd-select label="appearance" [options]="looks" [(value)]="look" style="width: 9em" />
          <grd-switch label="equalHeight" [(checked)]="equal" />
        </grd-stack>

        <grd-stack direction="row" gap="8px" align="center" wrap>
          <grd-button label="Previous page" (pressed)="sheet.selectPrevious()" />
          <grd-button label="Next page" (pressed)="sheet.selectNext()" />
          <span>The page that is shown: {{ page() }}</span>
        </grd-stack>

        <grd-property-sheet
          #sheet
          ariaLabel="Settings"
          [(selected)]="page"
          [tabPosition]="position()"
          [tabAlign]="align()"
          [appearance]="look()"
          [equalHeight]="equal()"
          [style.height]="sideTabs() ? '26em' : null"
          (selectionChanging)="leaving($event)"
        >
          <grd-property-page name="general" label="General" icon="grd:tool">
            <grd-input label="The name of the shop" [(value)]="shopName" />
            <grd-checkbox label="The shop is open" [(checked)]="open" />
            <grd-stack direction="row" gap="8px" align="center">
              <grd-button
                label="Save"
                variant="primary"
                [disabled]="!generalChanged()"
                (pressed)="saveGeneral()"
              />
              <span>{{ generalChanged() ? 'Changes that are not saved' : 'Saved' }}</span>
            </grd-stack>
          </grd-property-page>

          <grd-property-page
            name="mail"
            label="Mail"
            icon="grd:document"
            [badge]="unread() || null"
          >
            <grd-stack align="start">
              <p>{{ unread() }} messages that you have not read yet.</p>
              <grd-button label="Read them" (pressed)="unread.set(0)" />
            </grd-stack>
          </grd-property-page>

          <grd-property-page
            name="security"
            label="Security"
            icon="grd:lock"
            tooltip="Passwords and sessions"
          >
            <grd-checkbox label="Ask for a code from the phone" />
            <grd-checkbox label="Sign out after an hour of nothing" />
            <grd-checkbox label="Tell me about a new sign-in" />
          </grd-property-page>

          <grd-property-page name="advanced" label="Advanced" icon="grd:key">
            <ng-template grdPropertyPageContent><app-advanced /></ng-template>
          </grd-property-page>

          <grd-property-page name="billing" label="Billing" disabled>
            <p>The invoices.</p>
          </grd-property-page>

          <!-- A tool stands upright: at a side, Help shows only its icon, so the column stays narrow. -->
          <grd-button
            grdSheetTools
            label="Help"
            icon="grd:help"
            [iconOnly]="sideTabs()"
            appearance="flat"
            (pressed)="said.set('Help for the page ' + page())"
          />
        </grd-property-sheet>

        <p aria-live="polite">{{ said() }}</p>
      </grd-stack>
    </main>
  `,
})
export class App {
  private readonly box = inject(GrdMessageBox);

  /** The name of the page that is shown: the tabs write it, and the page can write it too. */
  protected readonly page = signal<string | null>('general');

  protected readonly shopName = signal('Corner shop');
  protected readonly open = signal(true);
  /** What the page General saved last; the two fields hold what is typed. */
  private readonly savedGeneral = signal({ name: 'Corner shop', open: true });
  /** The page General has changes that are not saved. */
  protected readonly generalChanged = computed(
    () => this.shopName() !== this.savedGeneral().name || this.open() !== this.savedGeneral().open,
  );
  protected readonly unread = signal(3);
  /** What the page was told last. */
  protected readonly said = signal('');

  // The look of the sheet, chosen in the selects.
  protected readonly position = signal<GrdSheetTabPosition | null>('top');
  protected readonly align = signal<GrdSheetTabAlign | null>('start');
  protected readonly look = signal<GrdSheetAppearance | null>('outlined');
  protected readonly equal = signal(false);
  /**
   * A column of tabs at the side takes the height that the sheet has: the sheet gets one. Help
   * shows only its icon there.
   */
  protected readonly sideTabs = computed(
    () => this.position() === 'start' || this.position() === 'end',
  );

  protected readonly positions = choices<GrdSheetTabPosition>(['top', 'bottom', 'start', 'end']);
  protected readonly aligns = choices<GrdSheetTabAlign>(['start', 'center', 'end', 'stretch']);
  protected readonly looks = choices<GrdSheetAppearance>(['outlined', 'flat']);

  protected saveGeneral(): void {
    this.savedGeneral.set({ name: this.shopName(), open: this.open() });
  }

  /**
   * Before the sheet shows another page. Leaving General with changes that are not saved: the
   * move is stopped, and the user says what becomes of the changes.
   */
  protected leaving(event: GrdChangingEvent<string | null>): void {
    if (event.from !== 'general' || !this.generalChanged()) return;
    // The handler cannot wait for the answer: the move is stopped now, and made after it.
    event.cancel();
    void this.box
      .question('Save the changes of the page General?', { buttons: 'yesNoCancel' })
      .closed.then((answer) => {
        // Cancel, Escape and the cross: the user stays on the page, with the changes.
        if (answer !== 'yes' && answer !== 'no') return;
        if (answer === 'yes') {
          this.saveGeneral();
        } else {
          this.shopName.set(this.savedGeneral().name);
          this.open.set(this.savedGeneral().open);
        }
        // The page that writes selected is never asked.
        this.page.set(event.to);
      });
  }
}
```

`src/styles.scss` is the one of 141.

## How it fits together

- **One page at a time.** The tabs follow the pattern of WAI-ARIA tabs: the row is a `tablist`, a tab is a `tab` with `aria-selected`, and a page is a `tabpanel` named by its tab. The row has one stop for the Tab key, the tab that is chosen.
- **The name is the model.** `selected` holds the name of a page. When that page cannot be shown (it does not exist, is disabled or hidden), the first page that can be shown is, and `selected` is not corrected: a page that comes later is shown when it is the one that was asked for.
- **Three kinds of content.** What stands between the tags (made at once), a template (made when the page is first shown, and kept), and a component (147). `equalHeight` makes them all at once.
- **A change that can be stopped.** `selectionChanging` comes before the sheet shows another page itself, not when the application writes `selected`; a cancelled change keeps the page and the focus on its tab, `select()` gives `false` and `selectNext()`, `selectPrevious()` `null`.
- **The defaults.** `GrdControlDefaults.sheetTabPosition` (`top`) and `sheetAppearance` (`outlined`) are the look of every sheet that sets none.

## What you get without writing any of it

- **The tabs**: the bar, the tab that is chosen merging with its page and its accent bar, the icons, the badges, the tooltips, and the arrows of a row that does not fit.
- **The keys**: the arrows, Home and End, the pages that cannot be chosen passed by, right-to-left text turned round.
- **The height**: a sheet as high as its page, as its highest page, or as its place, with one scrollbar for the pages.
- **The theme**: the colours and the sizes of every theme and density, with variables (`--grd-sheet-*`) for one sheet or for all.

## Build it from 141

The quick way: `npm run tutorial:eject 146 path/to/new-folder` in the root of the repository writes this tutorial into a new folder as an Angular project of its own (see [Make a tutorial a project of its own](../README.md#make-a-tutorial-a-project-of-its-own)). By hand:

1. Make the application of 141 (see [Build it yourself from scratch](../141-columns-and-rows/README.md#build-it-yourself-from-scratch)), or eject 141.
2. Replace `src/app/app.ts` with the code above.
3. Run it:

   ```
   ng serve
   ```
