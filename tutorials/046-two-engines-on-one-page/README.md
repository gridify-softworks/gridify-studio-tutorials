# 046 – Two engines on one page

This tutorial puts two docking engines side by side on one page: the work on the left (two notes and two tools) and the help on the right (three pages). Each engine has its own layout, saved under a key of its own, and its own blocks in the menus; the settings of the engines are shared, and one service follows the active tabs of both. You will learn how to:

- give every engine an id of its own (`engineId`), which all its events carry;
- save the layout of every engine under a key of its own (`layoutStorageKey`), so each comes back after F5 as it was left;
- give the View menu of every engine names of its own (`viewSources="work"`: `grd:tools@work`, `grd:documents@work` and `grd:restore-layout@work`);
- follow the active tab of each engine (`GrdEngineEvents.activeTab('work')`) and the events of both (`GrdEngineEvents.on`, `event.engineId`);
- change a setting of both engines at once (`GrdEngineSettings`).

```
npm run tutorial 046
```

In the root of the repository: one `npm i` there is enough for all the tutorials, and every tutorial has an address of its own (see [the tutorials](../README.md)).

Open http://localhost:30046, hide _Contact_ in the menu **Help**, and press F5.

## The words first

- **An engine** is one `grd-docking-engine`: one layout with its panels, tabs and floating windows. A page can have more than one, side by side or one in a tab of another, and each looks only at its own area: a tab stays in the engine it is in.
- **What belongs to one engine**: its id, its layout and the key it is saved under, its blocks of the View menu, its events and its active tab.
- **What the engines share**: the settings (`GrdEngineSettings`), the registered content (`GrdContentRegistry`) and the theme.

## Step by step

It starts from the application of 015 (the same `app.config.ts`, `main.ts` and `styles.scss`); the two layouts are in the new `src/app/layouts.ts`, and `src/app/app.ts` is new.

### Step 1: two layouts

`src/app/layouts.ts` has a layout for each engine:

```ts
import type { GrdDockContainerNodeInput } from '@gridify/studio';

/** The engine on the left: the work. Two notes as documents, and two tools beside them. */
export const WORK_LAYOUT: GrdDockContainerNodeInput = {
  type: 'row',
  size: 100,
  children: [
    {
      type: 'panel',
      role: 'document',
      size: 65,
      activeTab: 0,
      collapsed: false,
      tabs: [
        {
          role: 'document',
          title: 'Plan',
          tag: 'plan',
          content:
            '<h2>Plan</h2><p>Write the release notes on Monday, and test the shop on Tuesday.</p>',
        },
        {
          role: 'document',
          title: 'Ideas',
          tag: 'ideas',
          content: '<h2>Ideas</h2><p>A search that finds a word as it is typed.</p>',
        },
      ],
    },
    {
      type: 'panel',
      role: 'tool',
      size: 35,
      activeTab: 0,
      collapsed: false,
      tabs: [
        {
          role: 'tool',
          title: 'Outline',
          tag: 'outline',
          content: '<ul><li>Release notes</li><li>Tests of the shop</li></ul>',
        },
        {
          role: 'tool',
          title: 'Tasks',
          tag: 'tasks',
          content: '<ul><li>Write the release notes</li><li>Test the shop</li></ul>',
        },
      ],
    },
  ],
};

/** The engine on the right: the help, three pages as tools, arranged and saved on their own. */
export const HELP_LAYOUT: GrdDockContainerNodeInput = {
  type: 'column',
  size: 100,
  children: [
    {
      type: 'panel',
      role: 'tool',
      size: 60,
      activeTab: 0,
      collapsed: false,
      tabs: [
        {
          role: 'tool',
          title: 'Start',
          tag: 'start',
          content: '<h2>Start</h2><p>Open a note on the left, and keep the help on the right.</p>',
        },
        {
          role: 'tool',
          title: 'Keys',
          tag: 'keys',
          content: '<h2>Keys</h2><p>Alt opens the menu bar, and Ctrl+M maximizes a panel.</p>',
        },
      ],
    },
    {
      type: 'panel',
      role: 'tool',
      size: 40,
      activeTab: 0,
      collapsed: false,
      tabs: [
        {
          role: 'tool',
          title: 'Contact',
          tag: 'contact',
          content: '<h2>Contact</h2><p>Write to the team of the application.</p>',
        },
      ],
    },
  ],
};
```

- **The work** is a row: the notes _Plan_ and _Ideas_ as documents, and the tools _Outline_ and _Tasks_ beside them.
- **The help** is a column of tools: _Start_ and _Keys_ above, _Contact_ under them.
- **A `tag`** on every tool lets the View menu find it: the block `grd:tools` lists the tool tabs of the default layout that have one.

### Step 2: two engines

`src/app/app.ts` puts the engines side by side, in a splitter (`grd-splitter`, as in 043), with a line between them that the user drags:

<!-- prettier-ignore -->
```html
<grd-splitter class="sides" [(columns)]="widths" ariaLabel="Work and help">
  <grd-split-pane>
    <!-- Each engine has its own id, key of its layout, and names for its View menu. -->
    <grd-docking-engine
      engineId="work"
      layoutStorageKey="tutorial-046-work"
      viewSources="work"
      [defaultLayout]="workLayout"
    />
  </grd-split-pane>
  <grd-split-pane>
    <grd-docking-engine
      engineId="help"
      layoutStorageKey="tutorial-046-help"
      viewSources="help"
      [defaultLayout]="helpLayout"
    />
  </grd-split-pane>
</grd-splitter>
```

- **`engineId`** is the id of an engine, and every event of it carries it. Two engines on one page must not share it: `GrdEngineEvents` tells them apart by it, and a second engine with the same id is reported on the console.
- **`layoutStorageKey`** is the key in `localStorage` under which the layout of an engine is saved. Engines without one share the default key, and so one saved layout.
- **`viewSources="work"`** registers the blocks of the View menu of this engine under names of their own: `grd:tools@work`, `grd:documents@work` and `grd:restore-layout@work`. Two engines with the plain names would take each other's place: the name belongs to the one that registered last.

### Step 3: the menus

```ts
/**
 * The menus take the blocks of each engine by their names: grd:tools@work, grd:tools@help, … A
 * `computed`, so the check mark of the focus frame follows the setting.
 */
protected readonly menus = computed<GrdMenu[]>(() => [
  {
    id: 'view',
    label: '&View',
    items: [
      { source: 'grd:tools@work' },
      { separator: true },
      { source: 'grd:restore-layout@work' },
      { separator: true },
      {
        label: 'Focus &frame (both engines)',
        checked: this.settings.showFocusFrame(),
        run: () => this.settings.setShowFocusFrame(!this.settings.showFocusFrame()),
      },
    ],
  },
  { id: 'window', label: '&Window', items: [{ source: 'grd:documents@work' }] },
  {
    id: 'help',
    label: '&Help',
    items: [
      { source: 'grd:tools@help' },
      { separator: true },
      { source: 'grd:restore-layout@help' },
    ],
  },
]);
```

- **View** shows the tools of the work, with a check mark while one is open, and **Restore layout** of the work; **Window** the documents of the work; **Help** the pages of the help and its own **Restore layout**. A menu takes a block by its name, wherever it is.
- **Focus frame (both engines)** changes a setting of `GrdEngineSettings`, the service of the settings of all engines: both engines draw a frame, each around its own panel that had the focus last. The menus are a `computed`, so the check mark follows the setting.

### Step 4: the active tabs and the events

```ts
/** The active tab of each engine, by its id. Made once: a call makes a new signal. */
protected readonly workTab = this.events.activeTab('work');
protected readonly helpTab = this.events.activeTab('help');
protected readonly lastEvent = signal('');

/** The settings of the engines are one service: a change goes to both. */
private readonly settings = inject(GrdEngineSettings);

constructor() {
  // Every change of a layout is saved at once, in both engines: the settings are shared.
  this.settings.setAutoSaveLayout(true);
  // One handler for the events of both engines: engineId says which one it was.
  this.events.on('tabActivated', (event) =>
    this.lastEvent.set(`${event.engineId}: ${event.title} was activated`),
  );
}
```

<!-- prettier-ignore -->
```html
<footer class="status" aria-live="polite">
  <span>Work: {{ workTab()?.title ?? '–' }}</span>
  <span>Help: {{ helpTab()?.title ?? '–' }}</span>
  <span>{{ lastEvent() }}</span>
</footer>
```

- **`GrdEngineEvents.activeTab('work')`** is a signal of the active tab of the engine `work`: the tab of the panel that has the focus there. A call makes a new signal, so the page makes each one once. The help has no active tab before one of its panels gets the focus.
- **`GrdEngineEvents.on`** gets the events of every engine of the page, and `event.engineId` says which one it was.
- **`setAutoSaveLayout(true)`** is a setting of both engines too: every change of a layout is saved at once, each under its own key.

### Step 5: run it

```
npm run tutorial 046
```

## Try it

1. **Click _Ideas_, then _Keys_.** The status line says _Work: Ideas_ and _Help: Keys_, and which engine sent the last event.
2. **Open the menu Help** and choose _Contact_: the page of the help closes. **View** has the tools of the work, and **Window** its documents.
3. **Press F5.** _Contact_ is still closed, and the work is as it was: each engine was saved under its own key (`tutorial-046-work`, `tutorial-046-help`).
4. **Choose Help › Restore layout.** The help comes back as it started, and the work does not change.
5. **Choose View › Focus frame (both engines).** Click into the work and into the help: each engine draws the frame around its own panel that had the focus last.
6. **Drag a note over the help.** It does not dock there: it becomes a floating window of the work, which stays in the area of the work.
7. **Drag the line between the engines.** The work and the help share the width of the page.

## The code

`src/app/app.ts`:

```ts
import { Component, computed, inject, signal } from '@angular/core';
import {
  GrdDockingEngine,
  GrdEngineEvents,
  GrdEngineSettings,
  type GrdMenu,
  GrdMenuBar,
  GrdSplitPane,
  GrdSplitter,
  type GrdSplitTrack,
} from '@gridify/studio';
import { HELP_LAYOUT, WORK_LAYOUT } from './layouts';

@Component({
  selector: 'app-root',
  imports: [GrdDockingEngine, GrdMenuBar, GrdSplitPane, GrdSplitter],
  template: `
    <grd-menu-bar [menus]="menus()" [shortcuts]="true" />

    <!-- Two engines side by side, with a line between them that the user drags. -->
    <grd-splitter class="sides" [(columns)]="widths" ariaLabel="Work and help">
      <grd-split-pane>
        <!-- Each engine has its own id, key of its layout, and names for its View menu. -->
        <grd-docking-engine
          engineId="work"
          layoutStorageKey="tutorial-046-work"
          viewSources="work"
          [defaultLayout]="workLayout"
        />
      </grd-split-pane>
      <grd-split-pane>
        <grd-docking-engine
          engineId="help"
          layoutStorageKey="tutorial-046-help"
          viewSources="help"
          [defaultLayout]="helpLayout"
        />
      </grd-split-pane>
    </grd-splitter>

    <!-- Each engine has its own active tab: the service follows both, by their ids. -->
    <footer class="status" aria-live="polite">
      <span>Work: {{ workTab()?.title ?? '–' }}</span>
      <span>Help: {{ helpTab()?.title ?? '–' }}</span>
      <span>{{ lastEvent() }}</span>
    </footer>
  `,
  styles: `
    :host {
      display: flex;
      flex-direction: column;
      height: 100%;
    }
    .sides {
      flex: 1;
      min-height: 0;
    }
    grd-docking-engine {
      height: 100%;
    }
    .status {
      display: flex;
      gap: 24px;
      padding: 4px 12px;
      border-top: 1px solid var(--grd-border-color);
      background: var(--grd-bg-main);
      color: var(--grd-text-main);
      font-size: 12px;
    }
  `,
})
export class App {
  protected readonly workLayout = WORK_LAYOUT;
  protected readonly helpLayout = HELP_LAYOUT;
  /** The work takes two thirds of the width, and the help the rest. */
  protected readonly widths = signal<readonly GrdSplitTrack[]>(['2fr', '1fr']);

  private readonly events = inject(GrdEngineEvents);
  /** The active tab of each engine, by its id. Made once: a call makes a new signal. */
  protected readonly workTab = this.events.activeTab('work');
  protected readonly helpTab = this.events.activeTab('help');
  protected readonly lastEvent = signal('');

  /** The settings of the engines are one service: a change goes to both. */
  private readonly settings = inject(GrdEngineSettings);

  constructor() {
    // Every change of a layout is saved at once, in both engines: the settings are shared.
    this.settings.setAutoSaveLayout(true);
    // One handler for the events of both engines: engineId says which one it was.
    this.events.on('tabActivated', (event) =>
      this.lastEvent.set(`${event.engineId}: ${event.title} was activated`),
    );
  }

  /**
   * The menus take the blocks of each engine by their names: grd:tools@work, grd:tools@help, … A
   * `computed`, so the check mark of the focus frame follows the setting.
   */
  protected readonly menus = computed<GrdMenu[]>(() => [
    {
      id: 'view',
      label: '&View',
      items: [
        { source: 'grd:tools@work' },
        { separator: true },
        { source: 'grd:restore-layout@work' },
        { separator: true },
        {
          label: 'Focus &frame (both engines)',
          checked: this.settings.showFocusFrame(),
          run: () => this.settings.setShowFocusFrame(!this.settings.showFocusFrame()),
        },
      ],
    },
    { id: 'window', label: '&Window', items: [{ source: 'grd:documents@work' }] },
    {
      id: 'help',
      label: '&Help',
      items: [
        { source: 'grd:tools@help' },
        { separator: true },
        { source: 'grd:restore-layout@help' },
      ],
    },
  ]);
}
```

## How it fits together

- **Each engine is whole on its own.** Its id, its layout and its key, its View menu, its events and its active tab are its own, so two engines do not get in each other's way.
- **The settings are one service.** What `GrdEngineSettings` says goes for every engine of the application; a setting for one engine only is an input of the element (`layoutStorageKey`, `viewSources`).
- **The menus find the engines by names.** A block is registered under a name, and a menu, a ribbon or a toolbar takes it by that name: the application writes no code that knows which engine is where.

## What you get without writing any of it

- **The saving** of every layout under its own key, and **Restore layout** for each.
- **The View menu** of every engine: the check marks of the open tools, the open documents with their access keys, and a tool that comes back to its place.
- **The events** of both engines through one service, and an active tab for each.

## More

- **One engine in a tab of another**: an engine in a component of a tab works the same; the outer engine does not look into it.
- **The ribbon and the toolbar** take the blocks by the same names (`{kind: 'source', source: 'grd:documents@work'}` in a menu of a button).

## Build it yourself

`npm run tutorial:eject 046 path/to/new-folder` writes this tutorial as an Angular project of its own. By hand: start from your application of 015, add `layouts.ts` to `src/app`, and replace `app.ts` with the one of this tutorial.
