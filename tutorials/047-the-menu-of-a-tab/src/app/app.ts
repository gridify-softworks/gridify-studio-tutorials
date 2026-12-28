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
