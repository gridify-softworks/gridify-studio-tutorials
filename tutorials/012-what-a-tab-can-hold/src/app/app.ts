import { Component, inject, viewChild } from '@angular/core';
import {
  GrdContentRegistry,
  GrdDockingEngine,
  GrdEngineSettings,
  GrdMenu,
  GrdMenuBar,
} from '@gridify/studio';
import { LAYOUT } from './layout';
import { Note } from './note';
import { LAYOUT_KEY, SavedLayout, SavedTabs } from './saved-tabs';
import { Weather } from './weather';

@Component({
  selector: 'app-root',
  imports: [GrdMenuBar, GrdDockingEngine],
  template: `
    <grd-menu-bar [menus]="menus" />
    <grd-docking-engine
      [layoutStorageKey]="layoutKey"
      [defaultLayout]="layout"
      (layoutSaved)="saved.read()"
    />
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
  protected readonly layoutKey = LAYOUT_KEY;
  protected readonly layout = LAYOUT;
  protected readonly saved = inject(SavedLayout);
  private readonly engine = viewChild.required(GrdDockingEngine);

  constructor() {
    // The layout is saved after every change, so the tool on the right can show what is saved.
    inject(GrdEngineSettings).setAutoSaveLayout(true);
    // A saved tab names its component or its callback by a key: every key is known at startup,
    // before the saved tabs come back.
    const registry = inject(GrdContentRegistry);
    registry.registerComponent('note', Note);
    registry.registerComponent('saved', SavedTabs);
    const weather = inject(Weather);
    registry.registerHtml('weather', ({ params, signal }) =>
      weather.forecast(String(params['city']), signal),
    );
    // A factory: it gets the parameters of the tab and returns the class of a component and its
    // inputs (here after asking the weather service).
    registry.registerComponentFactory('weather-note', async ({ params, signal }) => ({
      componentType: Note,
      inputs: { text: await weather.summary(String(params['city']), signal), color: '#3b82f6' },
    }));
  }

  protected readonly menus: GrdMenu[] = [
    {
      id: 'file',
      label: '&File',
      items: [
        { label: 'Open &HTML', run: () => this.openHtml() },
        { label: 'Open a &component', run: () => this.openNote() },
        { label: 'Open HTML from a ca&llback', run: () => this.openWeather() },
        { label: 'Open a component from a &factory', run: () => this.openWeatherNote() },
        { label: 'Open a custom &element', run: () => this.openClock() },
        { separator: true },
        { label: '&Reset layout', run: () => this.engine().resetLayout() },
      ],
    },
  ];

  /** 1. HTML: a string that the engine shows and saves as it is. */
  private openHtml(): void {
    this.engine().openHtmlTab({
      title: 'Welcome',
      content: '<h2>Welcome</h2><p>This tab is <b>HTML</b>: the engine saves it as it is.</p>',
    });
  }

  /** 2. An Angular component, by its key: saved as the key and the inputs. */
  private openNote(): void {
    this.engine().openComponentTab({
      title: 'Note',
      componentKey: 'note',
      inputs: { text: 'Send the report on Friday.', color: '#e0a800' },
    });
  }

  /**
   * 3. HTML from a callback: saved as the key of the callback and its parameters. The HTML itself
   * is not saved; the callback makes it whenever the tab is made, after a reload too.
   */
  private openWeather(): void {
    this.engine().openHtmlTab({
      title: 'Weather in Prague',
      serialize: 'callback',
      callback: { key: 'weather', params: { city: 'Prague' } },
      placeholder: 'Asking the weather service…',
    });
  }

  /**
   * 4. A component from a factory: saved as the key of the factory and its parameters. The inputs
   * are not saved; the factory makes the component and its inputs whenever the tab is made.
   */
  private openWeatherNote(): void {
    this.engine().openComponentTab({
      title: 'Weather in Brno',
      serialize: 'callback',
      callback: { key: 'weather-note', params: { city: 'Brno' } },
      placeholder: 'Asking the weather service…',
    });
  }

  /** 5. A custom element: saved as its tag and its properties. */
  private openClock(): void {
    this.engine().openComponentTab({
      title: 'Clock',
      componentTag: 'tutorial-clock',
      componentProps: { zone: 'Europe/Prague' },
    });
  }
}
