# 144 – Cards

This tutorial shows how to put a part of a page into a card: a frame around a header and a body. You will learn how to:

- give a card a heading and a line of description (`grd-card`, `heading`, `description`);
- put a mark into the header, buttons at its end and a footer under the body (`grd-card-header`, `grd-card-actions`, `grd-card-footer`);
- put the header at the side of the body (`orientation="vertical"`, `headerSize`), and choose the padding of the body (`bodyPadding`);
- choose the look of a card (`appearance`: `filled`, `outlined`, `flat`; `rule`);
- make a look the default of every card (`GrdControlDefaults`).

The tutorial is from the series about the layout of a page (141–149); it is the application of 141 with another page.

```
npm run tutorial 144
```

In the root of the repository: one `npm i` there is enough for all the tutorials, and every tutorial has an address of its own (see [the tutorials](../README.md)).

Open http://localhost:30144 and choose **outlined** at the top: every card that does not set its look takes it.

## Step by step

The application of 141 (or one made by `npm run tutorial:eject 141 path/to/new-folder` in the root of the repository): the same `src/styles.scss`, a new `src/app/app.ts`.

### Step 1: a card

`grd-card` draws a header with the heading and the description, a rule under it, and the body: everything between the tags that is not in a slot. The input is not called `title` on purpose: an attribute `title` on a tag is also a tooltip of the browser:

```html
<grd-card heading="Storage" description="4.2 GB of 10 GB" style="flex: 1 1 18em">
  <grd-progress-bar label="Used" [value]="42" showValue />
</grd-card>
```

A card is a block of the width of its place; its width and height are the CSS of the page. Here two cards stand in a row of 141 that wraps (`grd-stack`), each growing from 18em. A screen reader reads the card as a group named by its heading and described by its description.

### Step 2: the slots

A slot is an attribute on an element between the tags. `grd-card-header` puts it into the header after the texts, `grd-card-actions` at the end of the header, and `grd-card-footer` under the body, with a rule above it:

```html
<grd-card heading="Profile" description="How the others see you" style="flex: 1 1 18em">
  <grd-badge grd-card-header variant="success" dot>Verified</grd-badge>
  <grd-button
    grd-card-actions
    label="Edit"
    appearance="flat"
    (pressed)="said.set('Edit the profile')"
  />
  <grd-stack>
    <span><b>Name:</b> Jan Novak</span>
    …
  </grd-stack>
</grd-card>
```

```html
<grd-button
  grd-card-footer
  label="Get more room"
  variant="primary"
  (pressed)="said.set('More room')"
/>
```

A card that has no heading, no description and nothing in the header slots draws no header at all; the same goes for the footer.

### Step 3: the header at the side

`orientation="vertical"` puts the header at the start of the body, with a rule up and down between them; `headerSize` is its width. `bodyPadding="rows"` leaves only a little space above and below the body, because its rows bring their own space at the sides:

```html
<grd-card
  heading="Notifications"
  description="What we tell you, and how"
  orientation="vertical"
  headerSize="12em"
  bodyPadding="rows"
>
  <grd-switch label="E-mail" [reserveMessageSpace]="false" style="padding: 6px 12px" />
  …
</grd-card>
```

`bodyPadding` is `normal` from the start (a space all around), `rows`, or `none` (the content reaches the edges).

### Step 4: the look

`appearance` is the look of a card: `filled` (the whole card tinted like a header, the default), `outlined` (the colour of a panel with a tinted header) or `flat` (no frame and no fill, only the rules). `[rule]="false"` takes away the rule under the header and above the footer. The card of the help sets both itself:

```html
<grd-card heading="Help" appearance="flat" [rule]="false">
  <p>…</p>
</grd-card>
```

### Step 5: the look of every card

A card takes what it does not set itself from `GrdControlDefaults`. The select and the switch at the top write two of those defaults, and every card that does not set them follows at once:

```html
<grd-select
  label="The look of every card that sets none"
  [options]="appearances"
  [value]="defaults.cardAppearance()"
  (valueChange)="setAppearance($event)"
  style="width: 16em"
/>
<grd-switch
  label="A rule under the header"
  [checked]="defaults.cardRule()"
  (checkedChange)="defaults.cardRule.set($event)"
/>
```

The list of the looks is a part of the library (`GRD_CARD_APPEARANCES`). An application that wants another look from the start writes it once in `app.config.ts`: `provideGrdControlDefaults({ cardAppearance: 'outlined', cardBodyPadding: 'rows' })`.

## Try it

1. **Choose outlined, then flat, in the select at the top.** The profile, the storage and the notifications change; the help keeps its look.
2. **Turn off A rule under the header.** The rules of the three cards go; the help has none anyway.
3. **Make the window narrow.** The profile and the storage stand one under another.
4. **Switch the theme to a dark one in the header.** The cards take its colours.

## The code

`src/app/app.ts`:

