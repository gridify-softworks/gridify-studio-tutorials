# 178 – Templates of your own

This tutorial shows the release of an app on one page, with four components of the library, each drawing a part of itself with a template of our own: the content of a step (`grdStepContent`), the look of a card of a board (`grdKanbanCard`), the content of a node of a tree (`grdTreeNode`) and the text of a tab (`grdPropertyPageLabel`). You will learn how to:

- give a component an `<ng-template>` with a directive of the library, and what stays the component's own;
- read the context of a template: the item and what the component knows about it (`let-step let-at="index"`, `let-card let-column="column" let-lifted="lifted"`, `let-node let-row="row"`, `let-page`);
- type the data of a card and of a node as your own (`[grdKanbanCard]="cards()"`, `[grdTreeNode]="areas"`);
- use the signals of the page in a template, so that one change shows everywhere at once.

The components come from their own tutorials: the steps of 051, the board of 172, the tree of 170 and the property sheet of 146.

```
npm run tutorial 178
```

In the root of the repository: one `npm i` there is enough for all the tutorials, and every tutorial has an address of its own (see [the tutorials](../README.md)).

Open http://localhost:30178 and drag _Faster search_ to _Done_.

## Step by step

The application of 150 (or one made by `npm run tutorial:eject 150 path/to/new-folder` in the root of the repository): the same `src/styles.scss`, the release in `src/app/release.ts` and a new `src/app/app.ts`.

### Step 1: the release as data

`src/app/release.ts` has the steps of the release, the tasks of its board, the areas of the product and the teams:

```ts
import type { GrdKanbanCard, GrdKanbanColumn, GrdStepItem, GrdTreeNode } from '@gridify/studio';

/** A team of the release. */
export type Team = 'design' | 'code' | 'test';

/** What the page keeps with a card: who does it, how big it is, and its area and team. */
export interface Task {
  owner: string;
  points: number;
  area: string;
  team: Team;
}

/** The steps of a release, from the plan to the shipping. */
export const STEPS: GrdStepItem[] = [
  { label: 'Plan', description: 'What goes into the release' },
  { label: 'Build', description: 'The tasks of the board' },
  { label: 'Test', description: 'Every area, on every phone' },
  { label: 'Ship', description: 'To the stores' },
];

/** What to do in each step: the content of the current step. */
export const TODO = [
  'Agree on the tasks with the teams, and put them on the board.',
  'Move every task to Done. A task in Doing has an owner who works on it.',
  'Test every area of the app; an area with open tasks is not ready.',
  'Send the app to the stores, and tell the customers what is new.',
];

export const COLUMNS: GrdKanbanColumn[] = [
  { id: 'todo', title: 'To do' },
  { id: 'doing', title: 'Doing', limit: 3 },
  { id: 'done', title: 'Done' },
];

/** The tasks of the release. The data of a card is our own: the template of the card shows it. */
export const CARDS: GrdKanbanCard<Task>[] = [
  {
    id: 't1',
    column: 'todo',
    title: 'New sign-in page',
    data: { owner: 'Eva Müller', points: 5, area: 'signin', team: 'design' },
  },
  {
    id: 't2',
    column: 'todo',
    title: 'Search by voice',
    data: { owner: 'Jan Novák', points: 8, area: 'search', team: 'code' },
  },
  {
    id: 't3',
    column: 'doing',
    title: 'Dark theme of the settings',
    data: { owner: 'Lea Svoboda', points: 3, area: 'settings', team: 'design' },
  },
  {
    id: 't4',
    column: 'doing',
    title: 'Faster search',
    data: { owner: 'Tom Berg', points: 5, area: 'search', team: 'code' },
  },
  {
    id: 't5',
    column: 'todo',
    title: 'Tests of the shop',
    data: { owner: 'Ana Silva', points: 3, area: 'shop', team: 'test' },
  },
  {
    id: 't6',
    column: 'done',
    title: 'New home page',
    data: { owner: 'Ken Ito', points: 2, area: 'home', team: 'design' },
  },
];

/** The areas of the product: the app and the web, with their parts. */
export const AREAS: GrdTreeNode[] = [
  {
    id: 'app',
    label: 'App',
    children: [
      { id: 'signin', label: 'Sign in' },
      { id: 'search', label: 'Search' },
      { id: 'settings', label: 'Settings' },
    ],
  },
  {
    id: 'web',
    label: 'Web',
    children: [
      { id: 'home', label: 'Home page' },
      { id: 'shop', label: 'Shop' },
    ],
  },
];

/** The teams, with their color and their people. */
export const TEAMS: { id: Team; name: string; color: string; people: string[] }[] = [
  {
    id: 'design',
    name: 'Design',
    color: '#d97706',
    people: ['Eva Müller', 'Lea Svoboda', 'Ken Ito'],
  },
  { id: 'code', name: 'Code', color: '#2563eb', people: ['Jan Novák', 'Tom Berg'] },
  { id: 'test', name: 'Test', color: '#059669', people: ['Ana Silva'] },
];
```

