# 145 – Expanders and accordions

This tutorial shows how to let the user open and close the parts of a page. You will learn how to:

- give a part a header that opens and closes it (`grd-expander`, `heading`, `description`, `icon`);
- put expanders that belong together into a group, with one or more open at a time (`grd-accordion`, `multiple`, `layout`);
- open and close all of them from the code (`expandAll()`, `collapseAll()`), and keep one closed for good (`disabled`);
- open an expander from the code and know whether it is open (`[(expanded)]`);
- make a heavy part only when it is first opened, and keep it or take it away when it closes (`grdExpanderContent`, `keepContent`).

The tutorial is from the series about the layout of a page (141–149); it is the application of 141 with another page.

```
npm run tutorial 145
```

In the root of the repository: one `npm i` there is enough for all the tutorials, and every tutorial has an address of its own (see [the tutorials](../README.md)).

Open http://localhost:30145 and open two questions one after another: the first one closes.

## Step by step

The application of 141 (or one made by `npm run tutorial:eject 141 path/to/new-folder` in the root of the repository): the same `src/styles.scss`, a new `src/app/app.ts`.

### Step 1: questions in an accordion

`grd-expander` is a header and the part under it; the header opens and closes the part. `grd-accordion` around expanders makes them one group: by default one card with lines between the items, and only one item open at a time, so opening a question closes the one that was open:

```html
<grd-accordion ariaLabel="Questions">
  <grd-expander heading="How do I change my password?">On the page of your profile: …</grd-expander>
  <grd-expander heading="Can I have two accounts?">Yes, each with an e-mail …</grd-expander>
  …
</grd-accordion>
```

