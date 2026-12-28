# 012 – What a tab can hold

This tutorial opens the five kinds of content that a tab of the docking engine can hold, side by side, and shows what the engine saves for each of them. You will learn how to:

- open a tab with HTML (`openHtmlTab` with `content`): the engine saves the HTML as it is;
- open an Angular component by its key, with inputs (`registerComponent`, then `openComponentTab` with `componentKey` and `inputs`): the engine saves the key and the inputs;
- open a tab whose HTML comes from a callback (`registerHtml`, then `openHtmlTab` with `serialize: 'callback'`): the engine saves the key of the callback and its parameters, and the callback makes the HTML again after a reload;
- open a component made by a factory (`registerComponentFactory`, then `openComponentTab` with `serialize: 'callback'`): the engine saves the key of the factory and its parameters, and the factory makes the component and its inputs again after a reload;
- open a custom element (`customElements.define`, then `openComponentTab` with `componentTag` and `componentProps`): the engine saves its tag and its properties.

It goes deeper into [010](../010-hello-world/README.md), which opens the first two kinds. To show what is saved, the layout is saved after every change, under a key of its own; the saving itself is the subject of [015](../015-saving-the-layout/README.md) and of the series 110–125.

```
npm run tutorial 012
```

In the root of the repository: one `npm i` there is enough for all the tutorials, and every tutorial has an address of its own (see [the tutorials](../README.md)).

Open http://localhost:30012 and choose the five commands of the **File** menu one by one. After each of them, the tool **Saved** on the right shows what the engine wrote into `localStorage`. Then reload the page.

## The five kinds side by side

| What the tab holds         | Opened with                                                                     | What the engine saves                                                                             | After a reload                                                                |
| -------------------------- | ------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------- |
| HTML                       | `openHtmlTab({ title, content })`                                               | the HTML itself (`serialize: 'html'`, `content`)                                                  | the saved HTML                                                                |
| A component                | `openComponentTab({ title, componentKey, inputs })`                             | the key of the component and its inputs (`serialize: 'json'`, `componentKey`, `inputs`)           | the class registered under the key, made again with the inputs                |
| HTML from a callback       | `openHtmlTab({ title, serialize: 'callback', callback: { key, params } })`      | the key of the callback and its parameters (`callback`), never the HTML                           | the callback registered under the key makes the HTML again                    |
| A component from a factory | `openComponentTab({ title, serialize: 'callback', callback: { key, params } })` | the key of the factory and its parameters (`callback`), never the inputs                          | the factory registered under the key makes the component and its inputs again |
| A custom element           | `openComponentTab({ title, componentTag, componentProps })`                     | the tag of the element and its properties (`kind: 'component'`, `componentTag`, `componentProps`) | the element, made again from its tag and given the properties                 |

Which one to choose:

- **HTML** for a text that does not change. All of it is in the saved layout, so after a reload the tab shows what it showed, even when the data behind it has changed since.
- **A component** for a part of the application with logic of its own: a form, a list, a tool. The key and the inputs are saved, not what the user did inside the component; a component that should keep that saves it itself (`GrdPersistable`, see [120](../120-component-state/README.md)).
- **HTML from a callback** for HTML that belongs to a server: a report, a status, data that changes. The HTML is never saved (the key and the parameters are), so after a reload the user sees the data as it is now.
- **A component from a factory** for a component whose inputs belong to a server: a card of a customer, an order. What the factory gives the component is never saved (the key and the parameters are), so after a reload the component shows the data as it is now.
- **A custom element** for content made outside Angular: a widget written in plain JavaScript, or one made with another framework (Lit, Stencil, Vue, Angular Elements).

## Step by step

Start from the application of 010 (or one made by `npm run tutorial:eject 010 path/to/new-folder` in the root of the repository). The counter of 010 is not needed here.

### Step 1: a key of its own, and a tool that shows what is saved

The engine saves the layout after every change (`setAutoSaveLayout(true)`), under the key of this tutorial, and starts from a default layout (`src/app/layout.ts`): the documents on the left, empty at the start, and the tool **Saved** on the right:

```ts
export const LAYOUT: GrdDockContainerNodeInput = {
  type: 'row',
  size: 100,
  children: [
    {
      tag: 'documents',
      type: 'panel',
      role: 'document',
      size: 60,
      activeTab: 0,
      collapsed: false,
      tabs: [],
    },
    {
      tag: 'tools',
      type: 'panel',
      role: 'tool',
      size: 40,
      activeTab: 0,
      collapsed: false,
      tabs: [{ tag: 'saved', role: 'tool', title: 'Saved', componentKey: 'saved' }],
    },
  ],
};
```

