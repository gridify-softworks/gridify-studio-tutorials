# 103 – Tooltips

This tutorial shows how to give the things on the screen a tooltip: a short text that comes next to an element when the pointer rests on it, or when the keyboard reaches it. You will learn how to:

- give any element a tooltip, with the key of its command, on the side you want (`grdTooltip`, `grdTooltipShortcut`, `grdTooltipPosition`);
- say why a disabled button cannot be pressed, and let the text follow the data (a tooltip on a wrapper, `[grdTooltip]`, `grdTooltipDisabled`);
- show a tooltip from the code for a moment (`GrdTooltip`, `show()`, `hide()`);
- show the `title` attributes as these tooltips too, and a title that repeats a text only where the text is cut (`tooltipTitles`);
- set the place, the time, the arrow and the titles of every tooltip in one place (`provideGrdControlDefaults`, `GrdControlDefaults`).

A message is a document and the settings of the tooltips are a tool of a docking application, as in 102; the commands and their keys are written as in 101.

```
npm run tutorial 103
```

In the root of the repository: one `npm i` there is enough for all the tutorials, and every tutorial has an address of its own (see [the tutorials](../README.md)).

Open http://localhost:30103 and rest the pointer on **Save draft**.

## The words first

- **A tooltip** is a short text next to an element. It comes when the pointer rests on the element for a moment, or at once when the keyboard focus gets to it, and it goes when they leave, on Esc or on a press.
- **A title** is the attribute `title` of an element. The browser shows it as a tooltip of its own; the library can show it as its tooltip instead (`tooltipTitles`).
- **A description** is what a screen reader says after the name of an element. The text of a tooltip is the description of its element, whether the tooltip is on the screen or not.

## Step by step

### Step 1: the start of the application

`src/app/app.config.ts`:

```ts
import { ApplicationConfig, provideBrowserGlobalErrorListeners } from '@angular/core';
import { provideGrdControlDefaults } from '@gridify/studio';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    // The tooltips of this application start with a small arrow, and the titles of the application
    // are shown as tooltips of the library too, not only the titles that the library draws.
    provideGrdControlDefaults({ tooltipArrow: true, tooltipTitles: 'all' }),
  ],
};
```

The tooltips of this application start with a small arrow (`tooltipArrow`), and the titles of the application are shown as tooltips of the library too (`tooltipTitles: 'all'`); by default only the titles that the library draws are.

### Step 2: the message

`src/app/message.ts` holds the message that is being written and the messages that were sent, as signals:

```ts
import { computed, Injectable, signal } from '@angular/core';

/** A message that was sent: whom it went to, and its subject. */
export interface SentMessage {
  to: string;
  subject: string;
}

/** The message that is being written, and the ones that were sent. The document and the menu share it. */
@Injectable({ providedIn: 'root' })
export class MessageStore {
  readonly to = signal('');
  readonly subject = signal('');
  readonly body = signal('');
  /** When the draft was saved last; null while it was not. */
  readonly savedAt = signal<Date | null>(null);
  /** The first subject is long on purpose: a line that is cut shows its whole text as a tooltip. */
  readonly sent = signal<readonly SentMessage[]>([
    {
      to: 'eva@example.com',
      subject: 'The new prices of the spring catalogue, with the coffee machines and the grinders',
    },
    { to: 'jan@example.com', subject: 'Lunch on Friday?' },
  ]);

  /** A message can be sent when it has an address. */
  readonly canSend = computed(() => this.to().trim() !== '');
  readonly isEmpty = computed(() => !this.to() && !this.subject() && !this.body());

  save(): void {
    this.savedAt.set(new Date());
  }

  send(): void {
    if (!this.canSend()) return;
    const mail = { to: this.to().trim(), subject: this.subject().trim() || '(no subject)' };
    this.sent.update((list) => [mail, ...list]);
    this.discard();
  }

  discard(): void {
    this.to.set('');
    this.subject.set('');
    this.body.set('');
    this.savedAt.set(null);
  }
}
```

`canSend` is true while there is an address; `savedAt` is the time of the last save.

### Step 3: tooltips in the document

`src/app/message-document.ts` is the document:

```ts
import {
  Component,
  computed,
  effect,
  ElementRef,
  inject,
  untracked,
  viewChild,
} from '@angular/core';
import {
  GrdButton,
  GrdGroupBox,
  GrdInput,
  GrdTextarea,
  GrdTooltip,
  GrdTooltipDirective,
} from '@gridify/studio';
import { MessageStore } from './message';

/** A document: the message that is being written, with tooltips on its buttons, fields and lines. */
@Component({
  selector: 'app-message-document',
  imports: [GrdButton, GrdGroupBox, GrdInput, GrdTextarea, GrdTooltipDirective],
  template: `
    <div class="compose">
      <div class="toolbar">
        <!-- A disabled button gets no pointer and no focus, so its tooltip is on a wrapper: it says why. -->
        <span
          style="display: inline-flex"
          [grdTooltip]="message.canSend() ? 'Send the message' : 'Write an address into To first'"
          [grdTooltipShortcut]="message.canSend() ? 'Mod+Enter' : ''"
        >
          <grd-button
            label="Send"
            icon="grd:check"
            variant="primary"
            [disabled]="!message.canSend()"
            (pressed)="message.send()"
          />
        </span>
        <grd-button
          #save
          label="Save draft"
          grdTooltip="Keep the message, to finish it later"
          grdTooltipShortcut="Mod+S"
          (pressed)="message.save()"
        />
        <!-- A button that draws only its icon: its label is its name and its tooltip (a title of the library). -->
        <grd-button
          label="Discard the draft"
          icon="grd:close"
          iconOnly
          appearance="flat"
          [disabled]="message.isEmpty()"
          (pressed)="message.discard()"
        />
      </div>

      <grd-input
        label="To"
        grdTooltip="E-mail addresses, separated by commas"
        grdTooltipPosition="end"
        [(value)]="message.to"
      />
      <grd-input label="Subject" [(value)]="message.subject" />
      <grd-textarea label="Message" [rows]="6" [(value)]="message.body" />
      <!-- A text that changes: a tooltip on the screen shows the new one at once. -->
      <span class="count" [grdTooltip]="details()" [grdTooltipDisabled]="!message.body()">
        {{ words() }} words
      </span>
    </div>

    <grd-group-box heading="Sent" gap="8px">
      @for (mail of message.sent(); track $index) {
        <div>
          <!-- A title of the application. It repeats the subject, so it shows only while the subject is cut. -->
          <div class="subject" [title]="mail.subject">{{ mail.subject }}</div>
          <div class="to">{{ mail.to }}</div>
        </div>
      } @empty {
        <span>Nothing sent yet.</span>
      }
    </grd-group-box>
  `,
  styles: `
    :host {
      display: grid;
      grid-template-columns: minmax(0, 1fr) 15em;
      align-items: start;
      gap: 16px;
      height: 100%;
      overflow: auto;
      padding: 16px;
      box-sizing: border-box;
    }
    .compose {
      display: flex;
      flex-direction: column;
      gap: 8px;
    }
    .toolbar {
      display: flex;
      align-items: center;
      gap: 8px;
      margin-bottom: 8px;
    }
    .count {
      align-self: flex-end;
      color: var(--grd-text-muted);
    }
    .subject {
      overflow: hidden;
      white-space: nowrap;
      text-overflow: ellipsis;
    }
    .to {
      font-size: 0.85em;
      color: var(--grd-text-muted);
    }
  `,
})
export class MessageDocument {
  protected readonly message = inject(MessageStore);
  private readonly tooltip = inject(GrdTooltip);
  private readonly saveButton = viewChild.required('save', { read: ElementRef });

  protected readonly words = computed(
    () => this.message.body().split(/\s+/).filter(Boolean).length,
  );
  /** Three lines: a line break in the text of a tooltip stays a line break. */
  protected readonly details = computed(() => {
    const body = this.message.body();
    return `${this.words()} words\n${body.length} characters\n${body.split('\n').length} lines`;
  });

  constructor() {
    // The service shows a tooltip from the code: "Draft saved." under the button, for a moment,
    // whether the draft was saved by the button, by the menu or by the key.
    let shownFor = untracked(this.message.savedAt);
    effect(() => {
      const at = this.message.savedAt();
      if (at === null || at === shownFor) return;
      shownFor = at;
      const ref = this.tooltip.show(this.saveButton().nativeElement, {
        text: `Draft saved at ${at.toLocaleTimeString()}.`,
        position: 'bottom',
      });
      setTimeout(() => ref.hide(), 1500);
    });
  }
}
```