- **`Task`** is what the page keeps with a card (`data`): its owner, its size in points, its area and its team. The board does not know these fields; the template of the card shows them.
- **`STEPS`** and **`TODO`** are the steps and what to do in each; **`AREAS`** are the nodes of the tree, and **`TEAMS`** the pages of the sheet.

### Step 2: the content of a step

`src/app/app.ts` gives the row of steps a template:

<!-- prettier-ignore -->
```html
<grd-steps orientation="vertical" [steps]="steps" [(current)]="current">
  <!-- The content of the current step: it stands under its label, and moves with it. -->
  <ng-template grdStepContent let-step let-at="index">
    <p class="todo">{{ todo[at] }}</p>
    <grd-button
      [label]="at < steps.length - 1 ? step.label + ' is done' : 'Ship it'"
      variant="primary"
      (pressed)="current.set(at + 1)"
    />
  </ng-template>
</grd-steps>
```

- **`grdStepContent`** on an `<ng-template>` between the tags of `grd-steps` is the content of the **current** step. It stands under the label of that step, beside the line to the next one, and moves with the current step. Only a row that goes down shows it (`orientation="vertical"`).
- **`let-step`** is the step (`GrdStepItem`), **`let-at="index"`** its place from 0. The button writes the next index into `current`, the signal of `[(current)]`.
- The markers, the line and the labels stay the row's own.

### Step 3: a card of your own

<!-- prettier-ignore -->
```html
<grd-kanban
  class="board"
  [columns]="columns"
  [cards]="cards()"
  (cardMoved)="move($event)"
>
  <!-- A card of our own: its title, the owner, and its size; a check when it is done. -->
  <ng-template
    [grdKanbanCard]="cards()"
    let-card
    let-column="column"
    let-lifted="lifted"
  >
    <div class="card" [class.lifted]="lifted">
      <div class="title">
        @if (column.id === 'done') {
          <span class="check" aria-hidden="true">✓</span>
        }
        {{ card.title }}
      </div>
      <div class="meta">
        <grd-avatar [name]="card.data?.owner" size="small" />
        <span>{{ card.data?.owner }}</span>
        <grd-badge
          [count]="card.data?.points ?? 0"
          [label]="card.data?.points + ' points'"
        />
      </div>
    </div>
  </ng-template>
</grd-kanban>
```

- By default a card is its title, its description and its tags. **`grdKanbanCard`** draws something else in the card: here the title, the avatar of the owner and the points as a badge.
- **`let-card`** is the card, **`let-column="column"`** the column it is drawn in (for the copy that follows the pointer: the column it is over), and **`let-lifted="lifted"`** whether the card is held. A card in _Done_ gets a check.
- **`[grdKanbanCard]="cards()"`** tells the compiler the type of `card.data`: `Task`, so `card.data?.owner` is checked.
- The frame, the stripe, the grip, the menu button, the focus ring and the drag stay the board's own.

### Step 4: a node of your own

<!-- prettier-ignore -->
```html
<grd-tree [nodes]="areas" [(expanded)]="open" ariaLabel="Areas">
  <!-- A node of our own: its label, and its open tasks, counted from the cards. -->
  <ng-template [grdTreeNode]="areas" let-node let-row="row">
    <span [class.parent]="row.depth === 0">{{ node.label }}</span>
    @if (openTasks()[node.id]; as count) {
      <span class="count">{{ count }} open</span>
    } @else if (row.depth > 0) {
      <span class="ready">ready</span>
    }
  </ng-template>
</grd-tree>
```

