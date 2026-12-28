# 183 – A property grid

This tutorial edits the shelf labels of a shop in a property grid (`grd-property-grid`), as the properties of an object are edited in an IDE: a row for every property, its name on the left and an editor for its value on the right. You will learn how to:

- describe the properties as data: their kinds of editors, categories, units, limits and descriptions (`GrdProperty`);
- give the grid the values, and keep the values that it gives back (`[values]`, `(valuesChange)`);
- build the properties again when a value changes: a property that can be changed only now and then (`disabled`);
- show a changed value in bold, against the default of its property (`defaultValue`);
- order the properties by category, by name or as declared, from the toolbar or from the page (`[(view)]`);
- keep every change that the user makes, and take it back (`(propertyChanged)`, `GrdPropertyChange`);
- set a default for every property grid of the application (`provideGrdControlDefaults`).

```
npm run tutorial 183
```

In the root of the repository: one `npm i` there is enough for all the tutorials, and every tutorial has an address of its own (see [the tutorials](../README.md)).

Open http://localhost:30183 and change the price of the coffee.

## Step by step

The application of 150 (or one made by `npm run tutorial:eject 150 path/to/new-folder` in the root of the repository): the same `src/styles.scss`, the labels in `src/app/label.ts`, a new `src/app/app.ts`, and a default in `src/app/app.config.ts`.

### Step 1: the properties as data

`src/app/label.ts` describes a shelf label: what can be set on it, and the two labels of the shop with their values.

```ts
import type { GrdOption, GrdProperty } from '@gridify/studio';

/** The values of a shelf label, by the ids of its properties. A value that is not here is the default. */
export type LabelValues = Record<string, unknown>;

/** A shelf label of the shop: its name in the list and its values. */
export interface ShelfLabel {
  id: string;
  title: string;
  values: LabelValues;
}

const ALIGNMENTS: GrdOption<string>[] = [
  { value: 'left', label: 'Left' },
  { value: 'center', label: 'Center' },
  { value: 'right', label: 'Right' },
];

const PAPERS: GrdOption<string>[] = [
  { value: 'sheet', label: 'A4 sheet, 24 labels' },
  { value: 'roll', label: 'Roll, one by one' },
];

/**
 * The properties of a shelf label, built from its values: the sale price can be changed only
 * while the label is on sale. The grid shows them in this order in the view "declared", and the
 * categories in the order of their first property.
 */
export function labelProperties(values: LabelValues): GrdProperty[] {
  const onSale = values['onSale'] === true;
  return [
    {
      id: 'name',
      label: 'Name',
      category: 'Product',
      description: 'The name of the product: the first line of the label.',
    },
    {
      id: 'price',
      label: 'Price',
      category: 'Product',
      kind: 'number',
      min: 0,
      max: 999,
      step: 0.1,
      decimals: 2,
      unit: '€',
      description: 'The price of one package.',
    },
    {
      id: 'weight',
      label: 'Weight',
      category: 'Product',
      kind: 'number',
      min: 1,
      max: 5000,
      unit: 'g',
      description: 'What one package holds. The label works out the price of a kilogram from it.',
    },
    {
      id: 'code',
      label: 'Barcode',
      category: 'Product',
      kind: 'readonly',
      description: 'The barcode comes from the warehouse, and cannot be changed here.',
    },
    {
      id: 'onSale',
      label: 'On sale',
      category: 'Sale',
      kind: 'boolean',
      defaultValue: false,
      description: 'A red band across the label, with the sale price.',
    },
    {
      id: 'salePrice',
      label: 'Sale price',
      category: 'Sale',
      kind: 'number',
      min: 0,
      max: 999,
      step: 0.1,
      decimals: 2,
      unit: '€',
      disabled: !onSale,
      placeholder: 'the price',
      description: 'The price while the product is on sale. Tick On sale to change it.',
    },
    {
      id: 'background',
      label: 'Background',
      category: 'Look',
      kind: 'color',
      defaultValue: '#fff8e1',
      description: 'The color of the paper of the label.',
    },
    {
      id: 'color',
      label: 'Text color',
      category: 'Look',
      kind: 'color',
      defaultValue: '#3e2723',
      description: 'The color of the text.',
    },
    {
      id: 'fontSize',
      label: 'Font size',
      category: 'Look',
      kind: 'number',
      min: 10,
      max: 32,
      unit: 'pt',
      defaultValue: 16,
      description: 'The size of the name. The other lines are a little smaller.',
    },
    {
      id: 'bold',
      label: 'Bold name',
      category: 'Look',
      kind: 'boolean',
      defaultValue: true,
      description: 'The name in bold letters.',
    },
    {
      id: 'align',
      label: 'Alignment',
      category: 'Look',
      kind: 'select',
      options: ALIGNMENTS,
      defaultValue: 'left',
      description: 'Where the lines stand on the label.',
    },
    {
      id: 'copies',
      label: 'Copies',
      category: 'Printing',
      kind: 'number',
      min: 1,
      max: 99,
      defaultValue: 1,
      description: 'How many labels are printed: one for every shelf with the product.',
    },
    {
      id: 'paper',
      label: 'Paper',
      category: 'Printing',
      kind: 'select',
      options: PAPERS,
      defaultValue: 'sheet',
      description: 'A sheet of 24 labels for many, a roll for a few.',
    },
  ];
}

/** The labels of the shop, with the values that are not the defaults. A real shop loads them from its server. */
export const LABELS: ShelfLabel[] = [
  {
    id: 'coffee',
    title: 'Coffee beans',
    values: { name: 'Coffee beans, Colombia', price: 12.5, weight: 500, code: '4006381333931' },
  },
  {
    id: 'tea',
    title: 'Green tea',
    values: {
      name: 'Green tea, Sencha',
      price: 6.5,
      weight: 100,
      code: '4012345678901',
      onSale: true,
      salePrice: 4.9,
      background: '#e8f5e9',
    },
  },
];

/** The values of a label with the defaults filled in: what the label shows. */
export function withDefaults(values: LabelValues): LabelValues {
  return Object.fromEntries(
    labelProperties(values).map((property) => [
      property.id,
      values[property.id] ?? property.defaultValue,
    ]),
  );
}
```

