# 148 – Resizable panes

This tutorial shows how to cut a part of a page into panes that the user makes larger and smaller. You will learn how to:

- cut a place into columns and rows of panes (`grd-splitter`, `grd-split-pane`), with sizes in pixels and in shares of the rest (`220px`, `1fr`);
- let a pane cover two rows, so that a line stops at another one (`rowSpan`);
- give a track limits, and lock a track (`{ size, min, max }`, `resizable: false`);
- keep the sizes the user dragged, also after F5 (`[(columns)]`, `[(rows)]`, `localStorage`);
- move a line with the keys, draw the lines only while they are used, lock all of them, and hear when a drag ends (`showLines`, `disabled`, `resized`).

The tutorial is from the series about the layout of a page (141–149); it is the application of 141 with another page. 043 cuts a tab of the docking engine with a splitter; this one goes deeper.

```
npm run tutorial 148
```

In the root of the repository: one `npm i` there is enough for all the tutorials, and every tutorial has an address of its own (see [the tutorials](../README.md)).

Open http://localhost:30148, drag the line between the folders and the messages, and press F5: the panes keep their sizes.

## Step by step

The application of 141 (or one made by `npm run tutorial:eject 141 path/to/new-folder` in the root of the repository): the same `src/styles.scss`, a new `src/app/app.ts`.

### Step 1: a place with a height

`grd-splitter` is as large as its place: as wide and as high. A page that scrolls gives it no height of its own, so its place has one:

```html
<div
  style="
    height: 24em;
    overflow: hidden;
    border: 1px solid var(--grd-border-color);
    border-radius: 8px;
    background: var(--grd-bg-panel);
  "
>
  <grd-splitter>…</grd-splitter>
</div>
```

### Step 2: columns, rows and panes

`columns` and `rows` are lists of tracks. A track is a size: a CSS length (`220px`, `20%`, `15rem`), a share of what is left (`1fr`), or a number of pixels. Several columns and several rows make a grid, with a line between every two tracks:

```ts
const COLUMNS: GrdSplitTrack[] = [
  { size: '220px', min: 160, max: 360 },
  '1fr',
  { size: '48px', resizable: false },
];
const ROWS: GrdSplitTrack[] = ['2fr', '3fr'];
```

A `grd-split-pane` is the place of its content in the grid. Without `column` and `row`, a pane takes the first free place in the order of reading. `rowSpan` makes it cover two rows: the folders and the tools stand from the top to the bottom, and the line between the messages and the message stops at the line of the folders, a T:

```html
<grd-split-pane [rowSpan]="2">
  <grd-stack style="padding: 8px 12px">
    <b>Folders</b>
    …
  </grd-stack>
</grd-split-pane>
<grd-split-pane>…</grd-split-pane>
<grd-split-pane [rowSpan]="2">…</grd-split-pane>
<grd-split-pane>…</grd-split-pane>
```

A pane scrolls its content when it is too big.

### Step 3: limits and a locked track

A track can be an object: `min` and `max` are limits in pixels for a drag (without `min`, the `minSize` of the splitter, 48 px), and `resizable: false` locks it. The folders stay between 160 and 360 px; the tools keep 48 px, and no line stands beside them.

A drag keeps the unit of every track: the folders stay in pixels, and the rows stay shares, `2fr 3fr` becomes something like `2.658fr 2.342fr`, and the two shares together are still five.

### Step 4: the sizes are the model

`[(columns)]` and `[(rows)]` are two-way: a drag writes the sizes back into the signals, and the page can write them (Reset). The page keeps them in `localStorage`, so they are there again after F5:

```ts
protected readonly columns = signal<readonly GrdSplitTrack[]>(
  kept('tutorial-148-columns', COLUMNS),
);
protected readonly rows = signal<readonly GrdSplitTrack[]>(kept('tutorial-148-rows', ROWS));

constructor() {
  // Every change of the sizes is kept, so it is there again after F5.
  effect(() => {
    const columns = JSON.stringify(this.columns());
    const rows = JSON.stringify(this.rows());
    try {
      localStorage.setItem('tutorial-148-columns', columns);
      localStorage.setItem('tutorial-148-rows', rows);
    } catch {
      // A browser that keeps nothing (a blocked storage): the sizes last until the page closes.
    }
  });
}
```