The page makes the four expanders with `@for` from a list of the questions and their answers (see [The code](#the-code)).

The header is a button inside a heading, so Enter and Space open and close it, and the arrow keys, Home and End move between the headers of the accordion. `ariaLabel` is the name of the group for a screen reader.

### Step 2: settings, more than one open

`multiple` lets more items be open at once, and `layout="separated"` gives every item a card of its own. `description` is a lighter second line under the heading, and `icon` stands before it:

```html
<grd-accordion #settings ariaLabel="Settings" layout="separated" multiple>
  <grd-expander heading="Display" description="Sizes and colours" icon="grd:eye">
    <grd-checkbox label="Large text" />
    <grd-checkbox label="Show the pictures" [checked]="true" />
  </grd-expander>
  …
  <grd-expander
    heading="Billing"
    description="Only for the administrators"
    icon="grd:document"
    disabled
  >
    <p>The invoices of the account.</p>
  </grd-expander>
</grd-accordion>
```

A `disabled` item can be neither opened nor closed by the user, and the arrow keys skip it.

### Step 3: open all, close all

`#settings` is a template reference: in the template it is the accordion itself, so the buttons call its methods:

```html
<grd-button label="Open all" (pressed)="settings.expandAll()" />
<grd-button label="Close all" (pressed)="settings.collapseAll()" />
```

`expandAll()` works only with `multiple`. Both leave a disabled item as it is, so Billing stays closed.

### Step 4: one expander, opened by the code

An expander on its own keeps its state itself. `[(expanded)]` binds it to a signal of the page in both directions: the page knows whether it is open, and the page can open it:

```html
<grd-expander
  heading="The log"
  description="Made when it is first opened"
  appearance="plain"
  chevronAt="start"
  [keepContent]="keepLog()"
  [(expanded)]="logOpen"
>
  <ng-template grdExpanderContent><app-log /></ng-template>
</grd-expander>
```

```html
<grd-button label="Open the log" (pressed)="logOpen.set(true)" />
<p>The log is {{ logOpen() ? 'open' : 'closed' }}.</p>
```

`appearance="plain"` is a title with a line under it instead of a card (`boxed`, the default), and `chevronAt="start"` puts the arrow before the title.

### Step 5: made when it is first opened

What stands between the tags of an expander is made at once, with the page, and only hidden while the expander is closed. What stands in `<ng-template grdExpanderContent>` is made when the expander is first opened: the place for something heavy. The log shows when it was made:

```ts
@Component({
  selector: 'app-log',
  template: `<p>The log was made at {{ madeAt }}. Close the expander and open it again.</p>`,
})
export class Log {
  protected readonly madeAt = new Date().toLocaleTimeString();
}
```

`keepContent` is `true` from the start: the log stays when the expander closes, and opening it again shows the same time. With `false` it is taken away when the closing ends, and made again at the next opening, with a new time.

## Try it

1. **Open two questions one after another.** The first one closes. Press the arrow keys on a header: the focus moves to the next question.
2. **Press Open all.** Display, Notifications and Privacy open; Billing stays closed. **Close all** closes them.
3. **Press Open the log.** The expander opens and the line above it says _The log is open_. Close the log and open it again: the time is the same.
4. **Turn off Keep the log when it closes**, close the log, wait a moment and open it again: the time is new.
5. **Switch the theme and the density in the header.**

## The code

`src/app/app.ts`:

```ts
import { Component, signal } from '@angular/core';
import {
  GrdAccordion,
  GrdAppHeader,
  GrdButton,
  GrdCheckbox,
  GrdExpander,
  GrdExpanderContentTemplate,
  GrdStack,
  GrdSwitch,
} from '@gridify/studio';

/** Something that takes a moment to make: it shows when it was made. */
@Component({
  selector: 'app-log',
  template: `<p>The log was made at {{ madeAt }}. Close the expander and open it again.</p>`,
})
export class Log {
  protected readonly madeAt = new Date().toLocaleTimeString();
}

@Component({
  selector: 'app-root',
  imports: [
    GrdAccordion,
    GrdAppHeader,
    GrdButton,
    GrdCheckbox,
    GrdExpander,
    GrdExpanderContentTemplate,
    GrdStack,
    GrdSwitch,
    Log,
  ],
  template: `
    <grd-app-header
      productName="Expanders and accordions"
      subtitle="parts that open and close"
      icon="grd:logo"
      preferences="theme density"
    />
    <main>
      <grd-stack class="page" gap="24px">
        <p>
          An expander is a header that opens and closes the part under it. An accordion is a group
          of expanders that belong together.
        </p>

        <grd-stack style="max-width: 44em">
          <h2>Questions</h2>
          <grd-accordion ariaLabel="Questions">
            @for (faq of faqs; track faq.question) {
              <grd-expander [heading]="faq.question">{{ faq.answer }}</grd-expander>
            }
          </grd-accordion>
        </grd-stack>

        <grd-stack style="max-width: 44em">
          <h2>Settings</h2>
          <grd-stack direction="row" gap="8px">
            <grd-button label="Open all" (pressed)="settings.expandAll()" />
            <grd-button label="Close all" (pressed)="settings.collapseAll()" />
          </grd-stack>
          <grd-accordion #settings ariaLabel="Settings" layout="separated" multiple>
            <grd-expander heading="Display" description="Sizes and colours" icon="grd:eye">
              <grd-checkbox label="Large text" />
              <grd-checkbox label="Show the pictures" [checked]="true" />
            </grd-expander>
            <grd-expander heading="Notifications" description="What we tell you" icon="grd:alert">
              <grd-switch label="E-mail" />
              <grd-switch label="A message to the phone" />
            </grd-expander>
            <grd-expander heading="Privacy" description="Who sees what" icon="grd:lock">
              <grd-checkbox label="Others may find me by my e-mail" />
            </grd-expander>
            <grd-expander
              heading="Billing"
              description="Only for the administrators"
              icon="grd:document"
              disabled
            >
              <p>The invoices of the account.</p>
            </grd-expander>
          </grd-accordion>
        </grd-stack>

        <grd-stack style="max-width: 44em">
          <h2>One expander</h2>
          <grd-stack direction="row" gap="8px" align="last-baseline" wrap>
            <grd-button label="Open the log" (pressed)="logOpen.set(true)" />
            <grd-switch label="Keep the log when it closes" [(checked)]="keepLog" />
          </grd-stack>
          <p>The log is {{ logOpen() ? 'open' : 'closed' }}.</p>
          <grd-expander
            heading="The log"
            description="Made when it is first opened"
            appearance="plain"
            chevronAt="start"
            [keepContent]="keepLog()"
            [(expanded)]="logOpen"
          >
            <ng-template grdExpanderContent><app-log /></ng-template>
          </grd-expander>
        </grd-stack>
      </grd-stack>
    </main>
  `,
})
export class App {
  protected readonly faqs = [
    {
      question: 'How do I change my password?',
      answer: 'On the page of your profile: the old password, then the new one twice.',
    },
    {
      question: 'Can I have two accounts?',
      answer: 'Yes, each with an e-mail address of its own.',
    },
    {
      question: 'Where are my invoices?',
      answer: 'In Settings, under Billing, for the administrators.',
    },
    {
      question: 'How do I close the account?',
      answer: 'Write to us, and we close it within a day.',
    },
  ];

  /** Whether the log is open: the expander writes it, and the page can write it too. */
  protected readonly logOpen = signal(false);
  protected readonly keepLog = signal(true);
}
```

`src/styles.scss` is the one of 141.

## How it fits together

- **A button in a heading.** The header is one `<button>` (`aria-expanded`, `aria-controls`) inside an element with the role `heading` (`level`, 3 by default); the part is a `region` named by the header, hidden and out of reach (`inert`) while it is closed.
- **The accordion decides.** Its look (`layout`) and whether one or more items may be open (`multiple`); an expander inside it takes the look of the accordion. Only the expanders that stand directly in the accordion belong to it.
- **Two kinds of content.** Between the tags: made with the page, only hidden. In `grdExpanderContent`: made at the first opening, and kept or taken away by `keepContent`.
- **The defaults.** `GrdControlDefaults.expanderAppearance` (`boxed`) and `accordionLayout` (`joined`) are the looks of every expander and accordion that sets none.

## What you get without writing any of it

- **The motion**: the part grows and the arrow turns, and both stand still for a user who asked for less motion.
- **The keys**: Enter and Space on a header, the arrows, Home and End between the headers of an accordion, the disabled items skipped.
- **Accessibility**: the heading, the button with its state, the region with its name.
- **The theme**: the cards, the lines and the accent of the item that is open, in every theme and density.

## Build it from 141

The quick way: `npm run tutorial:eject 145 path/to/new-folder` in the root of the repository writes this tutorial into a new folder as an Angular project of its own (see [Make a tutorial a project of its own](../README.md#make-a-tutorial-a-project-of-its-own)). By hand:

1. Make the application of 141 (see [Build it yourself from scratch](../141-columns-and-rows/README.md#build-it-yourself-from-scratch)), or eject 141.
2. Replace `src/app/app.ts` with the code above.
3. Run it:

   ```
   ng serve
   ```