- **`grdTooltip`** gives any element a tooltip: a button, a field, a piece of text. It is the directive `GrdTooltipDirective`; on a component (`grd-button`, `grd-input`) it describes the control inside, the one that gets the focus.
- **`grdTooltipShortcut`** writes the key of the command after the text, in the notation of the library (`Mod+S`): `Ctrl+S`, or `⌘S` on a Mac. The keys work because the menu bar has the same commands (step 5).
- **`grdTooltipPosition`** asks for a side: `top` (the default), `bottom`, `start`, `end`, or `auto`, under the pointer. A tooltip never covers its element; where there is no room, it takes another side. _To_ has its tooltip at its end.
- **A disabled button** gets no pointer events in some browsers and cannot get the focus, so the tooltip of _Send_ is on a wrapper (`display: inline-flex`). Its text says why the button is disabled, and the key comes only when the button can be pressed.
- **A button that draws only its icon** (`iconOnly`) has its label as its name and as its tooltip: the library draws the label as a `title` and shows that title as its own tooltip.
- **A text that changes**: `[grdTooltip]` is bound to `details()`, and a tooltip on the screen shows the new text at once. A line break stays a line break. `grdTooltipDisabled` turns a tooltip off: the count has none while the message is empty.
- **A title of the application**: every sent subject has a `title`. It repeats the text of the line, so it is shown only while the subject is cut (`tooltipTitles: 'all'`).
- **`GrdTooltip`** is the service behind the directive. `show(element, { text, position })` shows a tooltip from the code and gives a `GrdTooltipRef`, whose `hide()` takes it away. The effect shows _Draft saved_ under the button whenever `savedAt` changes, also after the menu or the key.

### Step 4: the settings

`src/app/tooltips-tool.ts` is the tool:

```ts
import { Component, inject } from '@angular/core';
import {
  GrdButton,
  GrdControlDefaults,
  type GrdOption,
  GrdSelect,
  GrdSwitch,
  GrdToggleGroup,
  type GrdTooltipPosition,
  type GrdTooltipTitles,
} from '@gridify/studio';

/** A tool: the defaults of every tooltip of the application. The next tooltip follows them. */
@Component({
  selector: 'app-tooltips-tool',
  imports: [GrdButton, GrdSelect, GrdSwitch, GrdToggleGroup],
  template: `
    <grd-select
      label="Place"
      [options]="places"
      [value]="defaults.tooltipPosition()"
      (valueChange)="defaults.tooltipPosition.set($event ?? 'top')"
    />
    <grd-select
      label="Wait before it comes"
      [options]="delays"
      [value]="defaults.tooltipDelay()"
      (valueChange)="defaults.tooltipDelay.set($event ?? 500)"
    />
    <grd-switch
      label="An arrow to the element"
      [checked]="defaults.tooltipArrow()"
      (checkedChange)="defaults.tooltipArrow.set($event)"
    />
    <grd-toggle-group
      label="Titles shown as these tooltips"
      [options]="titles"
      [value]="defaults.tooltipTitles()"
      (valueChange)="defaults.tooltipTitles.set($event ?? 'library')"
    />
    <grd-switch
      label="Tooltips"
      [checked]="defaults.tooltipEnabled()"
      (checkedChange)="defaults.tooltipEnabled.set($event)"
    />
    <grd-button label="Back to the start" (pressed)="reset()" />
  `,
  styles: `
    :host {
      display: flex;
      flex-direction: column;
      gap: 12px;
      padding: 8px 12px;
    }
  `,
})
export class TooltipsTool {
  /** The defaults of all the controls; the tooltips read six of them. */
  protected readonly defaults = inject(GrdControlDefaults);

  protected readonly places: GrdOption<GrdTooltipPosition>[] = [
    { value: 'top', label: 'Over the element' },
    { value: 'bottom', label: 'Under the element' },
    { value: 'start', label: 'At its start' },
    { value: 'end', label: 'At its end' },
    { value: 'auto', label: 'Under the pointer' },
  ];
  protected readonly delays: GrdOption<number>[] = [
    { value: 0, label: 'Not at all' },
    { value: 250, label: 'A quarter of a second' },
    { value: 500, label: 'Half a second' },
    { value: 1000, label: 'A second' },
  ];
  protected readonly titles: { value: GrdTooltipTitles; label: string }[] = [
    { value: 'library', label: 'Of the library' },
    { value: 'all', label: 'All' },
    { value: 'off', label: 'None' },
  ];

  /** Every setting goes back to its start: the value of provideGrdControlDefaults, else the library's. */
  protected reset(): void {
    for (const value of [
      this.defaults.tooltipPosition,
      this.defaults.tooltipDelay,
      this.defaults.tooltipArrow,
      this.defaults.tooltipTitles,
      this.defaults.tooltipEnabled,
    ]) {
      value.reset();
    }
  }
}
```

- **`tooltipPosition`** and **`tooltipDelay`** are the place and the time of every tooltip that does not set its own. The keyboard focus does not wait, and neither does a tooltip that comes right after another one, so the pointer gets every text of a toolbar at once.
- **`tooltipArrow`** draws an arrow from the tooltip to its element.
- **`tooltipTitles`** says which titles are shown as these tooltips: `library` (the titles that the library draws, the default), `all`, or `off` (the browser shows every title).
- **`tooltipEnabled: false`** takes every tooltip away; the descriptions for a screen reader stay.
- **`reset()`** takes a setting back to its start: the value of `provideGrdControlDefaults`, else the library's.

