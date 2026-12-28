import { Component, signal } from '@angular/core';
import {
  GrdAppHeader,
  grdRead,
  GrdRibbon,
  type GrdRibbonActionEvent,
  grdRibbonControl,
  type GrdRibbonTab,
  GrdToolbar,
  type GrdToolbarItem,
} from '@gridify/studio';
import { ZoomControl } from './zoom-control';

@Component({
  selector: 'app-root',
  imports: [GrdAppHeader, GrdRibbon, GrdToolbar],
  template: `
    <grd-app-header
      productName="Notes"
      subtitle="a ribbon control of your own"
      icon="grd:logo"
      preferences="theme density"
    />
    <grd-ribbon [tabs]="tabs" [(activeTab)]="tab" (action)="onAction($event)" />
    <main>
      <div class="page">
        <article
          class="note"
          [style.font-size.%]="zoom()"
          [class.bold]="bold()"
          [class.italic]="italic()"
          [class.underline]="underline()"
        >
          <h1>Release notes</h1>
          <p>
            The search finds a word as you type it, and the list of results keeps its place when you
            go back to it.
          </p>
          <p>The shop shows the prices of the week, and a basket keeps what you put in it.</p>
        </article>

        <section>
          <h2>What reached (action)</h2>
          <ul class="log">
            @for (entry of entries(); track $index) {
              <li>{{ entry }}</li>
            } @empty {
              <li>Nothing yet. Drag the zoom of the ribbon.</li>
            }
          </ul>
        </section>
      </div>
    </main>
    <grd-toolbar class="status" ariaLabel="Status" [items]="status" (action)="onAction($event)" />
  `,
  styles: `
    .note {
      padding: 1em 1.5em;
      border: 1px solid var(--grd-border-color);
      border-radius: 6px;
      background: var(--grd-bg-panel);
      line-height: 1.5;
    }
    .note h1 {
      margin: 0 0 0.5em;
      font-size: 1.5em;
    }
    .note p {
      margin: 0 0 0.75em;
    }
    .bold {
      font-weight: 700;
    }
    .italic {
      font-style: italic;
    }
    .underline {
      text-decoration: underline;
    }
    h2 {
      margin: 0 0 6px;
      font-size: 1rem;
    }
    .log {
      margin: 0;
      padding-left: 18px;
      font-family: var(--grd-font-mono);
    }
    .status {
      border-top: 1px solid var(--grd-border-color);
    }
  `,
})
export class App {
  protected readonly bold = signal(false);
  protected readonly italic = signal(false);
  protected readonly underline = signal(false);
  /** The zoom of the note in percent: our control writes it, in the ribbon and the status line. */
  protected readonly zoom = signal(100);
  protected readonly tab = signal('view');

  protected readonly tabs: GrdRibbonTab[] = [
    {
      id: 'home',
      label: 'Home',
      sections: [
        {
          id: 'font',
          title: 'Font',
          items: [
            {
              type: 'toggle-button',
              col: 1,
              row: 1,
              icon: 'app:bold',
              label: 'Bold',
              checked: this.bold,
              shortcut: 'Mod+B',
              inputs: { iconOnly: true },
            },
            {
              type: 'toggle-button',
              col: 2,
              row: 1,
              icon: 'app:italic',
              label: 'Italic',
              checked: this.italic,
              shortcut: 'Mod+I',
              inputs: { iconOnly: true },
            },
            {
              type: 'toggle-button',
              col: 3,
              row: 1,
              icon: 'app:underline',
              label: 'Underline',
              checked: this.underline,
              shortcut: 'Mod+U',
              inputs: { iconOnly: true },
            },
          ],
        },
      ],
    },
    {
      id: 'view',
      label: 'View',
      sections: [
        {
          id: 'zoom',
          title: 'Zoom',
          items: [
            // Our control, by the name that app.config.ts registers it under, with its own inputs.
            {
              type: 'zoom',
              col: 1,
              row: 1,
              label: 'Zoom',
              value: this.zoom,
              inputs: { min: 25, max: 200, step: 5 },
              keytip: 'Z',
              description:
                'Drag the slider, or press the arrow keys, to make the note bigger or smaller.',
            },
            {
              type: 'button',
              col: 1,
              row: 2,
              icon: 'grd:zoom',
              label: '100 %',
              action: 'zoom-100',
            },
          ],
        },
      ],
    },
  ];

  /** The status line: our control in a toolbar, by its class, so the compiler checks its inputs. */
  protected readonly status: GrdToolbarItem[] = [
    { type: 'label', label: 'Zoom' },
    grdRibbonControl(
      ZoomControl,
      { min: 25, max: 200, step: 5 },
      { label: 'Zoom', value: this.zoom },
    ),
  ];

  /** What the ribbon and the toolbar sent, the last one first. */
  protected readonly entries = signal<string[]>([]);

  protected onAction({ item, value }: GrdRibbonActionEvent): void {
    if (item.action === 'zoom-100') this.zoom.set(100);
    const name = item.action ?? grdRead(item.label) ?? item.type;
    const entry = value === undefined ? name : `${name} = ${String(value)}`;
    this.entries.update((entries) => [entry, ...entries].slice(0, 6));
  }
}