- A property needs an **`id`**, the key of its value, and a **`label`**, its name. Everything else is optional.
- **`kind`** chooses the editor: a text field (`text`, the default), a number field (`number`), a check box (`boolean`), a list (`select`, with `options`), a color field (`color`), or only the text of the value (`readonly`: the barcode comes from the warehouse).
- **`category`** is the header that the property stands under. The categories come in the order of their first property: _Product_, _Sale_, _Look_, _Printing_.
- **`min`, `max`, `step`, `decimals` and `unit`** are for a number: the price has two decimals and the unit €, the weight is in grams, the font size in points.
- **`description`** is the text under the grid while the property is the active one.
- **`disabled`** greys out one editor. The properties are **built from the values**: _Sale price_ can be changed only while _On sale_ is ticked, and `placeholder` says what applies while it is empty.
- **`defaultValue`** is the value of a property that is not in the values. The name of a property whose value differs from its default is bold, as in an IDE: the background of the tea, say.
- **`LABELS`** are the coffee and the tea, with only the values that are not the defaults. `withDefaults` fills the defaults in, for the label on the page.

### Step 2: the grid on the page

`src/app/app.ts` puts the grid into the group box _Properties_:

<!-- prettier-ignore -->
```html
<!--
  The properties and the values are data of the page. The grid shows a row for every
  property, writes the values back, and tells every change that the user makes.
-->
<grd-property-grid
  class="grid"
  [properties]="properties()"
  [values]="values()"
  (valuesChange)="setValues($event)"
  [(view)]="view"
  (propertyChanged)="changed($event)"
/>
```

The grid fills the element it stands in, and scrolls its rows inside: the page gives it a height and a frame.

```css
/* The grid fills its element and scrolls inside it: the page gives it a height and a frame. */
.grid {
  height: 36em;
  margin-top: 8px;
  border: 1px solid var(--grd-border-color);
}
```

- **`[properties]`** is a computed signal: the properties built from the values of the chosen label.
- **`[values]`** are the values, by the ids of the properties. When the user changes one, the grid gives a new object with **`(valuesChange)`** (the old one is not touched), and `setValues` keeps it.
- **`[(view)]`** is the order of the properties, both ways (step 4). **`(propertyChanged)`** tells every change of the user (step 5).

### Step 3: the values of two labels

The page keeps both labels in a signal. `values` are those of the chosen label, and the grid writes into that label:

```ts
/** The labels with their values: the grid changes the values of the chosen one. */
private readonly labels = signal(LABELS);
protected readonly labelOptions: GrdOption<string>[] = LABELS.map((label) => ({
  value: label.id,
  label: label.title,
}));
/** The id of the label that is chosen. */
protected readonly labelId = signal('coffee');
```

