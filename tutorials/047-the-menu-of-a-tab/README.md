# 047 – The menu of a tab

This tutorial gives the menu of a tab items of the application. The files of a workspace are documents in a docking engine, with the Explorer and the Output as tools. The menu of a file has the items of the engine without _Close all tabs_, and three of our own: _Reveal in Explorer_, _Copy the path_ and _Duplicate_; the Output has an item to clear it, and the Explorer has no menu at all. You will learn how to:

- give the engine a function that makes the menu of every tab (`tabMenuItems`, `GrdTabMenuContext`: the tab and the items of the engine);
- add items of your own, leave an item of the engine out by its id (`GRD_TAB_MENU_ITEM.closeAll`), and make the menu by the role or the tag of the tab;
- take the menu away from one tab (`tabMenu: false`) or from all of them, and choose where the button of the menu is (`showMenuButton`).

```
npm run tutorial 047
```

In the root of the repository: one `npm i` there is enough for all the tutorials, and every tutorial has an address of its own (see [the tutorials](../README.md)).

Open http://localhost:30047 and press the right mouse button on the tab _budget.csv_.

## The words first

- **The menu of a tab** opens with the right mouse button on the tab, with the Menu key or Shift+F10 on a tab that has the focus, and with its button, the three dots next to the cross. A floating window has the same menu on its header.
- **The items of the engine** are Close, Close others, Close tabs to the left and to the right, Close all tabs, Detach to a floating window (Dock back in a floating window) and Maximize or Restore, each where it can do something. Each has an id (`GRD_TAB_MENU_ITEM`).
- **The items of the application** are any items of a menu (`GrdMenuItem`): a command, a line, a submenu, a named block.

## Step by step

It starts from the application of 015 (the same `app.config.ts`, `main.ts` and `styles.scss`); `src/app/workspace.ts`, `src/app/explorer-tool.ts`, `src/app/output-tool.ts`, `src/app/layout.ts` and `src/app/app.ts` are new.

### Step 1: the workspace

`src/app/workspace.ts` has the files and what the tools show:

```ts
import { Injectable, signal } from '@angular/core';

/** A file of the workspace: its path (the tag of its tab), its name and what it shows. */
export interface WorkspaceFile {
  path: string;
  name: string;
  html: string;
}

export const FILES: readonly WorkspaceFile[] = [
  {
    path: 'docs/report.md',
    name: 'report.md',
    html: '<h2>Report</h2><p>Sales grew by a tenth in the autumn.</p>',
  },
  {
    path: 'data/budget.csv',
    name: 'budget.csv',
    html: '<h2>Budget</h2><p>Rent 1200, travel 300, books 80.</p>',
  },
  {
    path: 'notes.txt',
    name: 'notes.txt',
    html: '<h2>Notes</h2><p>Call the printer on Friday.</p>',
  },
];

/** What the tools show: the file that was revealed in the Explorer, and the lines of the Output. */
@Injectable({ providedIn: 'root' })
export class Workspace {
  readonly revealed = signal<string | null>(null);
  readonly lines = signal<string[]>([]);

  write(line: string): void {
    this.lines.update((lines) => [...lines, line]);
  }

  clear(): void {
    this.lines.set([]);
  }
}
```

- **A file** has a path, a name and its content; the path is the `tag` of its tab, so the menu finds the file by it.
- **`Workspace`** keeps the file that was revealed in the Explorer, and the lines of the Output. `src/app/explorer-tool.ts` lists the files and marks the revealed one, and `src/app/output-tool.ts` writes the lines.

### Step 2: the layout