- **`grdTreeNode`** replaces the label and the description of a node; the twisty, the box, the icon and the badge stay the tree's own.
- **`let-node`** is the node, and **`let-row="row"`** its row: `depth` (0 at the top), `open` and `parent`. The context also has `filter`, the text of the filter, and `selected`.
- The template reads **`openTasks()`**, a signal of the page: the open tasks of every area, counted from the cards of the board.

### Step 5: a tab of your own

<!-- prettier-ignore -->
```html
<grd-property-sheet [(selected)]="team">
  @for (item of teams; track item.id) {
    <grd-property-page [name]="item.id" [label]="item.name">
      <!-- The tab of our own: a dot in the color of the team, and its open tasks. -->
      <ng-template grdPropertyPageLabel let-page>
        <span class="dot" [style.background]="item.color"></span>
        {{ page.label() }}
        <span class="count">{{ teamTasks()[item.id] }}</span>
      </ng-template>
      <ul class="people">
        @for (person of item.people; track person) {
          <li><grd-avatar [name]="person" size="small" decorative /> {{ person }}</li>
        }
      </ul>
    </grd-property-page>
  }
</grd-property-sheet>
```

- **`grdPropertyPageLabel`** between the tags of a page is the text of its tab: a dot in the color of the team, the label, and the open tasks of the team. The icon and the badge would stay the sheet's own.
- **`let-page`** is the page itself (`GrdPropertyPage`), so `page.label()` is its label. `item`, the team of the `@for`, is there too: a template sees everything that its place in the template of the page sees.

### Step 6: one change, everywhere

The board tells a move, and the page moves the card in its list. The counts are computed signals of the cards, so the templates of the tree and of the tabs follow at once:

```ts
/** The cards that are not done yet. */
private readonly unfinished = computed(() =>
  this.cards().filter((card) => card.column !== 'done'),
);

/** The open tasks of every area, by its id; a parent counts the tasks of its children. */
protected readonly openTasks = computed(() => {
  const counts: Record<string, number> = {};
  for (const card of this.unfinished()) {
    const area = card.data?.area ?? '';
    const parent = AREAS.find((node) => node.children?.some((child) => child.id === area));
    for (const id of [area, parent?.id ?? '']) counts[id] = (counts[id] ?? 0) + 1;
  }
  return counts;
});

/** The open tasks of every team. */
protected readonly teamTasks = computed(() => {
  const counts: Record<Team, number> = { design: 0, code: 0, test: 0 };
  for (const card of this.unfinished()) if (card.data) counts[card.data.team]++;
  return counts;
});

/** The board tells a move; the page moves the card in its list. */
```

```ts
/** The board tells a move; the page moves the card in its list. */
protected move(move: GrdKanbanMove<Task>): void {
  this.cards.set([...grdKanbanApplyMove(this.cards(), move)]);
}
```

### Step 7: run it

```
npm run tutorial 178
```

## Try it

1. **Drag _Faster search_ from _Doing_ to _Done_.** It gets a check before its title. Under _Areas_, _App_ says 3 open and _Search_ 1 open; the tab _Code_ says 1.
2. **Drag _Tests of the shop_ to _Done_.** _Shop_ says _ready_ now, and the tab _Test_ 0.
3. **Press _Build is done_.** _Test_ is the current step, and its content moves with it: what to do, and _Test is done_.
4. **Use the keys on the board.** Click a card: Space lifts it, the arrows move it, and Space puts it down; Escape puts it back.
5. **Choose the tab _Code_.** Its people are the page; the dot and the count of every tab stay.
6. **Switch the theme to IDE Dark** in the header. The cards, the nodes and the tabs take the colors of the theme; the dots keep the colors of the teams.

## The code

`src/app/app.ts`:

```ts
import { Component, computed, signal } from '@angular/core';
import {
  GrdAppHeader,
  GrdAvatar,
  GrdBadge,
  GrdButton,
  GrdGroupBox,
  GrdKanban,
  type GrdKanbanCard,
  GrdKanbanCardTemplate,
  type GrdKanbanMove,
  grdKanbanApplyMove,
  GrdPropertyPage,
  GrdPropertyPageLabelTemplate,
  GrdPropertySheet,
  GrdStepContent,
  GrdSteps,
  GrdTree,
  GrdTreeNodeTemplate,
} from '@gridify/studio';
import { AREAS, CARDS, COLUMNS, STEPS, type Task, type Team, TEAMS, TODO } from './release';

@Component({
  selector: 'app-root',
  imports: [
    GrdAppHeader,
    GrdAvatar,
    GrdBadge,
    GrdButton,
    GrdGroupBox,
    GrdKanban,
    GrdKanbanCardTemplate,
    GrdPropertyPage,
    GrdPropertyPageLabelTemplate,
    GrdPropertySheet,
    GrdStepContent,
    GrdSteps,
    GrdTree,
    GrdTreeNodeTemplate,
  ],
  template: `
    <grd-app-header
      productName="Release 4.2"
      subtitle="templates of your own"
      icon="grd:logo"
      preferences="theme density"
    />
    <main>
      <div class="page">
        <p>
          Four components of the library, each with a template of our own: the steps show what to
          do, the cards show their owner and size, the areas count their open tasks, and the tabs of
          the teams do too. Drag a card to Done, and watch the counts.
        </p>

        <div class="grid">
          <grd-group-box class="tasks" heading="Tasks" icon="grd:document">
            <grd-kanban
              class="board"
              [columns]="columns"
              [cards]="cards()"
              (cardMoved)="move($event)"
            >
              <!-- A card of our own: its title, the owner, and its size; a check when it is done. -->
              <ng-template
                [grdKanbanCard]="cards()"
                let-card
                let-column="column"
                let-lifted="lifted"
              >
                <div class="card" [class.lifted]="lifted">
                  <div class="title">
                    @if (column.id === 'done') {
                      <span class="check" aria-hidden="true">✓</span>
                    }
                    {{ card.title }}
                  </div>
                  <div class="meta">
                    <grd-avatar [name]="card.data?.owner" size="small" />
                    <span>{{ card.data?.owner }}</span>
                    <grd-badge
                      [count]="card.data?.points ?? 0"
                      [label]="card.data?.points + ' points'"
                    />
                  </div>
                </div>
              </ng-template>
            </grd-kanban>
          </grd-group-box>

          <grd-group-box class="steps" heading="Steps" icon="grd:clock">
            <grd-steps orientation="vertical" [steps]="steps" [(current)]="current">
              <!-- The content of the current step: it stands under its label, and moves with it. -->
              <ng-template grdStepContent let-step let-at="index">
                <p class="todo">{{ todo[at] }}</p>
                <grd-button
                  [label]="at < steps.length - 1 ? step.label + ' is done' : 'Ship it'"
                  variant="primary"
                  (pressed)="current.set(at + 1)"
                />
              </ng-template>
            </grd-steps>
          </grd-group-box>

          <grd-group-box heading="Areas" icon="grd:tool">
            <grd-tree [nodes]="areas" [(expanded)]="open" ariaLabel="Areas">
              <!-- A node of our own: its label, and its open tasks, counted from the cards. -->
              <ng-template [grdTreeNode]="areas" let-node let-row="row">
                <span [class.parent]="row.depth === 0">{{ node.label }}</span>
                @if (openTasks()[node.id]; as count) {
                  <span class="count">{{ count }} open</span>
                } @else if (row.depth > 0) {
                  <span class="ready">ready</span>
                }
              </ng-template>
            </grd-tree>
          </grd-group-box>

          <grd-group-box heading="Teams" icon="grd:users">
            <grd-property-sheet [(selected)]="team">
              @for (item of teams; track item.id) {
                <grd-property-page [name]="item.id" [label]="item.name">
                  <!-- The tab of our own: a dot in the color of the team, and its open tasks. -->
                  <ng-template grdPropertyPageLabel let-page>
                    <span class="dot" [style.background]="item.color"></span>
                    {{ page.label() }}
                    <span class="count">{{ teamTasks()[item.id] }}</span>
                  </ng-template>
                  <ul class="people">
                    @for (person of item.people; track person) {
                      <li><grd-avatar [name]="person" size="small" decorative /> {{ person }}</li>
                    }
                  </ul>
                </grd-property-page>
              }
            </grd-property-sheet>
          </grd-group-box>
        </div>
      </div>
    </main>
  `,
  styles: `
    /* The board across the page; under it the steps, and the areas over the teams. */
    .grid {
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      align-items: start;
      gap: 16px;
    }
    .tasks {
      grid-column: 1 / -1;
    }
    .steps {
      grid-row: span 2;
    }
    @media (max-width: 700px) {
      .grid {
        grid-template-columns: minmax(0, 1fr);
      }
      .steps {
        grid-row: auto;
      }
    }
    /* The board takes the height of its place: the page gives it one. */
    .board {
      display: block;
      height: 22em;
    }
    .card {
      display: grid;
      gap: 6px;
    }
    .card.lifted {
      opacity: 0.8;
    }
    .title {
      font-weight: 600;
    }
    .check {
      color: #059669;
    }
    .meta {
      display: flex;
      align-items: center;
      gap: 6px;
      font-size: 0.9em;
    }
    .meta grd-badge {
      margin-left: auto;
    }
    .todo {
      margin: 4px 0 8px;
    }
    .parent {
      font-weight: 600;
    }
    .count,
    .ready {
      margin-left: 8px;
      font-size: 0.85em;
      opacity: 0.75;
    }
    .ready {
      color: #059669;
      opacity: 1;
    }
    .dot {
      display: inline-block;
      width: 8px;
      height: 8px;
      margin-right: 6px;
      border-radius: 50%;
    }
    .people {
      display: grid;
      gap: 6px;
      margin: 0;
      padding: 0;
      list-style: none;
    }
    .people li {
      display: flex;
      align-items: center;
      gap: 8px;
    }
  `,
})
export class App {
  protected readonly steps = STEPS;
  protected readonly todo = TODO;
  protected readonly columns = COLUMNS;
  protected readonly areas = AREAS;
  protected readonly teams = TEAMS;

  /** The step of the release that is current: the second one, Build. */
  protected readonly current = signal(1);
  protected readonly cards = signal<GrdKanbanCard<Task>[]>(CARDS);
  protected readonly open = signal<ReadonlySet<string>>(new Set(['app', 'web']));
  protected readonly team = signal<string | null>('design');

  /** The cards that are not done yet. */
  private readonly unfinished = computed(() =>
    this.cards().filter((card) => card.column !== 'done'),
  );

  /** The open tasks of every area, by its id; a parent counts the tasks of its children. */
  protected readonly openTasks = computed(() => {
    const counts: Record<string, number> = {};
    for (const card of this.unfinished()) {
      const area = card.data?.area ?? '';
      const parent = AREAS.find((node) => node.children?.some((child) => child.id === area));
      for (const id of [area, parent?.id ?? '']) counts[id] = (counts[id] ?? 0) + 1;
    }
    return counts;
  });

  /** The open tasks of every team. */
  protected readonly teamTasks = computed(() => {
    const counts: Record<Team, number> = { design: 0, code: 0, test: 0 };
    for (const card of this.unfinished()) if (card.data) counts[card.data.team]++;
    return counts;
  });

  /** The board tells a move; the page moves the card in its list. */
  protected move(move: GrdKanbanMove<Task>): void {
    this.cards.set([...grdKanbanApplyMove(this.cards(), move)]);
  }
}
```

