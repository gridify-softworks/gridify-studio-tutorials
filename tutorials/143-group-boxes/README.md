# 143 – Group boxes

This tutorial shows how to put the fields that belong together into a frame with a title. You will learn how to:

- frame a group of fields with a title and an icon (`grd-group-box`, `heading`, `icon`);
- choose the look of the title (`legendStyle`, `pill` or `plain`), for one box or for every box (`GrdControlDefaults`);
- take the fields of a box out of reach while they are not needed (`disabled`);
- lay the content out in two columns, with a gap of its own (`--grd-group-box-columns`, `gap`);
- stop a box from lighting up under the pointer (`hover`), and make the frames of a row equally high (`fill`).

The tutorial is from the series about the layout of a page (141–149); it is the application of 141 with another page.

```
npm run tutorial 143
```

In the root of the repository: one `npm i` there is enough for all the tutorials, and every tutorial has an address of its own (see [the tutorials](../README.md)).

Open http://localhost:30143 and tick **Deliver to another address**: the box of the delivery address comes into reach.

## Step by step

The application of 141 (or one made by `npm run tutorial:eject 141 path/to/new-folder` in the root of the repository): the same `src/styles.scss`, a new `src/app/app.ts`.

### Step 1: a box with a title

`grd-group-box` is a frame around its content, and `heading` is the title that sits on the line of the frame. The input is not called `title` on purpose: an attribute `title` on a tag is also a tooltip of the browser. `icon` stands before the title, a key of the icon registry, a text or an emoji:

```html
<grd-group-box heading="Customer" icon="grd:user" style="flex: 1 1 22em">
  <grd-input label="Name" [(value)]="name" required />
  <grd-input label="E-mail" type="email" [(value)]="email" />
  <grd-checkbox label="Deliver to another address" [(checked)]="otherAddress" />
</grd-group-box>
```

Inside, the box is a real `fieldset` with a `legend`: the browser cuts the line of the frame behind the title, whatever stands behind the box, and a screen reader reads the group with its name. The content is a grid of one column, so the fields stand one under another. A field keeps a line under it for its message, and that line parts it from the next field, so the box puts no gap of its own between the rows.

Two boxes stand side by side in a row of 141 (`grd-stack`), each growing from 22em; on a narrow window the row wraps and they stand one under another.

### Step 2: the look of the title

The title is a capsule with a frame of its own (`legendStyle="pill"`, the default), or the text alone on the line (`plain`, the classic group box):

```html
<grd-group-box
  heading="Delivery address"
  legendStyle="plain"
  [disabled]="!otherAddress()"
  [fill]="sameHeight()"
  style="flex: 1 1 22em"
>
  <grd-input label="Street" [(value)]="street" />
  …
</grd-group-box>
```

A box that sets no `legendStyle` takes the default of `GrdControlDefaults`. The select at the top of the page writes it, and every such box follows at once; the delivery address keeps its own:

```ts
protected setLegendStyle(style: GrdGroupBoxLegendStyle | null): void {
  if (style) this.defaults.groupBoxLegendStyle.set(style);
}
```

### Step 3: out of reach

`disabled` dims the box and takes its content out of reach: no click, no Tab, and a screen reader does not reach it either (`inert`). The title stays. Here the box of the delivery address is disabled until the customer ticks **Deliver to another address**.

It is not the `disabled` of a form: the fields keep their own state, so a field of an Angular form is still enabled and its value is still sent. A control that must not be sent has to be disabled on its own.

### Step 4: two columns and a gap of its own

The content of a box is one column; `--grd-group-box-columns` gives it more. The options are check boxes that keep no room under them for a message, so the box puts a gap of its own between them:

```html
<grd-group-box
  heading="Options"
  icon="grd:tool"
  gap="8px"
  [fill]="sameHeight()"
  style="flex: 1 1 22em; --grd-group-box-columns: repeat(2, minmax(0, 1fr))"
>
  <grd-checkbox label="Gift wrap" [reserveMessageSpace]="false" />
  <grd-checkbox label="Insurance" [reserveMessageSpace]="false" />
  …
</grd-group-box>
```