```ts
import type { GrdDockContainerNodeInput } from '@gridify/studio';
import { ExplorerTool } from './explorer-tool';
import { OutputTool } from './output-tool';
import { FILES } from './workspace';

/** The Explorer on the left, the files in the middle, and the Output under them. */
export const LAYOUT: GrdDockContainerNodeInput = {
  type: 'column',
  size: 100,
  children: [
    {
      type: 'row',
      size: 70,
      children: [
        {
          type: 'panel',
          role: 'tool',
          size: 25,
          activeTab: 0,
          collapsed: false,
          // The Explorer has no menu at all: the right mouse button leaves the menu of the browser.
          tabs: [
            {
              role: 'tool',
              title: 'Explorer',
              tag: 'explorer',
              componentType: ExplorerTool,
              tabMenu: false,
            },
          ],
        },
        {
          type: 'panel',
          role: 'document',
          size: 75,
          activeTab: 0,
          collapsed: false,
          // The tag of a file is its path: the menu finds the file by it.
          tabs: FILES.map((file) => ({
            role: 'document' as const,
            title: file.name,
            tag: file.path,
            content: file.html,
          })),
        },
      ],
    },
    {
      type: 'panel',
      role: 'tool',
      size: 30,
      activeTab: 0,
      collapsed: false,
      tabs: [{ role: 'tool', title: 'Output', tag: 'output', componentType: OutputTool }],
    },
  ],
};
```

- **`tabMenu: false`** on the tab of the Explorer takes its menu away: no button, and the right mouse button leaves the menu of the browser.
- **The files** are documents with their paths as tags.

### Step 3: the menu of a tab

`src/app/app.ts` gives the engine the function:

<!-- prettier-ignore -->
```html
<grd-docking-engine [defaultLayout]="layout" [tabMenuItems]="tabMenu" />
```

```ts
/**
 * The menu of a tab: it gets the tab and the items of the engine, and gives back the items to
 * show. A document has the items of the engine without Close all tabs, and three of our own; the
 * Output has one more item; any other tab has the items of the engine as they are.
 */
protected readonly tabMenu: GrdTabMenuItems = ({ tab, items }) => {
  if (tab.role === 'document') {
    return [
      ...items.filter((item) => item.id !== GRD_TAB_MENU_ITEM.closeAll),
      { separator: true },
      { label: 'Reveal in &Explorer', run: () => this.reveal(tab) },
      { label: 'Copy the &path', run: () => this.copyPath(tab) },
      { label: 'D&uplicate', run: () => this.duplicate(tab) },
    ];
  }
  if (tab.tag === 'output') {
    return [
      ...items,
      { separator: true },
      { label: 'C&lear', run: () => this.workspace.clear() },
    ];
  }
  return items;
};
```

- **`tabMenuItems`** is called when a menu opens. It gets `tab` (a `GrdActiveTab`: `tabId`, `tag`, `title`, `role`, the panel and whether it floats) and `items`, the items of the engine for that tab, and returns the items to show. An empty list opens no menu.
- **A document** has the items of the engine without _Close all tabs_ (`GRD_TAB_MENU_ITEM.closeAll`: the application lets the user close the files one by one, or the others), a line, and three items of our own.
- **The Output**, found by its tag, has the items of the engine and _Clear_. **Any other tab** has the items of the engine as they are.
- **`&`** marks the access key of an item, which is underlined in the menu: a key of its own, not one of the items of the engine (`D&uplicate`, because _Detach_ has the D).

### Step 4: what the items do

```ts
/** The file of a tab, found by its tag. */
private fileOf(tab: GrdActiveTab) {
  return FILES.find((file) => file.path === tab.tag);
}
```

```ts
/** Marks the file in the Explorer, and shows the Explorer. */
private reveal(tab: GrdActiveTab): void {
  this.workspace.revealed.set(tab.tag ?? null);
  const explorer = this.engine().api.getByTag('explorer')[0];
  if (explorer) this.engine().api.activateTab(explorer.id);
  this.workspace.write(`Revealed ${tab.tag} in the Explorer.`);
}

private copyPath(tab: GrdActiveTab): void {
  const path = tab.tag ?? '';
  navigator.clipboard.writeText(path).then(
    () => this.workspace.write(`Copied ${path}.`),
    () => this.workspace.write(`The browser did not let us copy ${path}.`),
  );
}

/** A new tab with the same file. */
private duplicate(tab: GrdActiveTab): void {
  const file = this.fileOf(tab);
  if (!file) return;
  this.engine().openHtmlTab({
    title: `${file.name} (copy)`,
    role: 'document',
    tag: file.path,
    content: file.html,
  });
  this.workspace.write(`Opened a copy of ${file.name}.`);
}
```

