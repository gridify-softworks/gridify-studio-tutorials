# 104 – A document editor

This tutorial builds the toolbar and the side of a small document editor out of the parts that an office application has: a gallery of styles (`grd-gallery`), a color button (`grd-color-button`), a table picker (`grd-table-picker-button`), a viewer of pictures (`grd-lightbox`), a color panel on its own (`grd-color-panel`) with the colors of the user (`GrdColorStore`), the people on the document (`grd-avatar-group`), a badge on a button (`grd-badge`), and a ring that shows the saving (`grd-progress-ring`). You will learn how to:

- choose a style on tiles that show how it looks (`GrdGalleryItem`, `previewStyle`, `[value]`);
- paint with a color button: the main part applies the current color, the arrow chooses another one (`(pressed)`, `(picked)`, `automatic`, `moreColors`);
- insert a table of the size that the pointer shows (`(picked)`, `GrdTableSize`);
- show pictures and a piece of HTML large over the page (`GrdLightboxItem`, `[(open)]`, `[(index)]`);
- put a color panel of your own colors on the page, and read the colors that the user added (`palette`, `GrdColorStore`);
- show a count in the corner of a button, the people on a document, and the progress of a save (`grd-badge`, `grd-avatar-group`, `grd-progress-ring`).

```
npm run tutorial 104
```

In the root of the repository: one `npm i` there is enough for all the tutorials, and every tutorial has an address of its own (see [the tutorials](../README.md)).

Open http://localhost:30104, click the second paragraph and choose the tile _Heading_.

## Step by step

The application of 150 (or one made by `npm run tutorial:eject 150 path/to/new-folder` in the root of the repository): the same `src/styles.scss`, the document in `src/app/document.ts` and a new `src/app/app.ts`.

### Step 1: the document as data

`src/app/document.ts` has the document and everything that the toolbar and the side offer:

```ts
import type {
  GrdAvatarItem,
  GrdColorSwatch,
  GrdGalleryItem,
  GrdLightboxItem,
} from '@gridify/studio';

/** The styles of a paragraph. */
export type BlockStyle = 'normal' | 'heading' | 'quote' | 'code';

/** A block of the document: a paragraph with a style and a color, or a table. */
export type Block =
  | { id: number; kind: 'text'; style: BlockStyle; color: string; text: string }
  | { id: number; kind: 'table'; columns: number; rows: number };

/** The document at the start. The color `auto` is the color of the text of the theme. */
export const START: Block[] = [
  { id: 1, kind: 'text', style: 'heading', color: 'auto', text: 'The spring fair' },
  {
    id: 2,
    kind: 'text',
    style: 'normal',
    color: 'auto',
    text: 'Our shop takes part in the spring fair of the town: we need a stand, two tables, and people for three days.',
  },
  {
    id: 3,
    kind: 'text',
    style: 'quote',
    color: 'auto',
    text: 'A fair is the best place to meet our customers in person.',
  },
  {
    id: 4,
    kind: 'text',
    style: 'normal',
    color: 'auto',
    text: 'The plan of the days comes in a table.',
  },
];

/** The styles as the tiles of the gallery: each tile shows how its style looks. */
export const STYLES: GrdGalleryItem<BlockStyle>[] = [
  { value: 'normal', label: 'Normal', preview: 'AaBbCc' },
  {
    value: 'heading',
    label: 'Heading',
    preview: 'AaBbCc',
    previewStyle: { 'font-size': '1.3em', 'font-weight': '700' },
  },
  { value: 'quote', label: 'Quote', preview: 'AaBbCc', previewStyle: 'font-style: italic' },
  { value: 'code', label: 'Code', preview: 'AaBbCc', previewStyle: 'font-family: monospace' },
];

/** The colors of the paper: a small palette of our own. */
export const PAPERS: GrdColorSwatch[] = [
  { value: '#ffffff', name: 'White' },
  { value: '#fff8e1', name: 'Cream' },
  { value: '#ecfdf3', name: 'Mint' },
  { value: '#eef4ff', name: 'Sky' },
];

/** The people who work on the document now. */
export const PEOPLE: GrdAvatarItem[] = [
  { name: 'Eva Müller', status: 'online' },
  { name: 'Jan Novák', status: 'online' },
  { name: 'Lea Svoboda', status: 'away' },
  { name: 'Tom Berg' },
  { name: 'Ana Silva' },
  { name: 'Ken Ito' },
];

/** A picture drawn in SVG, as a data address, so the tutorial needs no files for it. */
function picture(title: string, color: string): string {
  const svg =
    `<svg xmlns="http://www.w3.org/2000/svg" width="640" height="400" viewBox="0 0 640 400">` +
    `<rect width="640" height="400" fill="${color}"/>` +
    `<circle cx="520" cy="100" r="54" fill="#ffffff" fill-opacity="0.5"/>` +
    `<text x="40" y="350" font-family="sans-serif" font-size="44" fill="#ffffff">${title}</text>` +
    `</svg>`;
  return `data:image/svg+xml,${encodeURIComponent(svg)}`;
}

/** What the viewer shows: two pictures and a piece of HTML. */
export const PICTURES: GrdLightboxItem[] = [
  { src: picture('The stand', '#2f5f9e'), alt: 'A drawing of the stand', caption: 'The stand' },
  { src: picture('The tables', '#4c7a34'), alt: 'A drawing of the tables', caption: 'The tables' },
  {
    kind: 'html',
    html: '<h2>The style guide</h2><p>A heading is short. A quote stands alone. Code is written in letters of one width.</p>',
    alt: 'The style guide',
    caption: 'A piece of HTML',
  },
];
```