```ts
/** The values of the chosen label. A value that is not here is the default of its property. */
protected readonly values = computed(
  () => this.labels().find((label) => label.id === this.labelId())?.values ?? {},
);
/** The properties, built from the values: Sale price is disabled while On sale is not ticked. */
protected readonly properties = computed(() => labelProperties(this.values()));
```

```ts
/** The grid gives a new object of values: it is kept as the values of the chosen label. */
protected setValues(values: LabelValues): void {
  this.store(this.labelId(), values);
}
```

```ts
private store(id: string, values: LabelValues): void {
  this.labels.update((all) =>
    all.map((label) => (label.id === id ? { ...label, values } : label)),
  );
}
```

A label that is chosen in the select gives the grid other values, and other properties; the grid keeps its order, its folded categories and its filter.

### Step 4: the order of the properties

`view` is `categorized` (under the headers of the categories), `alphabetical` (one list, sorted by the name) or `declared` (one list, in the order of the properties). The two buttons of the toolbar set the first two; the select _Order_ above the grid sets all three, and both follow the same signal:

```ts
/** The three orders of the properties: the toolbar of the grid has buttons for the first two. */
const VIEWS: GrdOption<GrdPropertyGridView>[] = [
  { value: 'categorized', label: 'By category' },
  { value: 'alphabetical', label: 'By name' },
  { value: 'declared', label: 'As declared' },
];
```

### Step 5: the changes of the user

`(propertyChanged)` comes every time the **user** changes a value, with the id of the property, the new value and the one it had (`GrdPropertyChange`); a text or a number sends every key that is typed. The page keeps the changes, the last one first, and a change of the property of the change on top only gives that one its new value: typing 13 over 12.5 sends 1 and then 13, and the list has one line, from €12.50 to €13.00:

```ts
/** The user changed a property: the change goes to the top of the list. */
protected changed(change: GrdPropertyChange): void {
  // The grid sends every key that is typed (12.5, 1, 13): a change of the property of the change
  // on top only gives that one its new value, so the list has one line from 12.5 to 13, and one
  // Undo takes it back. A change back to where it began leaves the list.
  const label = this.labelId();
  this.changes.update((all) => {
    const [top, ...rest] = all;
    if (top?.label !== label || top.id !== change.id) return [{ ...change, label }, ...all];
    return Object.is(change.value, top.previous)
      ? rest
      : [{ ...top, value: change.value }, ...rest];
  });
}
```

_Undo_ puts the value back. A value that the page sets itself is not told by `(propertyChanged)`, so the undo is not kept as a change again:

```ts
/** Takes the last change back: the label gets the value it had, and is chosen to be seen. */
protected undo(): void {
  const [last, ...rest] = this.changes();
  if (!last) return;
  const values = { ...this.labels().find((label) => label.id === last.label)?.values };
  if (last.previous === undefined) delete values[last.id];
  else values[last.id] = last.previous;
  this.store(last.label, values);
  this.labelId.set(last.label);
  this.changes.set(rest);
}
```

### Step 6: the label follows

The label on the page reads the values with the defaults filled in. A price on sale is the sale price, while the label has one:

```ts
/** What the label shows: the values with the defaults filled in. */
protected readonly look = computed(() => withDefaults(this.values()));

protected readonly price = computed(() => Number(this.look()['price'] ?? 0));
/** The sale price, while the label is on sale and has one. */
protected readonly salePrice = computed(() => {
  const sale = this.look()['salePrice'];
  return this.look()['onSale'] && typeof sale === 'number' ? sale : null;
});
protected readonly shownPrice = computed(() => this.salePrice() ?? this.price());
protected readonly perKilogram = computed(
  () => (this.shownPrice() * 1000) / Number(this.look()['weight'] || 1),
);
protected readonly money = (value: number) => money.format(value);
```

### Step 7: a default for every grid

`src/app/app.config.ts` gives every property grid of the application a wider column of names than the library does (40 % of the width):

```ts
import { ApplicationConfig, provideBrowserGlobalErrorListeners } from '@angular/core';
import { provideGrdControlDefaults } from '@gridify/studio';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    // Every property grid of this application gives the names a little more room than the 40 % of
    // the library; a grid can still set its own nameWidth.
    provideGrdControlDefaults({ propertyGridNameWidth: 45 }),
  ],
};
```