`gap` is `auto` from the start: no gap between the rows of fields that keep room for their message, and the gap of the density between the columns. A length (`8px`, `0.5em`) is the gap between the rows and the columns. A row of its own inside a box is an element of the page, here a row of the post code and the city.

### Step 5: the pointer and the height

A frame lights up a little toward the accent while the pointer is over the box. `[hover]="false"` stops it for one box, the note; the default `groupBoxHover` stops it for all.

A box is as high as its content. `fill` makes the frame take the whole height that the page gives the box: in a row, the frames of the two boxes are then equally high. The switch at the top turns it on for all four boxes:

```html
<grd-switch label="Frames of the same height" [(checked)]="sameHeight" />
```

## Try it

1. **Tick Deliver to another address.** The box of the delivery address is no longer dimmed, and Tab reaches its fields.
2. **Choose plain in the select at the top.** Every title becomes the text on the line; the delivery address had it already.
3. **Turn on Frames of the same height.** The frame of the delivery address is as high as the customer, and the note as high as the options.
4. **Move the pointer over the boxes.** The frames light up, except the frame of the note.
5. **Make the window narrow.** The boxes stand one under another.
6. **Switch the theme and the density in the header.**

## The code

`src/app/app.ts`:

```ts
import { Component, inject, signal } from '@angular/core';
import {
  GrdAppHeader,
  GrdButton,
  GrdCheckbox,
  GrdControlDefaults,
  GrdGroupBox,
  type GrdGroupBoxLegendStyle,
  GrdInput,
  type GrdOption,
  GrdSelect,
  GrdStack,
  GrdSwitch,
  GrdTextarea,
} from '@gridify/studio';

@Component({
  selector: 'app-root',
  imports: [
    GrdAppHeader,
    GrdButton,
    GrdCheckbox,
    GrdGroupBox,
    GrdInput,
    GrdSelect,
    GrdStack,
    GrdSwitch,
    GrdTextarea,
  ],
  template: `
    <grd-app-header
      productName="Group boxes"
      subtitle="frames around the fields that belong together"
      icon="grd:logo"
      preferences="theme density"
    />
    <main>
      <grd-stack class="page" gap="24px">
        <p>
          A group box is a frame with a title around the fields that belong together. The title sits
          on the line of the frame, and a screen reader reads it as the name of the group.
        </p>

        <grd-stack direction="row" align="last-baseline" wrap>
          <grd-select
            label="The title of every box that sets none"
            [options]="legendStyles"
            [value]="defaults.groupBoxLegendStyle()"
            (valueChange)="setLegendStyle($event)"
            style="width: 16em"
          />
          <grd-switch label="Frames of the same height" [(checked)]="sameHeight" />
        </grd-stack>

        <grd-stack direction="row" gap="16px" wrap>
          <grd-group-box
            heading="Customer"
            icon="grd:user"
            [fill]="sameHeight()"
            style="flex: 1 1 22em"
          >
            <grd-input label="Name" [(value)]="name" required />
            <grd-input label="E-mail" type="email" [(value)]="email" />
            <grd-checkbox label="Deliver to another address" [(checked)]="otherAddress" />
          </grd-group-box>

          <grd-group-box
            heading="Delivery address"
            legendStyle="plain"
            [disabled]="!otherAddress()"
            [fill]="sameHeight()"
            style="flex: 1 1 22em"
          >
            <grd-input label="Street" [(value)]="street" />
            <grd-stack direction="row" wrap>
              <grd-input label="Post code" [(value)]="postCode" style="flex: 1 1 6em" />
              <grd-input label="City" [(value)]="city" style="flex: 2 1 10em" />
            </grd-stack>
          </grd-group-box>
        </grd-stack>

        <grd-stack direction="row" gap="16px" wrap>
          <grd-group-box
            heading="Options"
            icon="grd:tool"
            gap="8px"
            [fill]="sameHeight()"
            style="flex: 1 1 22em; --grd-group-box-columns: repeat(2, minmax(0, 1fr))"
          >
            @for (option of options; track option) {
              <grd-checkbox [label]="option" [reserveMessageSpace]="false" />
            }
          </grd-group-box>

          <grd-group-box
            heading="A note"
            [hover]="false"
            [fill]="sameHeight()"
            style="flex: 1 1 22em"
          >
            <grd-textarea label="For the courier" [rows]="3" [(value)]="note" />
          </grd-group-box>
        </grd-stack>

        <grd-stack direction="row" gap="8px" align="center">
          <grd-button label="Order" variant="primary" (pressed)="order()" />
          <span aria-live="polite">{{ said() }}</span>
        </grd-stack>
      </grd-stack>
    </main>
  `,
})
export class App {
  /** The defaults of all the controls: a box takes from here what it does not set itself. */
  protected readonly defaults = inject(GrdControlDefaults);

  protected readonly name = signal('');
  protected readonly email = signal('');
  protected readonly otherAddress = signal(false);
  protected readonly street = signal('');
  protected readonly postCode = signal('');
  protected readonly city = signal('');
  protected readonly note = signal('');
  protected readonly sameHeight = signal(false);
  /** What the page was told last. */
  protected readonly said = signal('');

  protected readonly options = ['Gift wrap', 'Insurance', 'Invoice by e-mail', 'Leave at the door'];
  protected readonly legendStyles: GrdOption<GrdGroupBoxLegendStyle>[] = [
    { value: 'pill', label: 'pill, a capsule' },
    { value: 'plain', label: 'plain, the text' },
  ];

  protected setLegendStyle(style: GrdGroupBoxLegendStyle | null): void {
    if (style) this.defaults.groupBoxLegendStyle.set(style);
  }

  protected order(): void {
    const to = this.otherAddress()
      ? `${this.street()}, ${this.city()}`
      : 'the address of the customer';
    this.said.set(`The order would go to ${to}.`);
  }
}
```