- **`Block`** is a paragraph, with a style, a color and a text, or a table, with its columns and rows. The color `auto` is the color of the text.
- **`STYLES`** are the tiles of the gallery: a `value`, a `label`, and a `preview` that is written in the style (`previewStyle`, as an object or as CSS text).
- **`PAPERS`** are four colors of paper with their names (`GrdColorSwatch`), **`PEOPLE`** the people on the document (`GrdAvatarItem`).
- **`PICTURES`** are what the viewer shows: two pictures and a piece of HTML. The pictures are drawn in SVG and given as data addresses, so the tutorial needs no files.

### Step 2: the styles in a gallery

`src/app/app.ts` keeps the blocks in a signal, and the id of the one that was clicked last: the toolbar changes that block.

<!-- prettier-ignore -->
```html
<grd-gallery
  ariaLabel="Style"
  [items]="styles"
  [columns]="4"
  [value]="currentStyle()"
  [disabled]="currentStyle() === null"
  (valueChange)="setStyle($event)"
/>
```

```ts
/** The style of the current paragraph; a table has none. */
protected readonly currentStyle = computed(() => {
  const block = this.blocks().find((item) => item.id === this.current());
  return block?.kind === 'text' ? block.style : null;
});
```

```ts
/** A tile of the gallery was chosen: the current paragraph takes its style. */
protected setStyle(style: BlockStyle | null): void {
  if (style) this.change((block) => (block.kind === 'text' ? { ...block, style } : block));
}
```

- The gallery shows one page of tiles (`columns` × `rows`, here 4 × 1), and three small buttons at its end: the previous page, the next page, and a popup with all the tiles.
- **`[value]`** is the style of the current paragraph, and a table has none (`null`): then no tile has the ring of the chosen one, and **`[disabled]`** turns the gallery off, because a style is for a paragraph. **`(valueChange)`** gives the style that the user chose.

### Step 3: a color button

<!-- prettier-ignore -->
```html
<grd-color-button
  label="Text color"
  icon="A"
  automatic="#000000"
  moreColors
  [(value)]="textColor"
  (pressed)="paint($event)"
  (picked)="paint($event)"
/>
```

```ts
/** Text color was pressed, or a color was chosen in its popup: the current paragraph takes it. */
protected paint(color: string): void {
  this.change((block) => (block.kind === 'text' ? { ...block, color: color || 'auto' } : block));
}
```

- The button has two parts. The **main part** shows the icon over a bar of the current color, and applies that color: `(pressed)` with the value. The **arrow** opens the palette, and a color chosen there becomes the current one and is applied: `(picked)`.
- **`automatic`** adds the entry _Automatic_ (the value `auto`, which the paragraph takes as the color of the text), and **`moreColors`** the entry _More colors…_, which turns the popup into the whole color panel: the opacity, and a field to type a color of your own.

### Step 4: a table of the chosen size