- **Reveal in Explorer** marks the file and activates the tab of the Explorer (`api.getByTag()`, `api.activateTab()`).
- **Copy the path** writes the tag of the tab to the clipboard.
- **Duplicate** opens a new tab with the same file (`openHtmlTab`), with the same tag, so its menu finds the file too.

### Step 5: the settings of all the menus

```ts
/** The View menu changes the settings of the menus of all the tabs. */
protected readonly menus = computed<GrdMenu[]>(() => {
  const button = this.settings.showMenuButton();
  const menusOn = this.settings.tabMenu();
  return [
    {
      id: 'view',
      label: '&View',
      items: [
        {
          label: 'Tab &menus',
          checked: menusOn,
          run: () => this.settings.setTabMenu(!menusOn),
        },
        {
          label: 'Menu &button',
          enabled: menusOn,
          children: BUTTON_PLACES.map((place) => ({
            label: place.label,
            checked: button === place.value,
            run: () => this.settings.setShowMenuButton(place.value),
          })),
        },
      ],
    },
  ];
});
```

- **`setTabMenu(false)`** of `GrdEngineSettings` takes the menu away from every tab; a tab can still say otherwise for itself, as the Explorer does.
- **`setShowMenuButton()`** says where the button is: `'active'` (the default: on the active tab, on the tab under the pointer and on the tab with the focus; the other tabs keep its room, so nothing moves), `true` on every tab, `false` on none. Without the button the menu still opens with the right mouse button and the keys.

### Step 6: run it

```
npm run tutorial 047
```

## Try it

1. **Press the right mouse button on _budget.csv_.** The menu has no _Close all tabs_, and our three items below a line. Choose _Reveal in Explorer_: the Explorer marks `data/budget.csv`, and the Output says so.
2. **Click _report.md_ and press Shift+F10.** The same menu opens under the tab, with the first item highlighted; Esc closes it and the focus is back on the tab.
3. **Press the three dots of _report.md_ and choose _Copy the path_.** The clipboard has `docs/report.md`.
4. **Choose _Duplicate_ in the menu of _notes.txt_.** A tab _notes.txt (copy)_ opens, with the same menu.
5. **Open the menu of the Output** and choose _Clear_. The Explorer has no menu: the right mouse button shows the menu of the browser.
6. **Choose View › Menu button › On every tab**: every tab with a menu has the three dots. Then **View › Tab menus**: no tab has a menu any more.

## The code

`src/app/app.ts`:

```ts
import { Component, computed, inject, viewChild } from '@angular/core';
import {
  GRD_TAB_MENU_ITEM,
  type GrdActiveTab,
  GrdDockingEngine,
  GrdEngineSettings,
  type GrdMenu,
  GrdMenuBar,
  type GrdShowMenuButton,
  type GrdTabMenuItems,
} from '@gridify/studio';
import { LAYOUT } from './layout';
import { FILES, Workspace } from './workspace';

/** Where the button of the menu is: the choices of the View menu. */
const BUTTON_PLACES: { label: string; value: GrdShowMenuButton }[] = [
  { label: 'On the &active tab', value: 'active' },
  { label: 'On &every tab', value: true },
  { label: 'On &no tab', value: false },
];

@Component({
  selector: 'app-root',
  imports: [GrdDockingEngine, GrdMenuBar],
  template: `
    <grd-menu-bar [menus]="menus()" [shortcuts]="true" />
    <!-- The menu of a tab as the application wants it: the function tabMenu. -->
    <grd-docking-engine [defaultLayout]="layout" [tabMenuItems]="tabMenu" />
  `,
  styles: `
    :host {
      display: flex;
      flex-direction: column;
      height: 100%;
    }
    grd-docking-engine {
      flex: 1;
      min-height: 0;
    }
  `,
})
export class App {
  private readonly engine = viewChild.required(GrdDockingEngine);
  private readonly settings = inject(GrdEngineSettings);
  private readonly workspace = inject(Workspace);
  protected readonly layout = LAYOUT;

  /**
   * The menu of a tab: it gets the tab and the items of the engine, and gives back the items to
   * show. A document has the items of the engine without Close all tabs, and three of our own; the
   * Output has one more item; any other tab has the items of the engine as they are.
   */
  protected readonly tabMenu: GrdTabMenuItems = ({ tab, items }) => {
    if (tab.role === 'document') {
      return [
        ...items.filter((item) => item.id !== GRD_TAB_MENU_ITEM.closeAll),
        { separator: true },
        { label: 'Reveal in &Explorer', run: () => this.reveal(tab) },
        { label: 'Copy the &path', run: () => this.copyPath(tab) },
        { label: 'D&uplicate', run: () => this.duplicate(tab) },
      ];
    }
    if (tab.tag === 'output') {
      return [
        ...items,
        { separator: true },
        { label: 'C&lear', run: () => this.workspace.clear() },
      ];
    }
    return items;
  };

  /** The View menu changes the settings of the menus of all the tabs. */
  protected readonly menus = computed<GrdMenu[]>(() => {
    const button = this.settings.showMenuButton();
    const menusOn = this.settings.tabMenu();
    return [
      {
        id: 'view',
        label: '&View',
        items: [
          {
            label: 'Tab &menus',
            checked: menusOn,
            run: () => this.settings.setTabMenu(!menusOn),
          },
          {
            label: 'Menu &button',
            enabled: menusOn,
            children: BUTTON_PLACES.map((place) => ({
              label: place.label,
              checked: button === place.value,
              run: () => this.settings.setShowMenuButton(place.value),
            })),
          },
        ],
      },
    ];
  });

  /** The file of a tab, found by its tag. */
  private fileOf(tab: GrdActiveTab) {
    return FILES.find((file) => file.path === tab.tag);
  }

  /** Marks the file in the Explorer, and shows the Explorer. */
  private reveal(tab: GrdActiveTab): void {
    this.workspace.revealed.set(tab.tag ?? null);
    const explorer = this.engine().api.getByTag('explorer')[0];
    if (explorer) this.engine().api.activateTab(explorer.id);
    this.workspace.write(`Revealed ${tab.tag} in the Explorer.`);
  }

  private copyPath(tab: GrdActiveTab): void {
    const path = tab.tag ?? '';
    navigator.clipboard.writeText(path).then(
      () => this.workspace.write(`Copied ${path}.`),
      () => this.workspace.write(`The browser did not let us copy ${path}.`),
    );
  }

  /** A new tab with the same file. */
  private duplicate(tab: GrdActiveTab): void {
    const file = this.fileOf(tab);
    if (!file) return;
    this.engine().openHtmlTab({
      title: `${file.name} (copy)`,
      role: 'document',
      tag: file.path,
      content: file.html,
    });
    this.workspace.write(`Opened a copy of ${file.name}.`);
  }
}
```

## How it fits together

- **The engine makes the items, the application makes the menu.** The items of the engine are ready (texts in every language of the library, the dimmed ones, the keys); the function only puts them together with its own.
- **The tab says which menu.** The role, the tag and the title of the tab are enough to choose the items; the tag finds what the tab stands for.
- **The settings and the tab.** A setting of `GrdEngineSettings` goes for every tab, and a tab can have its own (`tabMenu`, `showMenuButton` in its layout).

## What you get without writing any of it

- **The ways to open a menu**: the right mouse button, a long press, the Menu key, Shift+F10 and the button, and the menu on the header of a floating window.
- **The menu of the library** (`GrdPopupMenu`): the arrows, the access keys, Esc, and the focus back on the tab.
- **The items of the engine**, with the questions of `tabConfirmClose` before a tab closes (045).

## More

- **A submenu or a named block** of your own: `{label: 'Open &with', children: [...]}`, `{source: 'grd:documents'}`.
- **An item of the engine moved**: the items are a list, so an item can go anywhere in it.
- **The popout windows** add _Open in a new window_ and _Move to window_ to the same menu (140).

## Build it yourself

`npm run tutorial:eject 047 path/to/new-folder` writes this tutorial as an Angular project of its own. By hand: start from your application of 015, add `workspace.ts`, `explorer-tool.ts`, `output-tool.ts` and `layout.ts` to `src/app`, and replace `app.ts` with the one of this tutorial.