```ts
import { Component, inject, signal } from '@angular/core';
import {
  GRD_CARD_APPEARANCES,
  GrdAppHeader,
  GrdBadge,
  GrdButton,
  GrdCard,
  type GrdCardAppearance,
  GrdControlDefaults,
  type GrdOption,
  GrdProgressBar,
  GrdSelect,
  GrdStack,
  GrdSwitch,
} from '@gridify/studio';

@Component({
  selector: 'app-root',
  imports: [
    GrdAppHeader,
    GrdBadge,
    GrdButton,
    GrdCard,
    GrdProgressBar,
    GrdSelect,
    GrdStack,
    GrdSwitch,
  ],
  template: `
    <grd-app-header
      productName="Cards"
      subtitle="a frame with a header and a body"
      icon="grd:logo"
      preferences="theme density"
    />
    <main>
      <grd-stack class="page" gap="24px">
        <p>
          A card is a frame around a header and a body, with a rule between them and a footer when
          it needs one. The cards of this page are the overview of an account.
        </p>

        <grd-stack direction="row" align="last-baseline" wrap>
          <grd-select
            label="The look of every card that sets none"
            [options]="appearances"
            [value]="defaults.cardAppearance()"
            (valueChange)="setAppearance($event)"
            style="width: 16em"
          />
          <grd-switch
            label="A rule under the header"
            [checked]="defaults.cardRule()"
            (checkedChange)="defaults.cardRule.set($event)"
          />
        </grd-stack>

        <grd-stack direction="row" gap="16px" wrap>
          <grd-card heading="Profile" description="How the others see you" style="flex: 1 1 18em">
            <grd-badge grd-card-header variant="success" dot>Verified</grd-badge>
            <grd-button
              grd-card-actions
              label="Edit"
              appearance="flat"
              (pressed)="said.set('Edit the profile')"
            />
            <grd-stack>
              <span><b>Name:</b> Jan Novak</span>
              <span><b>E-mail:</b> jan&#64;example.com</span>
              <span><b>Member since:</b> 2021</span>
            </grd-stack>
          </grd-card>

          <grd-card heading="Storage" description="4.2 GB of 10 GB" style="flex: 1 1 18em">
            <grd-progress-bar label="Used" [value]="42" showValue />
            <grd-button
              grd-card-footer
              label="Get more room"
              variant="primary"
              (pressed)="said.set('More room')"
            />
          </grd-card>
        </grd-stack>

        <grd-card
          heading="Notifications"
          description="What we tell you, and how"
          orientation="vertical"
          headerSize="12em"
          bodyPadding="rows"
        >
          @for (channel of channels; track channel) {
            <grd-switch [label]="channel" [reserveMessageSpace]="false" style="padding: 6px 12px" />
          }
        </grd-card>

        <grd-card heading="Help" appearance="flat" [rule]="false">
          <p>
            Every card of this page follows the select at the top, except this one: it sets its look
            itself.
          </p>
        </grd-card>

        <p aria-live="polite">{{ said() }}</p>
      </grd-stack>
    </main>
  `,
})
export class App {
  /** The defaults of all the controls: a card takes from here what it does not set itself. */
  protected readonly defaults = inject(GrdControlDefaults);

  protected readonly channels = ['E-mail', 'A message to the phone', 'The newsletter once a month'];
  protected readonly appearances: GrdOption<GrdCardAppearance>[] = GRD_CARD_APPEARANCES.map(
    (value) => ({ value, label: value }),
  );
  /** What the page was told last. */
  protected readonly said = signal('');

  protected setAppearance(appearance: GrdCardAppearance | null): void {
    if (appearance) this.defaults.cardAppearance.set(appearance);
  }
}
```

`src/styles.scss` is the one of 141.

## How it fits together

- **A header, a body and a footer.** The texts and the slots make the header, the slot `grd-card-footer` makes the footer, and the rest is the body. A part with nothing in it is not drawn.
- **The size is the page's.** A card cuts its content at its round corners, and in a row or a grid with less room than the content needs it keeps the height of its content (the page scrolls) instead of shrinking.
- **A group with a name.** The card is a `group` named by its heading (`aria-labelledby`) and described by its description (`aria-describedby`); it takes no focus of its own.
- **Where a setting comes from.** The input of the card, if it has one; otherwise the default of `GrdControlDefaults` (`cardOrientation`, `cardAppearance`, `cardRule`, `cardBodyPadding`, `cardHeaderSize`). A value that is not one of the choices counts as not set.

## What you get without writing any of it

- **The panel of an application**: the header, the rules, the slots and the three looks, written once, instead of the CSS of every panel.
- **The theme**: the colours, the corners and the paddings of every theme and density, with variables (`--grd-card-*`) for one card or for all.
- **Accessibility**: the group, its name and its description.

## Build it from 141

The quick way: `npm run tutorial:eject 144 path/to/new-folder` in the root of the repository writes this tutorial into a new folder as an Angular project of its own (see [Make a tutorial a project of its own](../README.md#make-a-tutorial-a-project-of-its-own)). By hand:

1. Make the application of 141 (see [Build it yourself from scratch](../141-columns-and-rows/README.md#build-it-yourself-from-scratch)), or eject 141.
2. Replace `src/app/app.ts` with the code above.
3. Run it:

   ```
   ng serve
   ```