The tool is the component `SavedTabs` of `src/app/saved-tabs.ts`. Its service `SavedLayout` reads the JSON that the engine wrote into `localStorage` under the key, and lists the documents in it with the fields that say what each of them holds (`kind`, `serialize`, `content`, `componentKey`, `inputs`, `callback`, `placeholder`, `componentTag`, `componentProps`); the other fields, the id, the role, the icon and the color of a tab, are saved too and left out of the list. The engine tells every save with the event `layoutSaved`, and the template of `App` reads the saved layout again then:

```html
<grd-docking-engine
  [layoutStorageKey]="layoutKey"
  [defaultLayout]="layout"
  (layoutSaved)="saved.read()"
/>
```

### Step 2: HTML

A string of HTML, as in 010. The engine shows it in the tab and saves it as it is: `"serialize": "html"` and the HTML in `"content"`.

```ts
/** 1. HTML: a string that the engine shows and saves as it is. */
private openHtml(): void {
  this.engine().openHtmlTab({
    title: 'Welcome',
    content: '<h2>Welcome</h2><p>This tab is <b>HTML</b>: the engine saves it as it is.</p>',
  });
}
```

### Step 3: a component, by its key

A saved layout cannot hold a class, so a component tab is saved by a key: `"componentKey": "note"`, with its inputs as JSON. The key is registered at startup, in the constructor of `App`, so that it is known before the saved tabs come back:

```ts
const registry = inject(GrdContentRegistry);
registry.registerComponent('note', Note);
registry.registerComponent('saved', SavedTabs);
```

The tab names the key and gives the inputs:

```ts
/** 2. An Angular component, by its key: saved as the key and the inputs. */
private openNote(): void {
  this.engine().openComponentTab({
    title: 'Note',
    componentKey: 'note',
    inputs: { text: 'Send the report on Friday.', color: '#e0a800' },
  });
}
```

`Note` (`src/app/note.ts`) is an ordinary component with two inputs, `text` and `color`; nothing in it knows about the engine. After a reload the engine finds the class by the key and sets the saved inputs on it.

### Step 4: HTML from a callback

The tab saves no HTML. It saves the key of a callback and its parameters instead: `"serialize": "callback"` and `"callback": { "key": "weather", "params": { "city": "Prague" } }`. The callback makes the HTML whenever the engine makes the tab: when it is opened, and after a reload the first time it is shown. It is registered at startup too:

```ts
const weather = inject(Weather);
registry.registerHtml('weather', ({ params, signal }) =>
  weather.forecast(String(params['city']), signal),
);
```

```ts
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
```

`Weather` (`src/app/weather.ts`) is a pretend weather service: it answers after a second and a half, always with the same weather and with the time of the answer, so you can see when the HTML was made. While the tab waits, it shows the `placeholder`, which is saved too. The parameters come from the saved layout, so the service writes the city into the HTML as text (`escapeHtml`), never as HTML. When the tab is closed before the answer, the engine aborts `signal`, and the service stops waiting.

### Step 5: a component from a factory

A component can come from a callback too. The callback is then a factory: it gets the parameters of the tab and returns the class of a component and its inputs. `registerComponentFactory` registers it at startup, next to the callback of the weather:

```ts
// A factory: it gets the parameters of the tab and returns the class of a component and its
// inputs (here after asking the weather service).
registry.registerComponentFactory('weather-note', async ({ params, signal }) => ({
  componentType: Note,
  inputs: { text: await weather.summary(String(params['city']), signal), color: '#3b82f6' },
}));
```

The tab is opened by `openComponentTab` with no component and no key: `serialize: 'callback'`, and the key of the factory with its parameters in `callback`, as for the tab of the weather:

```ts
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
```

The factory makes the note of step 3, blue this time, with the weather in Brno as its text: `summary` of `Weather` gives the same weather as `forecast`, as a line of text, after the same second and a half, so the tab shows the `placeholder` meanwhile. The engine saves the same fields as for the tab of the weather: `"serialize": "callback"`, `"callback": { "key": "weather-note", "params": { "city": "Brno" } }` and the placeholder; the text and the color of the note are not saved. `"inputs": {}` are the inputs of the tab itself, and they are empty: the note gets its inputs from the factory, every time the factory makes it.

The saved tab does not say whether its callback makes HTML or a component. The engine asks the registry, which knows it by the key: `getCallback(key)` gives the entry with its `kind`, `'html'` or `'component'`. The tool **Saved** asks the registry in the same way, to tell the two apart. A factory with an error box and **Try again**, and a customer loaded from a server: [119](../119-component-factory/README.md).

### Step 6: a custom element

A custom element is a class of the browser (`HTMLElement`), with no Angular in it. `src/app/clock-element.ts` is a clock that shows the time in the time zone of its property `zone`:

```ts
export class ClockElement extends HTMLElement {
  /** The time zone, a name of the IANA database (`Europe/Prague`). The engine sets it. */
  zone = 'UTC';

  private timer: ReturnType<typeof setInterval> | undefined;

  /** The element is in the page: the clock goes. It comes here again after its tab is moved. */
  connectedCallback(): void {
    this.stop();
    this.render();
    this.timer = setInterval(() => this.render(), 1000);
  }

  /** The element left the page (its tab was closed or is on its way): the clock stops. */
  disconnectedCallback(): void {
    this.stop();
  }

  private stop(): void {
    clearInterval(this.timer);
    this.timer = undefined;
  }

  private render(): void {
    const time = new Date().toLocaleTimeString('en-GB', { timeZone: this.zone });
    this.replaceChildren(line('time', time), line('zone', this.zone));
  }
}
```

`line` is a small function of the same file: a `div` with a class and a text. The browser has to know the tag before the engine shows a tab with it, also a tab that comes back after a reload, so `src/main.ts` defines it before the application starts:

```ts
customElements.define('tutorial-clock', ClockElement);
```

The tab names the tag and gives the properties:

```ts
/** 5. A custom element: saved as its tag and its properties. */
private openClock(): void {
  this.engine().openComponentTab({
    title: 'Clock',
    componentTag: 'tutorial-clock',
    componentProps: { zone: 'Europe/Prague' },
  });
}
```

The engine makes the element with `document.createElement('tutorial-clock')`, sets the properties on it (`zone`), and saves `"kind": "component"`, `"componentTag"` and `"componentProps"`. A tab with `componentTag` has no `componentType`, `componentKey` or callback, and `openComponentTab` throws when it gets one of them too. The element has no Angular context, so it cannot inject `GrdTabContext`, and no styles of its own: `src/styles.scss` styles it, with the variables of the theme.

```scss
tutorial-clock {
  display: grid;
  place-content: center;
  gap: 8px;
  color: var(--grd-text-main);
  text-align: center;
}
```

## Try it

1. **File › Open HTML.** The tool shows the document Welcome: `"serialize": "html"` and the whole HTML in `"content"`.
2. **File › Open a component.** The note, and in the tool its key and its two inputs.
3. **File › Open HTML from a callback.** The tab says _Asking the weather service…_ for a second and a half, then shows the weather and the time of the answer. The tool shows the key of the callback and the city, and no HTML.
4. **File › Open a component from a factory.** The tab says _Asking the weather service…_ too, then shows a blue note with the weather in Brno and the time of the answer. The tool shows the key of the factory and the city, empty `inputs`, and neither the text nor the color of the note; its label says _a component from a factory_, the label of the tab of Prague _HTML from a callback_.
5. **File › Open a custom element.** The clock, and in the tool its tag and its time zone.
6. **Detach the tab Clock** to a floating window (the menu of the tab, or drag it out of its panel) and put it back with **Dock back** in the **⋯** menu of the window: the clock goes on. The engine moves the element and does not make it again; the element only hears that it left the page and came back (`disconnectedCallback`, `connectedCallback`).
7. **Press F5.** The five documents come back: the HTML from the saved text, the note made again with its inputs, the clock made again from its tag. Click **Weather in Prague** and **Weather in Brno**: each of them asks the weather service again and shows a new time, because neither the HTML nor the inputs of the blue note were saved.
8. **File › Reset layout.** The documents go, the tool Saved stays: it is a part of the default layout.

## Build it yourself

`npm run tutorial:eject 012 path/to/new-folder` writes this tutorial as an Angular project of its own (see [Make a tutorial a project of its own](../README.md#make-a-tutorial-a-project-of-its-own)). By hand: an empty application with the library (steps 1 to 4 of [Build it yourself from scratch](../070-messages/README.md#build-it-yourself-from-scratch) of 070), then the files of `src/app` of this tutorial, the line `customElements.define` in `src/main.ts`, and the styles of the clock in `src/styles.scss`.

## More

- HTML that is saved, and a dialog with all of the saved layout: [114](../114-html-saved/README.md).
- HTML from a callback with an error box, **Try again** and a request stopped when its tab closes: [115](../115-html-callback/README.md).
- Components by a key, an input changed while the tab is open: [117](../117-component-key/README.md); a component made by a factory: [119](../119-component-factory/README.md); a component that saves its own state: [120](../120-component-state/README.md).
- Everything about it: "Persistence of tab content" in the README of the docking engine (`src/app/components/grd-docking-engine/README.md`), and the paragraph about custom elements in "Styles: engine vs. embedded content".