<!-- prettier-ignore -->
```html
<grd-table-picker-button label="Table" (picked)="insertTable($event)" />
```

```ts
/** A size was chosen in the table picker: a table of that size comes after the current block. */
protected insertTable(size: GrdTableSize): void {
  const id = Math.max(...this.blocks().map((block) => block.id)) + 1;
  const table: Block = { id, kind: 'table', columns: size.columns, rows: size.rows };
  this.blocks.update((blocks) => {
    const at = blocks.findIndex((block) => block.id === this.current()) + 1;
    return [...blocks.slice(0, at), table, ...blocks.slice(at)];
  });
  this.current.set(id);
  this.save();
}
```

The button opens a grid of cells. The pointer lights the cells from the top left corner to itself, and the caption says the size (_Table 3 × 2_); a click picks it, and `(picked)` gives `{columns, rows}`. The keys work too: the arrows light the cells, and Enter picks.

### Step 5: pictures in a viewer

<!-- prettier-ignore -->
```html
<grd-lightbox [items]="pictures" [(index)]="picture" [(open)]="viewerOpen" />
```

The viewer opens as a modal dialog, built on the HTML element `<dialog>`: it stands above everything, keeps the focus inside while it is open, and gives it back when it closes. **`[(open)]`** opens it (the button _Pictures_ sets the signal), and the viewer sets it back when the user closes it with the cross, Escape or a click beside the picture. **`[(index)]`** is the item that is shown; the arrows and the keys go round the items. An item is a picture (`src`), or a piece of HTML (`kind: 'html'`), cleaned by Angular first.

### Step 6: a badge on a button

<!-- prettier-ignore -->
```html
<!-- The badge stands between the tags of the button: the button is the place it stands in. -->
<grd-button label="Comments" (pressed)="comments.set(0)">
  @if (comments() > 0) {
    <grd-badge
      variant="danger"
      position="top-end"
      [count]="comments()"
      [label]="comments() + ' not read'"
    />
  }
</grd-button>
```

What stands between the tags of `grd-button` goes inside the button, after its text, and the button is the place that a badge stands in: **`position="top-end"`** puts the badge into its corner. **`[count]`** writes the number, and `label` is what a screen reader says about it, together with the name of the button (_Comments 3 not read_). Another element, a card for example, becomes such a place with **`grdBadgeAnchor`**. _Comments_ sets the count to 0, and the `@if` takes the badge away.

### Step 7: the side

<!-- prettier-ignore -->
```html
<aside class="side">
  <div class="part">
    <b>Paper</b>
    <!-- A color panel on its own: our four colors of paper, nothing else. -->
    <grd-color-panel
      ariaLabel="Paper"
      [palette]="papers"
      [columns]="4"
      [alpha]="false"
      [custom]="false"
      [(value)]="paper"
    />
  </div>
  <div class="part">
    <b>Your colors</b>
    <div class="swatches">
      @for (color of store.colors(); track color) {
        <span class="swatch" [style.background]="color" [title]="color"></span>
      } @empty {
        <span class="note">More colors… of Text color adds them here.</span>
      }
    </div>
    @if (store.colors().length > 0) {
      <grd-button label="Forget them" appearance="flat" (pressed)="store.clear()" />
    }
  </div>
  <div class="part">
    <b>People</b>
    <grd-avatar-group [items]="people" [max]="4" ariaLabel="People on this document" />
  </div>
  <div class="part saving">
    <grd-progress-ring [value]="saved()" size="small" ariaLabel="Saving" />
    <span>{{ saved() < 100 ? 'Saving…' : 'All changes saved' }}</span>
  </div>
</aside>
```

- **A color panel on its own** shows only our four colors of paper: `palette` is our list, `columns` its row, and `alpha` and `custom` leave the opacity and the colors of the user out. `[(value)]` is the color of the paper.
- **`GrdColorStore`** keeps the colors that the user added in _More colors…_ of any color button or picker, in the `localStorage` of the browser. `store.colors()` is a signal of them, and `store.clear()` forgets them.
- **`grd-avatar-group`** draws the people over each other; `max` is the most circles, the one with the number of the others included: three faces and _+3_.
- **`grd-progress-ring`** shows how far the save is. `save()` sets it to 0 and fills it in steps, as an upload to a server would:

```ts
/** Saves the document, as if to a server: the ring fills in four steps of a quarter. */
private save(): void {
  clearInterval(this.timer);
  this.saved.set(0);
  this.timer = setInterval(() => {
    this.saved.update((done) => Math.min(100, done + 25));
    if (this.saved() === 100) clearInterval(this.timer);
  }, 250);
}
```

### Step 8: run it

```
npm run tutorial 104
```

## Try it

1. **Click the second paragraph and choose the tile _Heading_.** The paragraph becomes a heading, and the ring at the side fills while the change is saved.
2. **Click the quote, and press the main part of _Text color_.** The quote turns red, the color of the bar.
3. **Open the arrow of _Text color_** and choose a blue: the quote turns blue, and the bar is blue now. Choose _More colors…_, type a color of your own, such as `#ff00ff`, and press Enter: it appears under _Your colors_ at the side, and stays there after F5. _Forget them_ takes the colors away.
4. **Press _Table_ and point at the third cell of the second row.** The caption says _Table 3 × 2_; a click puts a table of three columns and two rows after the current paragraph. The table is the current block now, and the gallery is off: a table has no style.
5. **Press _Comments_.** The badge with the 3 goes.
6. **Choose another paper** in the panel at the side: the page takes its color.
7. **Press _Pictures_.** The viewer shows the stand large over the page. The arrow keys go to the tables and to the style guide, a piece of HTML; Escape closes the viewer, and the focus is back on _Pictures_.
8. **Switch the theme to IDE Dark and the density to Spacious** in the header. The toolbar takes the colors of the theme and the size of the controls; the paper keeps its own color.

## The code

`src/app/app.ts`:

```ts
import { Component, computed, DestroyRef, inject, signal } from '@angular/core';
import {
  GrdAppHeader,
  GrdAvatarGroup,
  GrdBadge,
  GrdButton,
  GrdColorButton,
  GrdColorPanel,
  GrdColorStore,
  GrdGallery,
  GrdLightbox,
  GrdProgressRing,
  GrdTablePickerButton,
  type GrdTableSize,
} from '@gridify/studio';
import { type Block, type BlockStyle, PAPERS, PEOPLE, PICTURES, START, STYLES } from './document';

@Component({
  selector: 'app-root',
  imports: [
    GrdAppHeader,
    GrdAvatarGroup,
    GrdBadge,
    GrdButton,
    GrdColorButton,
    GrdColorPanel,
    GrdGallery,
    GrdLightbox,
    GrdProgressRing,
    GrdTablePickerButton,
  ],
  template: `
    <grd-app-header
      productName="Notes"
      subtitle="a document editor"
      icon="grd:logo"
      preferences="theme density"
    />
    <main>
      <div class="page">
        <!-- The toolbar of the editor: what it changes is the paragraph that was clicked last. -->
        <div class="toolbar">
          <grd-gallery
            ariaLabel="Style"
            [items]="styles"
            [columns]="4"
            [value]="currentStyle()"
            [disabled]="currentStyle() === null"
            (valueChange)="setStyle($event)"
          />
          <grd-color-button
            label="Text color"
            icon="A"
            automatic="#000000"
            moreColors
            [(value)]="textColor"
            (pressed)="paint($event)"
            (picked)="paint($event)"
          />
          <grd-table-picker-button label="Table" (picked)="insertTable($event)" />
          <grd-button label="Pictures" (pressed)="viewerOpen.set(true)" />
          <!-- The badge stands between the tags of the button: the button is the place it stands in. -->
          <grd-button label="Comments" (pressed)="comments.set(0)">
            @if (comments() > 0) {
              <grd-badge
                variant="danger"
                position="top-end"
                [count]="comments()"
                [label]="comments() + ' not read'"
              />
            }
          </grd-button>
        </div>

        <div class="editor">
          <!-- The document: a click chooses the paragraph that the toolbar changes. -->
          <article class="sheet" [style.background]="paper()">
            @for (block of blocks(); track block.id) {
              @if (block.kind === 'text') {
                <p
                  class="block"
                  [class]="block.style"
                  [class.current]="block.id === current()"
                  [style.color]="block.color === 'auto' ? null : block.color"
                  (click)="current.set(block.id)"
                >
                  {{ block.text }}
                </p>
              } @else {
                <table class="block" [class.current]="block.id === current()">
                  @for (row of count(block.rows); track row) {
                    <tr>
                      @for (column of count(block.columns); track column) {
                        <td (click)="current.set(block.id)">&nbsp;</td>
                      }
                    </tr>
                  }
                </table>
              }
            }
          </article>

          <aside class="side">
            <div class="part">
              <b>Paper</b>
              <!-- A color panel on its own: our four colors of paper, nothing else. -->
              <grd-color-panel
                ariaLabel="Paper"
                [palette]="papers"
                [columns]="4"
                [alpha]="false"
                [custom]="false"
                [(value)]="paper"
              />
            </div>
            <div class="part">
              <b>Your colors</b>
              <div class="swatches">
                @for (color of store.colors(); track color) {
                  <span class="swatch" [style.background]="color" [title]="color"></span>
                } @empty {
                  <span class="note">More colors… of Text color adds them here.</span>
                }
              </div>
              @if (store.colors().length > 0) {
                <grd-button label="Forget them" appearance="flat" (pressed)="store.clear()" />
              }
            </div>
            <div class="part">
              <b>People</b>
              <grd-avatar-group [items]="people" [max]="4" ariaLabel="People on this document" />
            </div>
            <div class="part saving">
              <grd-progress-ring [value]="saved()" size="small" ariaLabel="Saving" />
              <span>{{ saved() < 100 ? 'Saving…' : 'All changes saved' }}</span>
            </div>
          </aside>
        </div>
      </div>
    </main>

    <!-- The viewer of the pictures: large, over the page. -->
    <grd-lightbox [items]="pictures" [(index)]="picture" [(open)]="viewerOpen" />
  `,
  styles: `
    .toolbar {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 8px;
      margin-bottom: 16px;
    }
    .editor {
      display: flex;
      flex-wrap: wrap;
      align-items: flex-start;
      gap: 16px;
    }
    .sheet {
      flex: 1 1 26em;
      min-height: 24em;
      padding: 24px 32px;
      border: 1px solid var(--grd-border-color);
      color: #1f2937;
      box-shadow: 0 1px 6px rgb(0 0 0 / 0.12);
    }
    /* A paragraph and a table: a frame shows the one that the toolbar changes. */
    .block {
      margin: 0 0 12px;
      padding: 4px 6px;
      outline: 1px dashed transparent;
      cursor: pointer;
    }
    .block.current {
      outline-color: var(--grd-accent);
    }
    .heading {
      font-size: 1.6em;
      font-weight: 700;
    }
    .quote {
      padding-left: 16px;
      border-left: 4px solid #94a3b8;
      font-style: italic;
    }
    .code {
      font-family: var(--grd-font-mono);
      white-space: pre-wrap;
    }
    table.block {
      border-collapse: collapse;
    }
    td {
      width: 4em;
      height: 1.6em;
      border: 1px solid #94a3b8;
    }
    .side {
      display: grid;
      gap: 16px;
      flex: 0 0 18em;
    }
    .part {
      display: grid;
      justify-items: start;
      gap: 6px;
    }
    .swatches {
      display: flex;
      flex-wrap: wrap;
      gap: 4px;
    }
    .swatch {
      width: 20px;
      height: 20px;
      border: 1px solid var(--grd-border-color);
      border-radius: 4px;
    }
    .saving {
      display: flex;
      align-items: center;
    }
    .note {
      opacity: 0.75;
    }
  `,
})
export class App {
  /** The custom colors of the application: More colors… adds them, and the browser remembers them. */
  protected readonly store = inject(GrdColorStore);

  protected readonly styles = STYLES;
  protected readonly papers = PAPERS;
  protected readonly people = PEOPLE;
  protected readonly pictures = PICTURES;

  /** The blocks of the document, and the id of the one that the toolbar changes. */
  protected readonly blocks = signal<Block[]>(START);
  protected readonly current = signal(2);
  /** The color of Text color: its main part paints with it. */
  protected readonly textColor = signal('#c62828');
  /** The color of the paper. */
  protected readonly paper = signal('#ffffff');
  /** The viewer of the pictures: open or closed, and the picture it shows. */
  protected readonly viewerOpen = signal(false);
  protected readonly picture = signal(0);
  /** The comments that are not read yet. */
  protected readonly comments = signal(3);
  /** How far the last change is saved, in percent. */
  protected readonly saved = signal(100);

  /** The style of the current paragraph; a table has none. */
  protected readonly currentStyle = computed(() => {
    const block = this.blocks().find((item) => item.id === this.current());
    return block?.kind === 'text' ? block.style : null;
  });

  private timer: ReturnType<typeof setInterval> | undefined;

  constructor() {
    inject(DestroyRef).onDestroy(() => clearInterval(this.timer));
  }

  /** 0, 1, 2… for the rows and the columns of a table. */
  protected count(length: number): number[] {
    return Array.from({ length }, (_, index) => index);
  }

  /** A tile of the gallery was chosen: the current paragraph takes its style. */
  protected setStyle(style: BlockStyle | null): void {
    if (style) this.change((block) => (block.kind === 'text' ? { ...block, style } : block));
  }

  /** Text color was pressed, or a color was chosen in its popup: the current paragraph takes it. */
  protected paint(color: string): void {
    this.change((block) => (block.kind === 'text' ? { ...block, color: color || 'auto' } : block));
  }

  /** A size was chosen in the table picker: a table of that size comes after the current block. */
  protected insertTable(size: GrdTableSize): void {
    const id = Math.max(...this.blocks().map((block) => block.id)) + 1;
    const table: Block = { id, kind: 'table', columns: size.columns, rows: size.rows };
    this.blocks.update((blocks) => {
      const at = blocks.findIndex((block) => block.id === this.current()) + 1;
      return [...blocks.slice(0, at), table, ...blocks.slice(at)];
    });
    this.current.set(id);
    this.save();
  }

  /** Changes the current block, and saves; a block that stays as it was (a table) saves nothing. */
  private change(update: (block: Block) => Block): void {
    const block = this.blocks().find((item) => item.id === this.current());
    if (!block) return;
    const changed = update(block);
    if (changed === block) return;
    this.blocks.update((blocks) => blocks.map((item) => (item === block ? changed : item)));
    this.save();
  }

  /** Saves the document, as if to a server: the ring fills in four steps of a quarter. */
  private save(): void {
    clearInterval(this.timer);
    this.saved.set(0);
    this.timer = setInterval(() => {
      this.saved.update((done) => Math.min(100, done + 25));
      if (this.saved() === 100) clearInterval(this.timer);
    }, 250);
  }
}
```