`kept()` reads them back, or gives the sizes the page starts with. A browser that blocks the storage keeps nothing: the page works as before, and F5 starts with the first sizes.

### Step 5: the lines

```html
<grd-splitter
  [(columns)]="columns"
  [(rows)]="rows"
  [showLines]="lines()"
  [disabled]="locked()"
  (resized)="told($event)"
>
  …
</grd-splitter>
```

- A line is drawn in the colour of the borders, and lit in the accent while the pointer is on it, while it is dragged and while it has the focus. `[showLines]="false"` draws it only then.
- A line takes the focus with Tab: the arrows move it by 10 pixels, with Shift by 50, Home and End as far as the limits allow. A screen reader hears _Resize columns_ or _Resize rows_.
- At the crossing of two lines a press moves both.
- `disabled` takes all the lines away.
- `resized` comes when a drag is let go or a key moved a line, with the tracks of both axes.

## Try it

1. **Drag the line between the folders and the messages.** The folders stop at 360 px. The line under the box says the new sizes, and _resized_.
2. **Drag the line between the messages and the message**, and the crossing of the two lines.
3. **Put the focus on a line with Tab** and press the arrows, Shift with the arrows, Home and End.
4. **Press F5.** The panes keep their sizes. **Reset the sizes** gives back the first ones.
5. **Turn off Lines while nothing is on them**, and move the pointer over the places of the lines.
6. **Turn on Locked.** No line can be dragged.

## The code

`src/app/app.ts`:

```ts
import { Component, effect, signal } from '@angular/core';
import {
  GrdAppHeader,
  GrdButton,
  type GrdSplitResize,
  GrdSplitPane,
  GrdSplitter,
  type GrdSplitTrack,
  GrdStack,
  GrdSwitch,
} from '@gridify/studio';

/** The sizes the page starts with: the folders between 160 and 360 px, the tools locked at 48 px. */
const COLUMNS: GrdSplitTrack[] = [
  { size: '220px', min: 160, max: 360 },
  '1fr',
  { size: '48px', resizable: false },
];
const ROWS: GrdSplitTrack[] = ['2fr', '3fr'];

/** Sizes kept in localStorage under a key, or the ones the page starts with. */
function kept(key: string, start: GrdSplitTrack[]): GrdSplitTrack[] {
  try {
    const text = localStorage.getItem(key);
    return text ? (JSON.parse(text) as GrdSplitTrack[]) : start;
  } catch {
    return start;
  }
}

@Component({
  selector: 'app-root',
  imports: [GrdAppHeader, GrdButton, GrdSplitPane, GrdSplitter, GrdStack, GrdSwitch],
  template: `
    <grd-app-header
      productName="Resizable panes"
      subtitle="the splitter"
      icon="grd:logo"
      preferences="theme density"
    />
    <main>
      <grd-stack class="page" gap="24px">
        <p>
          A splitter cuts its place into panes by lines that the user drags. Drag the lines between
          the folders, the messages and the message, or the crossing of two lines.
        </p>

        <grd-stack direction="row" gap="8px" align="last-baseline" wrap>
          <grd-button label="Reset the sizes" (pressed)="reset()" />
          <grd-switch label="Lines while nothing is on them" [(checked)]="lines" />
          <grd-switch label="Locked" [(checked)]="locked" />
        </grd-stack>

        <div
          style="
            height: 24em;
            overflow: hidden;
            border: 1px solid var(--grd-border-color);
            border-radius: 8px;
            background: var(--grd-bg-panel);
          "
        >
          <grd-splitter
            [(columns)]="columns"
            [(rows)]="rows"
            [showLines]="lines()"
            [disabled]="locked()"
            (resized)="told($event)"
          >
            <grd-split-pane [rowSpan]="2">
              <grd-stack style="padding: 8px 12px">
                <b>Folders</b>
                @for (folder of folders; track folder) {
                  <span>{{ folder }}</span>
                }
              </grd-stack>
            </grd-split-pane>
            <grd-split-pane>
              <grd-stack style="padding: 8px 12px">
                <b>Messages</b>
                @for (subject of subjects; track subject) {
                  <span>{{ subject }}</span>
                }
              </grd-stack>
            </grd-split-pane>
            <grd-split-pane [rowSpan]="2">
              <grd-stack
                align="center"
                style="padding: 8px 0; height: 100%; background: var(--grd-bg-header)"
              >
                <span title="Tools">⚙</span>
              </grd-stack>
            </grd-split-pane>
            <grd-split-pane>
              <grd-stack style="padding: 8px 12px">
                <b>The message</b>
                <p>
                  The sizes of the panes are the model of the splitter: they are written back after
                  every drag, kept in localStorage, and there again after F5.
                </p>
              </grd-stack>
            </grd-split-pane>
          </grd-splitter>
        </div>

        <grd-stack>
          <b>What the splitter told</b>
          <code>columns: {{ format(columns()) }}</code>
          <code>rows: {{ format(rows()) }}</code>
          <span aria-live="polite">{{ said() }}</span>
        </grd-stack>
      </grd-stack>
    </main>
  `,
})
export class App {
  protected readonly folders = ['Inbox', 'Drafts', 'Sent', 'Archive', 'Spam'];
  protected readonly subjects = [
    'The offer for May',
    'Lunch on Friday?',
    'Your invoice',
    'Holiday photos',
  ];

  /** The sizes, two-way: a drag writes them, the page writes them on Reset. */
  protected readonly columns = signal<readonly GrdSplitTrack[]>(
    kept('tutorial-148-columns', COLUMNS),
  );
  protected readonly rows = signal<readonly GrdSplitTrack[]>(kept('tutorial-148-rows', ROWS));
  protected readonly lines = signal(true);
  protected readonly locked = signal(false);
  /** What the page was told last. */
  protected readonly said = signal('');

  constructor() {
    // Every change of the sizes is kept, so it is there again after F5.
    effect(() => {
      const columns = JSON.stringify(this.columns());
      const rows = JSON.stringify(this.rows());
      try {
        localStorage.setItem('tutorial-148-columns', columns);
        localStorage.setItem('tutorial-148-rows', rows);
      } catch {
        // A browser that keeps nothing (a blocked storage): the sizes last until the page closes.
      }
    });
  }

  /** resized comes when a drag is let go, or when a key moved a line. */
  protected told(resize: GrdSplitResize): void {
    this.said.set(`resized: ${resize.columns.length} columns, ${resize.rows.length} rows`);
  }

  protected reset(): void {
    this.columns.set(COLUMNS);
    this.rows.set(ROWS);
    this.said.set('');
  }

  /** The sizes as text: a size, or the size of an object with its limits. */
  protected format(tracks: readonly GrdSplitTrack[]): string {
    return tracks
      .map((track) => (typeof track === 'object' ? String(track.size) : String(track)))
      .join(', ');
  }
}
```

`src/styles.scss` is the one of 141.

## How it fits together

- **A CSS grid.** The columns and the rows are the tracks of a grid, and the lines are the tracks between the panes, so lines cross and a pane can span. It is built the way the docking engine is.
- **Three modes without a setting.** Several columns and one row are panes side by side, one column and several rows are panes one above another, and several of both are a grid.
- **The sizes are data.** Plain values in a list, in the units they were written in, so the page keeps them where it wants: `localStorage`, a setting of the user, a server.
- **The engine and the splitter.** The engine arranges the tabs of an application (040–045); a splitter arranges the inside of one part of a page.

## What you get without writing any of it

- **The drag**: counted from where it began, stopped by the limits, both lines at a crossing, the units kept.
- **The keys and accessibility**: a focusable `separator` with its orientation, its name and its value, the arrows, Shift, Home and End, right-to-left text followed.
- **The look**: the lines in the colour of the borders and in the accent while they are used, in every theme, and in forced colours as well.

## Build it from 141

The quick way: `npm run tutorial:eject 148 path/to/new-folder` in the root of the repository writes this tutorial into a new folder as an Angular project of its own (see [Make a tutorial a project of its own](../README.md#make-a-tutorial-a-project-of-its-own)). By hand:

1. Make the application of 141 (see [Build it yourself from scratch](../141-columns-and-rows/README.md#build-it-yourself-from-scratch)), or eject 141.
2. Replace `src/app/app.ts` with the code above.
3. Run it:

   ```
   ng serve
   ```