`src/styles.scss` is the one of 141.

## How it fits together

- **A fieldset with a legend.** The box is the group of the browser, so the line of the frame stops at the title by itself, and the title is the name of the group. The icon is decoration: the name is always the heading.
- **The gap knows the fields.** A field keeps a line under it for its message; `auto` puts no gap between such rows, because the line already parts them. Fields side by side keep the gap of the density between them.
- **Disabled is a look and a reach.** The box takes its content out of reach (`inert`) and shows it; it does not change the state of the fields.
- **Where a setting comes from.** The input of the box, if it has one; otherwise the default of `GrdControlDefaults` (`groupBoxLegendStyle`, `groupBoxGap`, `groupBoxHover`). A value that is not one of the choices counts as not set.

## What you get without writing any of it

- **The title on the frame**: the line cut behind it whatever stands behind the box, in a capsule or as plain text, in capitals or as it is written (`--grd-group-box-legend-transform`).
- **Accessibility**: the group and its name for a screen reader, and a disabled box that the keyboard and a screen reader do not reach.
- **The look of the theme**: the frame, the corners, the paddings and the light under the pointer, in every theme and density, with variables (`--grd-group-box-*`) for one box or for all.

## Build it from 141

The quick way: `npm run tutorial:eject 143 path/to/new-folder` in the root of the repository writes this tutorial into a new folder as an Angular project of its own (see [Make a tutorial a project of its own](../README.md#make-a-tutorial-a-project-of-its-own)). By hand:

1. Make the application of 141 (see [Build it yourself from scratch](../141-columns-and-rows/README.md#build-it-yourself-from-scratch)), or eject 141.
2. Replace `src/app/app.ts` with the code above.
3. Run it:

   ```
   ng serve
   ```