### Step 5: the layout and the commands

`src/app/app.ts` puts the message and the settings into the engine and registers them by their keys, as 015 does, and has the commands of the message in the menu bar with their keys, as 101 does:

```ts
import { Component, computed, inject, viewChild } from '@angular/core';
import {
  GrdContentRegistry,
  type GrdDockContainerNodeInput,
  GrdDockingEngine,
  GrdEngineSettings,
  type GrdMenu,
  GrdMenuBar,
} from '@gridify/studio';
import { MessageStore } from './message';
import { MessageDocument } from './message-document';
import { TooltipsTool } from './tooltips-tool';

/** The message (a document) on the left, the settings of the tooltips (a tool) on the right. */
const LAYOUT: GrdDockContainerNodeInput = {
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
      tabs: [{ tag: 'message', role: 'document', title: 'Message', componentKey: 'message' }],
    },
    {
      tag: 'right',
      type: 'panel',
      role: 'tool',
      size: 40,
      activeTab: 0,
      collapsed: false,
      tabs: [{ tag: 'tooltips', role: 'tool', title: 'Tooltips', componentKey: 'tooltips' }],
    },
  ],
};

@Component({
  selector: 'app-root',
  imports: [GrdMenuBar, GrdDockingEngine],
  template: `
    <grd-menu-bar [menus]="menus()" [shortcuts]="true" />
    <grd-docking-engine layoutStorageKey="tutorial-103-layout" [defaultLayout]="layout" />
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
  private readonly message = inject(MessageStore);

  protected readonly layout = LAYOUT;

  /** The commands with their keys: the tooltips of the buttons show the same keys. */
  protected readonly menus = computed<GrdMenu[]>(() => [
    {
      id: 'file',
      label: '&File',
      items: [{ label: '&Reset layout', run: () => this.engine().resetLayout() }],
    },
    {
      id: 'message',
      label: '&Message',
      items: [
        {
          label: '&Send',
          shortcut: 'Mod+Enter',
          enabled: this.message.canSend(),
          run: () => this.message.send(),
        },
        { label: 'Save &draft', shortcut: 'Mod+S', run: () => this.message.save() },
        { separator: true },
        {
          label: 'D&iscard',
          enabled: !this.message.isEmpty(),
          run: () => this.message.discard(),
        },
      ],
    },
  ]);

  constructor() {
    inject(GrdEngineSettings).setAutoSaveLayout(true);
    const registry = inject(GrdContentRegistry);
    registry.registerComponent('message', MessageDocument);
    registry.registerComponent('tooltips', TooltipsTool);
  }
}
```

`[shortcuts]="true"` makes the keys of the items work, so the keys that the tooltips show are real.

### Step 6: run it

```
npm run tutorial 103
```

## Try it

1. **Rest the pointer on Save draft.** After half a second: _Keep the message, to finish it later_, with its key, and a small arrow to the button.
2. **Point at Send.** It is disabled, and its tooltip says why: _Write an address into To first_. Type an address into _To_: now it says _Send the message_, with its key.
3. **Point at To.** Its tooltip stands at its end.
4. **Type a few words into Message** and point at the count under it: three lines that change while you type.
5. **Press Ctrl+S** (⌘S on a Mac) in the message: _Draft saved at …_ comes under _Save draft_ for a moment.
6. **Press Ctrl+Enter** to send. Point at the long subject in _Sent_: it is cut, and its tooltip shows it whole. The short one has none.
7. **Reach Save draft with Tab.** Its tooltip comes at once; Esc takes it away.
8. **Change the settings.** _Under the element_, _Not at all_ and no arrow: the next tooltip follows them. _Of the library_: the subjects in _Sent_ have the tooltip of the browser again. Switch _Tooltips_ off: none comes. _Back to the start_ brings the arrow and _All_ back.

## More

- **The look**: `--grd-tooltip-bg`, `--grd-tooltip-fg`, `--grd-tooltip-border`, `--grd-tooltip-radius`, `--grd-tooltip-shadow` and `--grd-tooltip-max-width` (320px; a longer text wraps), set on `body` or `:root`, because the tooltip is a child of `body`.
- **The space** between an element and its tooltip: `tooltipGap` (4 px).
- **Touch** makes no tooltip, because there is no pointer that rests: say on the page what matters.
- **A tooltip is not a name**: an element that has only an icon needs its own `aria-label` (a button with `iconOnly` has its label).

## Build it yourself

`npm run tutorial:eject 103 path/to/new-folder` writes this tutorial as an Angular project of its own. By hand: start from your application of 015, add `message.ts`, `message-document.ts` and `tooltips-tool.ts` to `src/app`, and replace `app.config.ts` and `app.ts` with the ones of this tutorial.
