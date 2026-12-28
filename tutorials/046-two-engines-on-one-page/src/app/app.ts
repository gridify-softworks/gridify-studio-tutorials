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