The other defaults of a grid are its view (`propertyGridView`), its description (`propertyGridDescription`) and its toolbar (`propertyGridToolbar`). A grid that sets the input itself (`nameWidth`, `view`) does not follow the default.

### Step 8: run it

```
npm run tutorial 183
```

## Try it

1. **Change the price of the coffee to 13**, and press Tab. The label shows €13.00 and €26.00 per kg, and the list under it says _Coffee beans, Price: €12.50 → €13.00_. The description under the grid is the one of the row that has the focus now.
2. **Make the font size 20.** The name on the label grows, and _Font size_ is in bold: its value differs from its default, 16.
3. **Tick _On sale_.** _Sale price_ can be changed now, and the label gets a band in its corner. Type 11: the old price is struck through.
4. **Press the second button of the toolbar.** The properties stand in one list, sorted by their names, and the select _Order_ says _By name_. Choose _As declared_ in it: the order of `label.ts`.
5. **Type `price` in the search field of the grid.** Only _Price_ and _Sale price_ are left. Clear the field.
6. **Choose _Green tea_.** Its values are in the grid, and _Background_ and _On sale_ are bold.
7. **Press _Undo_ four times.** The changes go back one after another, the coffee is chosen again, and its label is as it was.
8. **Use the keys.** Click a name: Up and Down move between the rows, Enter goes into the editor, Escape back to the name. Tab goes from editor to editor.
9. **Drag the line between the names and the values.** A double click on it gives the 45 % of the default back.

## The code

`src/app/app.ts`:

```ts
import { Component, computed, signal } from '@angular/core';
import {
  GrdAppHeader,
  GrdButton,
  GrdGroupBox,
  type GrdOption,
  type GrdProperty,
  type GrdPropertyChange,
  GrdPropertyGrid,
  type GrdPropertyGridView,
  GrdSelect,
} from '@gridify/studio';
import { LABELS, labelProperties, type LabelValues, withDefaults } from './label';

/** A change that the user made, with the label it was made on: Undo puts `previous` back. */
interface Change extends GrdPropertyChange {
  label: string;
}

/** The three orders of the properties: the toolbar of the grid has buttons for the first two. */
const VIEWS: GrdOption<GrdPropertyGridView>[] = [
  { value: 'categorized', label: 'By category' },
  { value: 'alphabetical', label: 'By name' },
  { value: 'declared', label: 'As declared' },
];

/** A price as text: €12.50. */
const money = new Intl.NumberFormat('en', { style: 'currency', currency: 'EUR' });

@Component({
  selector: 'app-root',
  imports: [GrdAppHeader, GrdButton, GrdGroupBox, GrdPropertyGrid, GrdSelect],
  template: `
    <grd-app-header
      productName="Shelf labels"
      subtitle="a property grid"
      icon="grd:logo"
      preferences="theme density"
    />
    <main>
      <div class="page">
        <p>
          Choose a label and change it in the property grid: the label follows at once. The list
          under them keeps what you changed, and Undo takes the last change back.
        </p>

        <div class="columns">
          <grd-group-box heading="Label" icon="grd:document">
            <grd-select label="Label" [options]="labelOptions" [(value)]="labelId" />
            <!-- The label as it will be printed: its look comes from the values. -->
            <div
              class="shelf-label"
              [style.background]="look()['background']"
              [style.color]="look()['color']"
              [style.text-align]="look()['align']"
            >
              @if (look()['onSale']) {
                <div class="sale">Sale</div>
              }
              <div
                class="name"
                [style.font-size.pt]="look()['fontSize']"
                [style.font-weight]="look()['bold'] ? 'bold' : 'normal'"
              >
                {{ look()['name'] }}
              </div>
              <div class="price">
                {{ money(shownPrice()) }}
                @if (salePrice() !== null) {
                  <s>{{ money(price()) }}</s>
                }
              </div>
              <div class="small">{{ look()['weight'] }} g, {{ money(perKilogram()) }} per kg</div>
              <div class="code">{{ look()['code'] }}</div>
            </div>
            <p class="note">
              {{ look()['copies'] }} {{ look()['copies'] === 1 ? 'copy' : 'copies' }} on
              {{ look()['paper'] === 'roll' ? 'a roll' : 'an A4 sheet' }}
            </p>
          </grd-group-box>

          <grd-group-box class="properties" heading="Properties" icon="grd:tool">
            <grd-select label="Order" [options]="views" [(value)]="view" />
            <!--
              The properties and the values are data of the page. The grid shows a row for every
              property, writes the values back, and tells every change that the user makes.
            -->
            <grd-property-grid
              class="grid"
              [properties]="properties()"
              [values]="values()"
              (valuesChange)="setValues($event)"
              [(view)]="view"
              (propertyChanged)="changed($event)"
            />
          </grd-group-box>
        </div>

        <grd-group-box heading="Changes" icon="grd:clock">
          <ul class="changes">
            @for (change of changes(); track $index) {
              <li>{{ changeText(change) }}</li>
            } @empty {
              <li class="note">Nothing changed yet.</li>
            }
          </ul>
          <grd-button
            class="undo"
            label="Undo"
            [disabled]="changes().length === 0"
            (pressed)="undo()"
          />
        </grd-group-box>
      </div>
    </main>
  `,
  styles: `
    /* The label and the grid side by side; one under the other on a narrow screen. */
    .columns {
      display: flex;
      flex-wrap: wrap;
      align-items: flex-start;
      gap: 16px;
      margin-bottom: 16px;
    }
    .properties {
      flex: 1 1 26em;
    }
    /* The grid fills its element and scrolls inside it: the page gives it a height and a frame. */
    .grid {
      height: 36em;
      margin-top: 8px;
      border: 1px solid var(--grd-border-color);
    }
    .shelf-label {
      position: relative;
      width: 16em;
      margin-top: 12px;
      padding: 12px 16px;
      overflow: hidden;
      border: 1px solid var(--grd-border-color);
      border-radius: 6px;
      box-shadow: 0 1px 4px rgb(0 0 0 / 0.15);
    }
    .price {
      margin-top: 6px;
      font-size: 1.6em;
      font-weight: bold;
    }
    .price s {
      font-size: 0.6em;
      font-weight: normal;
    }
    .small {
      font-size: 0.85em;
    }
    .code {
      margin-top: 8px;
      font-family: var(--grd-font-mono);
      font-size: 0.8em;
      letter-spacing: 0.1em;
    }
    /* The band of a label on sale, across its corner. */
    .sale {
      position: absolute;
      top: 10px;
      right: -30px;
      width: 110px;
      transform: rotate(35deg);
      background: #c62828;
      color: #fff;
      font-size: 0.75em;
      font-weight: bold;
      text-align: center;
      text-transform: uppercase;
    }
    .changes {
      display: grid;
      gap: 4px;
      margin: 0 0 8px;
      padding: 0;
      list-style: none;
    }
    .undo {
      justify-self: start;
      align-self: flex-start;
    }
    .note {
      opacity: 0.75;
    }
  `,
})
export class App {
  /** The labels with their values: the grid changes the values of the chosen one. */
  private readonly labels = signal(LABELS);
  protected readonly labelOptions: GrdOption<string>[] = LABELS.map((label) => ({
    value: label.id,
    label: label.title,
  }));
  /** The id of the label that is chosen. */
  protected readonly labelId = signal('coffee');
  /** The order of the properties: the select and the toolbar of the grid both set it. */
  protected readonly view = signal<GrdPropertyGridView>('categorized');
  protected readonly views = VIEWS;
  /** The changes that the user made, the last one first. */
  protected readonly changes = signal<Change[]>([]);

  /** The values of the chosen label. A value that is not here is the default of its property. */
  protected readonly values = computed(
    () => this.labels().find((label) => label.id === this.labelId())?.values ?? {},
  );
  /** The properties, built from the values: Sale price is disabled while On sale is not ticked. */
  protected readonly properties = computed(() => labelProperties(this.values()));
  /** What the label shows: the values with the defaults filled in. */
  protected readonly look = computed(() => withDefaults(this.values()));

  protected readonly price = computed(() => Number(this.look()['price'] ?? 0));
  /** The sale price, while the label is on sale and has one. */
  protected readonly salePrice = computed(() => {
    const sale = this.look()['salePrice'];
    return this.look()['onSale'] && typeof sale === 'number' ? sale : null;
  });
  protected readonly shownPrice = computed(() => this.salePrice() ?? this.price());
  protected readonly perKilogram = computed(
    () => (this.shownPrice() * 1000) / Number(this.look()['weight'] || 1),
  );
  protected readonly money = (value: number) => money.format(value);

  /** The grid gives a new object of values: it is kept as the values of the chosen label. */
  protected setValues(values: LabelValues): void {
    this.store(this.labelId(), values);
  }

  /** The user changed a property: the change goes to the top of the list. */
  protected changed(change: GrdPropertyChange): void {
    // The grid sends every key that is typed (12.5, 1, 13): a change of the property of the change
    // on top only gives that one its new value, so the list has one line from 12.5 to 13, and one
    // Undo takes it back. A change back to where it began leaves the list.
    const label = this.labelId();
    this.changes.update((all) => {
      const [top, ...rest] = all;
      if (top?.label !== label || top.id !== change.id) return [{ ...change, label }, ...all];
      return Object.is(change.value, top.previous)
        ? rest
        : [{ ...top, value: change.value }, ...rest];
    });
  }

  /** Takes the last change back: the label gets the value it had, and is chosen to be seen. */
  protected undo(): void {
    const [last, ...rest] = this.changes();
    if (!last) return;
    const values = { ...this.labels().find((label) => label.id === last.label)?.values };
    if (last.previous === undefined) delete values[last.id];
    else values[last.id] = last.previous;
    this.store(last.label, values);
    this.labelId.set(last.label);
    this.changes.set(rest);
  }

  /** A change as a line of the list: Coffee beans, Price: €12.50 → €13.00. */
  protected changeText(change: Change): string {
    const label = LABELS.find((item) => item.id === change.label)?.title;
    const property = labelProperties({}).find((item) => item.id === change.id);
    const text = (value: unknown) => (property ? valueText(property, value) : String(value));
    return `${label}, ${property?.label}: ${text(change.previous)} → ${text(change.value)}`;
  }

  private store(id: string, values: LabelValues): void {
    this.labels.update((all) =>
      all.map((label) => (label.id === id ? { ...label, values } : label)),
    );
  }
}

/** A value of a property as text: a price with its unit, yes or no, the label of a choice. */
function valueText(property: GrdProperty, value: unknown): string {
  const shown = value ?? property.defaultValue;
  if (shown === undefined || shown === null || shown === '') return 'nothing';
  if (property.kind === 'boolean') return shown ? 'yes' : 'no';
  if (property.kind === 'select') {
    return property.options?.find((option) => option.value === shown)?.label ?? String(shown);
  }
  if (property.kind === 'number' && property.unit === '€') return money.format(Number(shown));
  return property.unit ? `${shown} ${property.unit}` : String(shown);
}
```

