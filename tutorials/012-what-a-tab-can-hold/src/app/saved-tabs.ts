import { Component, Injectable, inject, signal } from '@angular/core';
import { GrdContentRegistry } from '@gridify/studio';

/** A key of its own: everything that runs on one address shares one localStorage. */
export const LAYOUT_KEY = 'tutorial-012-layout';

/**
 * The fields of a saved tab that say what it holds. The tool leaves the others out (`id`, `role`,
 * `icon`, `colorIndex`); they are saved too.
 */
const CONTENT_FIELDS = [
  'kind',
  'serialize',
  'content',
  'componentKey',
  'inputs',
  'callback',
  'placeholder',
  'componentTag',
  'componentProps',
];

/** A document as the engine saved it: its title, what it holds, and the fields of its content. */
export interface SavedDocument {
  title: string;
  holds: string;
  json: string;
}

type Json = Record<string, unknown>;

/**
 * What a saved tab holds, told by the fields it has. A callback looks the same whether it makes
 * HTML or a component: the registry knows which by its key.
 */
const holdsOf = (tab: Json, registry: GrdContentRegistry): string => {
  if (tab['componentTag']) return 'a custom element';
  const callback = tab['callback'] as { key?: unknown } | undefined;
  if (callback) {
    const made = registry.getCallback(String(callback.key))?.kind;
    return made === 'component' ? 'a component from a factory' : 'HTML from a callback';
  }
  if (tab['componentKey']) return 'a component';
  return 'HTML';
};

/** The tabs of a saved layout: the tabs of every panel of its tree, and its floating windows. */
const tabsOf = (saved: Json): Json[] => {
  const tabs: Json[] = [];
  const walk = (node: unknown): void => {
    if (!node || typeof node !== 'object') return;
    const { tabs: own, children } = node as { tabs?: Json[]; children?: unknown[] };
    tabs.push(...(own ?? []));
    (children ?? []).forEach(walk);
  };
  walk(saved['coreTree']);
  tabs.push(...((saved['floatingWindows'] as Json[] | undefined) ?? []));
  return tabs;
};

/** The JSON that the engine wrote into localStorage, or nothing. */
const readSaved = (): Json => {
  try {
    return JSON.parse(localStorage.getItem(LAYOUT_KEY) ?? '{}') as Json;
  } catch {
    return {};
  }
};

/** What the engine saved, read again after every save (the event `layoutSaved` of the engine). */
@Injectable({ providedIn: 'root' })
export class SavedLayout {
  /** The documents of the saved layout. */
  readonly documents = signal<SavedDocument[]>([]);
  /** When they were read, `10:41:07`. */
  readonly readAt = signal('');

  private readonly registry = inject(GrdContentRegistry);

  constructor() {
    this.read();
  }

  read(): void {
    const content = (tab: Json): Json =>
      Object.fromEntries(CONTENT_FIELDS.filter((field) => field in tab).map((f) => [f, tab[f]]));
    this.documents.set(
      tabsOf(readSaved())
        .filter((tab) => tab['role'] === 'document')
        .map((tab) => ({
          title: String(tab['title']),
          holds: holdsOf(tab, this.registry),
          json: JSON.stringify(content(tab), null, 2),
        })),
    );
    this.readAt.set(new Date().toLocaleTimeString('en-GB'));
  }
}

/** The tool on the right: the documents as the engine saved them. */
@Component({
  selector: 'app-saved-tabs',
  template: `
    <p class="where">
      <code>localStorage["{{ key }}"]</code>, read at {{ saved.readAt() }}
    </p>
    @for (document of saved.documents(); track $index) {
      <section>
        <h3>
          {{ document.title }} <span class="holds">{{ document.holds }}</span>
        </h3>
        <pre>{{ document.json }}</pre>
      </section>
    } @empty {
      <p>No document is saved yet: open one from the File menu.</p>
    }
    <p class="where">
      Only the fields that say what a document holds: its id, its role, its icon and its color are
      saved too.
    </p>
  `,
  styles: `
    :host {
      display: block;
      padding: 4px 12px 12px;
      color: var(--grd-text-main);
    }
    .where {
      opacity: 0.75;
      font-size: 12px;
    }
    h3 {
      margin: 12px 0 4px;
      font-size: 14px;
    }
    .holds {
      margin-left: 6px;
      padding: 1px 8px;
      border-radius: 8px;
      background: var(--grd-accent);
      color: var(--grd-accent-contrast);
      font-size: 11px;
      font-weight: normal;
    }
    pre {
      margin: 0;
      padding: 8px 10px;
      border: 1px solid var(--grd-border-color);
      border-radius: 4px;
      background: var(--grd-input-bg);
      font-family: var(--grd-font-mono);
      font-size: 12px;
      white-space: pre-wrap;
      overflow-wrap: anywhere;
    }
  `,
})
export class SavedTabs {
  protected readonly key = LAYOUT_KEY;
  protected readonly saved = inject(SavedLayout);
}