## How it fits together

- **The document is data.** The toolbar never touches the page: it changes the signal of the blocks, and the template draws them again.
- **A command and a state.** The color button is a command, as in a word processor: its value is the color that it applies, not the color of the text that is chosen, so it can paint one paragraph after another with one press each.
- **The popups and the viewer** stand above the page and give the focus back to the button that opened them. The popups follow the theme; the viewer is dark in every theme, as a viewer of pictures is.

## What you get without writing any of it

- **The keys**: the arrows in the gallery, in the palette and in the cells of the table picker, Enter to choose, Escape to close a popup or the viewer.
- **A screen reader** hears the gallery as a list of options, the color button with its color ("Text color: Blue (#3b82f6)"), the grid of cells with their sizes, the viewer as a dialog, the ring as a progress bar, and the badge by its label.
- **The colors of the user**, remembered in the browser and the same in every tab of it.
- **The theme and the density**, as in 150.

## More

- **A video and a component in the viewer**: `{kind: 'video', src, poster}` and `{kind: 'component', component, inputs}` are items too.
- **The gallery in more rows**: `[rows]="2"`, and `popupColumns` for the popup; a template of your own for a tile with `grdGalleryItem`.
- **A table picker on the page**: `grd-table-picker` alone, with `[(value)]` and two clicks for a rectangle.
- **A color field**: `grd-color-picker` is the field that opens the same panel (152 and 153 have fields).

## Build it from 150

The quick way: `npm run tutorial:eject 104 path/to/new-folder` in the root of the repository writes this tutorial into a new folder as an Angular project of its own (see [Make a tutorial a project of its own](../README.md#make-a-tutorial-a-project-of-its-own)). By hand:

1. Make the application of 150 (see [Build it yourself from scratch](../150-text-fields/README.md#build-it-yourself-from-scratch)), or eject 150.
2. Add `src/app/document.ts`, and replace `src/app/app.ts` with the code above.
3. Run it:

   ```
   ng serve
   ```