## How it fits together

- **Data in, data out.** The properties and the values are plain objects of the page. The grid shows them, and gives back new values; it never changes the objects that it was given.
- **What the page sets is not told.** `(propertyChanged)` and `(valuesChange)` come only for the changes of the user, so a page can set values (a label that is chosen, an undo) without hearing them back.
- **A value that is not a choice counts as not set.** A typo in a select, a width that is not a number, and `null` show the default, so a grid never loses its look by a mistake.

## What you get without writing any of it

- **The editors** of the library without their frames: the text field, the number field with its arrows, the check box, the list and the color field, in one table.
- **The toolbar**: the two orders, and a filter that finds a property by its name or its category, without regard to case and accents.
- **The keys**: Up, Down, Home and End on the names, Right, Enter or F2 into the editor, Escape back; Left and Right fold a category. The names are one stop for Tab.
- **The divider** between the names and the values, dragged or moved with the keys, and the description of the active property under the grid.
- **A screen reader** hears a tree grid with its categories, their rows, and every editor named by its property.
- **The theme and the density**, as in 150.

## More

- **More models**: `[(collapsed)]` are the folded categories, `[(active)]` the active property, `[(filter)]` the text of the filter, `[(nameWidth)]` the width of the names.
- **Less**: `[showToolbar]="false"` and `[showDescription]="false"`, and `disabled` for a grid that only shows.
- **Defaults at any time**: `inject(GrdControlDefaults).propertyGridView.set('alphabetical')` changes every grid that sets no view.

## Build it from 150

The quick way: `npm run tutorial:eject 183 path/to/new-folder` in the root of the repository writes this tutorial into a new folder as an Angular project of its own (see [Make a tutorial a project of its own](../README.md#make-a-tutorial-a-project-of-its-own)). By hand:

1. Make the application of 150 (see [Build it yourself from scratch](../150-text-fields/README.md#build-it-yourself-from-scratch)), or eject 150.
2. Add `src/app/label.ts`, and replace `src/app/app.ts` and `src/app/app.config.ts` with the code above.
3. Run it:

   ```
   ng serve
   ```