## How it fits together

- **A template is part of the page.** It is written in the template of the page, so it sees the signals and the methods of the page, and the variables of the `@for` around it. Only the context (`let-…`) comes from the component.
- **The component keeps its behavior.** The drag of the board, the keys of the tree, the tabs of the sheet and the line of the steps are the same with a template as without one: the template draws only its part.
- **A template is drawn again** when what it reads changes: a moved card changes the counts of the tree and of the tabs without any code that tells them.

## What you get without writing any of it

- **The keys** of the board (Space, the arrows, Escape), of the tree and of the tabs, and the order of the focus.
- **A screen reader** hears a card by its title, a node by its label and a tab by its text: the text of the template is what it reads.
- **The theme and the density**, as in 150.

## More

- **More templates**: `grdTreeToolbar` for buttons in the bar of a tree, `grdPropertyPageContent` for a page made when it is first shown (146), `grdGalleryItem` for a tile of a gallery (104).
- **A template from data**: a page made from `pages` of a sheet takes `labelTemplate`, a `TemplateRef` of the page (147).

## Build it from 150

The quick way: `npm run tutorial:eject 178 path/to/new-folder` in the root of the repository writes this tutorial into a new folder as an Angular project of its own (see [Make a tutorial a project of its own](../README.md#make-a-tutorial-a-project-of-its-own)). By hand:

1. Make the application of 150 (see [Build it yourself from scratch](../150-text-fields/README.md#build-it-yourself-from-scratch)), or eject 150.
2. Add `src/app/release.ts`, and replace `src/app/app.ts` with the code above.
3. Run it:

   ```
   ng serve
   ```
