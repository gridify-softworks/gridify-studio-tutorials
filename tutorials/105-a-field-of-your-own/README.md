# 105 – A field of your own

This tutorial makes a field that the library does not have: a duration, typed the way people write it (`90`, `1:30`, `1 h 30 min`) or chosen in a panel, with a number of minutes as its value. It is made of the parts that the fields of the library are made of: the frame of a field (`grd-input-frame`, with `grd-input-addon` and `grd-input-button`), a panel that opens under it (`grd-popup-panel`), and the base class of the text fields (`GrdTextField`), which brings the rules, the messages, Angular forms and the defaults of the controls. You will learn how to:

- extend `GrdTextField` with a value of your own (`emptyValue()`, `fromControl()`, `textOf()`) and a rule of your own (`extraRules()`);
- put a native `<input>` into the frame, with a part before it and a button after it (`place="start"`, `place="end"`);
- open a panel under the field, put the focus into it and bring it back (`anchor`, `focusFirst()`, `closeOnFocusOut`, `(closed)`);
- connect the field to Angular forms (`NG_VALUE_ACCESSOR`, `NG_VALIDATORS` with `grdTextFieldValidator`), with a validator of the page shown as a rule of the field;
- let the field follow the defaults of the controls, as the fields of the library do (`kind`, `GrdControlDefaults`, `provideGrdControlDefaults`).

```
npm run tutorial 105
```

In the root of the repository: one `npm i` there is enough for all the tutorials, and every tutorial has an address of its own (see [the tutorials](../README.md)).

Open http://localhost:30105, type `90` into _Estimate_ and press Tab.

## Step by step

The application of 150 (or one made by `npm run tutorial:eject 150 path/to/new-folder` in the root of the repository): the same `src/styles.scss`, the durations in `src/app/duration.ts`, the field in `src/app/duration-field.ts`, and a new `src/app/app.ts` and `src/app/app.config.ts`.

### Step 1: a duration as a text and as minutes

`src/app/duration.ts` reads a duration and writes it:

```ts
/** What the panel of the field offers, in minutes: from a quarter of an hour to a day of work. */
export const DURATIONS: readonly number[] = [15, 30, 45, 60, 90, 120, 180, 240, 480];

/** Minutes written the way the field writes them: 45 min, 2 h, 1 h 30 min (none: an empty text). */
export function formatDuration(minutes: number | null): string {
  if (minutes === null || Number.isNaN(minutes)) return '';
  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;
  if (hours === 0) return `${rest} min`;
  return rest === 0 ? `${hours} h` : `${hours} h ${rest} min`;
}

/**
 * A duration as people write it, in minutes: 90 (minutes), 1:30, 1 h 30 min, 1h30m, 1.5 h,
 * 2 hours. An empty text is `null`, and a text that is no duration is `NaN`, not a number.
 */
export function parseDuration(text: string): number | null {
  const value = text.trim().toLowerCase().replace(',', '.');
  if (value === '') return null;
  // Hours and minutes as on a clock: 1:30.
  const clock = /^(\d+):(\d{0,2})$/.exec(value);
  if (clock) {
    const minutes = Number(clock[2] || 0);
    return minutes < 60 ? Number(clock[1]) * 60 + minutes : NaN;
  }
  // Hours with a word that starts with h, then minutes with one that starts with m, or with none.
  const parts = /^(?:(\d+(?:\.\d+)?)\s*h[a-z]*)?\s*(?:(\d+)\s*(?:m[a-z]*)?)?$/.exec(value);
  if (!parts || (parts[1] === undefined && parts[2] === undefined)) return NaN;
  return Math.round(Number(parts[1] ?? 0) * 60) + Number(parts[2] ?? 0);
}
```

- **`parseDuration`** reads what people write: a number alone is minutes, `1:30` is hours and minutes as on a clock, and `1 h 30 min`, `1h30m`, `1.5 h` and `2 hours` are numbers with their units. An empty text is `null`, and a text that is no duration is `NaN`.
- **`formatDuration`** writes minutes the way the field writes them: `45 min`, `2 h`, `1 h 30 min`.
- **`DURATIONS`** are what the panel offers.

### Step 2: the class of the field

`src/app/duration-field.ts` is a component that extends `GrdTextField`, the base class of the text fields of the library (`grd-input`, `grd-spinner` and `grd-color-picker` are made on it). The base brings the inputs (`label`, `hint`, `required`, `placeholder`, `disabled`, `validators`, `message`, …), the rules and the state of the validation (`field`), `focus()`, `validate()` and `reset()`, and the whole connection to Angular forms. The field gives it what it needs:

```ts
@Component({
  selector: 'app-duration-field',
  imports: [GrdInputFrame, GrdInputAddon, GrdInputButton, GrdPopupPanel],
  // The connection to Angular forms. A class does not inherit providers, so every field lists them.
  providers: [
    { provide: NG_VALUE_ACCESSOR, useExisting: DurationField, multi: true },
    {
      provide: NG_VALIDATORS,
      multi: true,
      useFactory: () => grdTextFieldValidator(inject(DurationField)),
    },
  ],
```

```ts
export class DurationField extends GrdTextField<number | null> {
  /** The defaults of the plain text fields apply to it (`GrdControlDefaults.controls.input`). */
  protected readonly kind: GrdControlKind = 'input';

  /** The id of the text box: the label points to it. */
  readonly controlId = input(grdControlId('app-duration'));
  /** The durations that the panel offers, in minutes. */
  readonly choices = input<readonly number[]>(DURATIONS);
```

- **The providers** connect the field to Angular forms: `NG_VALUE_ACCESSOR` carries the value both ways, and `NG_VALIDATORS` with `grdTextFieldValidator` makes the rules of the field validators of the control. A class does not inherit providers, so every field lists them.
- **`kind`** says which kind of control the field is: the defaults of all the controls apply to it, and the exceptions of the plain text fields (`GrdControlDefaults.controls.input`), as to `grd-input` (Step 7).
- **`controlId`** is the id of the text box, which the label points to. `grdControlId` makes one, or takes the id of the place of a `grd-form` that the field stands in.
- **`choices`** is an input of its own: the durations of the panel.

### Step 3: the frame and the text box

<!-- prettier-ignore -->
```html
<grd-input-frame
  [label]="label()"
  [hint]="hint()"
  [required]="required()"
  [controlId]="controlId()"
  [validation]="field"
  [message]="message()"
  [reserveMessageSpace]="reserveMessageSpace()"
  [joined]="joined()"
  [validationIcons]="validationIcons()"
  [validationColorFrame]="validationColorFrame()"
  [validationMessage]="validationMessage()"
  [disabled]="isDisabled()"
  [readonly]="readonly()"
  [bare]="bare()"
  [kind]="kind"
>
  <grd-input-addon place="start" icon="grd:clock" />
  <input
    #native
    class="native"
    [id]="controlId()"
    [value]="shown()"
    [placeholder]="placeholder()"
    [disabled]="isDisabled()"
    [readOnly]="readonly()"
    [attr.name]="name()"
    [attr.aria-label]="nativeAriaLabel()"
    [attr.aria-invalid]="field.invalid() ? 'true' : null"
    [attr.aria-required]="required() ? 'true' : null"
    [attr.aria-describedby]="describedBy()"
    autocomplete="off"
    (input)="onInput($event)"
    (blur)="onBlur()"
    (keydown)="onKeydown($event)"
  />
  <grd-input-button
    place="end"
    skipTab
    icon="grd:chevron-down"
    label="Choose a duration"
    [tooltip]="false"
    haspopup="dialog"
    [expanded]="isOpen()"
    [controls]="panel()?.panelId ?? null"
    [disabled]="isDisabled() || readonly()"
    (pressed)="toggle()"
  />
</grd-input-frame>
```

- **`grd-input-frame`** draws what every field of the library has: the label with its asterisk, the box, the symbols of the validation, the hint and the message. It knows nothing about the control: `[validation]="field"` gives it the state of the rules, and the inputs of the base give it the rest.
- **The parts** are placed by the static attribute `place`: `grd-input-addon` with `place="start"` is the clock inside the box before the text, and `grd-input-button` with `place="end"` the arrow after it (`before` and `after` would stand outside the box). `skipTab` keeps the arrow out of the order of Tab, as the keys open the panel (Step 5); `[tooltip]="false"` leaves its name without a tooltip, as on the arrow of a select.
- **The text box** is a native `<input>`. It carries `#native` (the base finds it by that name: `focus()`, `select()`), calls `onInput($event)` and `onBlur()`, and takes its attributes from the base: `isDisabled()`, `nativeAriaLabel()`, `describedBy()` (the message) and `field.invalid()`. `autocomplete="off"`: the suggestions of the browser would cover the panel.

### Step 4: the value is a number

```ts
// --- The value is a number of minutes, not a text ---------------------------------------------
protected override emptyValue(): number | null {
  return null;
}

/** A value of the form: a number is minutes (NaN too: a text that is no duration), else none. */
protected override fromControl(value: unknown): number | null {
  return typeof value === 'number' ? value : null;
}

/**
 * The text that the rules check: the value written by the field, or what is typed while it is
 * no duration.
 */
protected override textOf(value: number | null): string {
  return Number.isNaN(value) ? (this.typed() ?? '').trim() : formatDuration(value);
}

/** A rule of its own, besides `required` and the rules of the page: a text that is a duration. */
protected override extraRules(): readonly GrdValidatorRef[] {
  return [
    (text: string) =>
      Number.isNaN(parseDuration(text))
        ? grdInvalidText('Write a duration, such as 1 h 30 min')
        : GRD_VALID,
  ];
}
```

- **`GrdTextField<number | null>`**: the value is a number of minutes, or `null` while the field is empty. A text that is no duration is `NaN`, so the value changes when the text stops being a duration: the field checks it again, and the form knows that something wrong is in it.
- **`emptyValue()`** is what an empty field holds, and **`fromControl()`** what a value written by the form becomes.
- **`textOf()`** is the text that the rules check: the base runs `required`, the rules of the field (`extraRules()`) and the rules given in its input `validators` on a text. For a number it is the duration as the field writes it, and for `NaN` what is typed. The validators of an Angular form get the value of the control (a number), and the field shows their error.
- **`extraRules()`** adds a rule of the field itself: a text that is no duration says so. `grdInvalidText` is a failure with a ready text, `GRD_VALID` a success.

### Step 5: typing

```ts
/** The text as the user types it; `null` while the box shows the value written by the field. */
private readonly typed = signal<string | null>(null);

/** The text in the box: what is typed, while it still means the value; else the value written. */
protected readonly shown = computed(() => {
  const typed = this.typed();
  const value = this.value();
  // `Object.is`, because NaN is not equal to itself.
  return typed !== null && Object.is(parseDuration(typed), value) ? typed : formatDuration(value);
});
```

```ts
// --- Typing -----------------------------------------------------------------------------------
/** Every key: the text stays as it is typed, and the value is what it means. */
protected override onInput(event: Event): void {
  const text = (event.target as HTMLInputElement).value;
  this.typed.set(text);
  this.setValue(parseDuration(text));
}

/** The field is left: a duration is written the way of the field, so 90 becomes 1 h 30 min. */
protected override onBlur(): void {
  // The focus went into the panel: the field is not left yet.
  if (this.isOpen()) return;
  if (!Number.isNaN(this.value())) this.typed.set(null);
  super.onBlur();
}

/** A value from the form replaces what was typed. */
override writeValue(value: unknown): void {
  this.typed.set(null);
  super.writeValue(value);
}

/** Alt + Down arrow and F4 open the panel, as in the pickers of the library. */
protected onKeydown(event: KeyboardEvent): void {
  if ((event.key === 'ArrowDown' && event.altKey) || event.key === 'F4') {
    event.preventDefault();
    this.toggle();
  }
}
```

- **`typed`** keeps the text as it is typed, and **`shown`** puts it in the box as long as it still means the value: `1 h 3` stays as it is while the value is 63. A value that comes from elsewhere is written the way of the field.
- **`onInput()`** makes the value what the text means; `setValue()` of the base tells the form.
- **`onBlur()`**: when the field is left, a duration is written the way of the field (`90` becomes `1 h 30 min`), and the base checks it (an empty field that is required says so now). While the panel is open, the focus is only in the panel: the field is not left yet.
- **`writeValue()`**: a value from the form (a reset) replaces what was typed.
- **Alt + Down arrow** and **F4** open the panel, as in the date and time pickers.

### Step 6: the panel

<!-- prettier-ignore -->
```html
<grd-popup-panel
  closeOnFocusOut
  ariaLabel="Choose a duration"
  [anchor]="anchor()"
  (closed)="onPanelClosed()"
>
  @if (isOpen()) {
    <div class="choices">
      @for (minutes of choices(); track minutes) {
        <button
          type="button"
          [class.chosen]="minutes === value()"
          [attr.aria-current]="minutes === value() ? 'true' : null"
          [attr.data-autofocus]="minutes === value() ? '' : null"
          (click)="choose(minutes)"
        >
          {{ format(minutes) }}
        </button>
      }
    </div>
  }
</grd-popup-panel>
```

```ts
private readonly inputFrame = viewChild(GrdInputFrame);
protected readonly panel = viewChild(GrdPopupPanel);
/** The box of the frame: the panel opens under it. */
protected readonly anchor = computed(() => this.inputFrame()?.boxElement() ?? null);
protected readonly isOpen = computed(() => this.panel()?.isOpen() ?? false);
```

```ts
// --- The panel --------------------------------------------------------------------------------
/** Opens the panel with the focus on the chosen duration, or closes it. */
protected toggle(): void {
  const panel = this.panel();
  if (!panel) return;
  if (panel.isOpen()) {
    panel.close();
    return;
  }
  // A field that is disabled or read only offers no choices: its arrow is disabled as well.
  if (this.isDisabled() || this.readonly()) return;
  // The focus is in the box first, so that Esc brings it back there.
  this.focus();
  panel.open();
  panel.focusFirst();
}

/** A duration was chosen: it is the value, and the focus goes back to the box. */
protected choose(minutes: number): void {
  this.typed.set(null);
  this.setValue(minutes);
  this.focus();
  this.panel()?.close(false);
}

/** The panel closed with the focus outside the box (a press outside, Tab past it): it is left. */
protected onPanelClosed(): void {
  const box = this.nativeControl();
  if (box && box.ownerDocument.activeElement !== box) this.onBlur();
}
```

- **`grd-popup-panel`** opens under its `anchor`, the box of the frame (`boxElement()`). It floats over the page, above it when there is no room below, goes with the box when the page scrolls, and closes on Esc and on a press outside.
- **`@if (isOpen())`**: the durations exist only while the panel is open.
- **`toggle()`** puts the focus into the box first, so that Esc brings it back there, opens the panel, and puts the focus on the chosen duration (`focusFirst()` looks for `data-autofocus`, then for the first button). A field that is disabled or `readonly` opens no panel: Alt+Down and F4 do nothing, and the arrow is disabled.
- **`closeOnFocusOut`**: Tab past the last duration closes the panel, and the focus goes on to the next field.
- **`choose()`** sets the value, gives the focus back to the box and closes the panel. A panel that closed with the focus outside the box (a press outside, Tab past it) means that the field was left, so **`(closed)`** checks it.
- The arrow says that it opens a dialog (`haspopup`, `[expanded]`, `[controls]`), and the chosen duration is marked for a screen reader (`aria-current`).

### Step 7: the page

`src/app/app.ts` has a form with a title, the two durations and a note:

<!-- prettier-ignore -->
```html
<form class="form" [formGroup]="form" (ngSubmit)="add()">
  <grd-input label="Title" formControlName="title" required />
  <app-duration-field
    label="Estimate"
    formControlName="estimate"
    required
    hint="Type 90, 1:30 or 1 h 30 min"
  />
  <app-duration-field
    label="Time spent"
    formControlName="spent"
    [choices]="[15, 30, 45, 60, 90, 120]"
  />
  <grd-textarea label="Note" formControlName="note" [rows]="2" hint="For the team" />
  <div class="actions">
    <grd-button type="submit" label="Add the task" icon="grd:plus" variant="primary" />
    <span aria-live="polite">{{ verdict() }}</span>
  </div>
</form>
```

```ts
/** A validator of the page: at most so many minutes. Its text is what the field shows. */
function atMost(minutes: number) {
  return (control: AbstractControl): ValidationErrors | null =>
    typeof control.value === 'number' && control.value > minutes
      ? { atMost: `At most ${formatDuration(minutes)}` }
      : null;
}
```

```ts
protected readonly form = this.fb.group({
  title: '',
  estimate: this.fb.control<number | null>(null, atMost(8 * 60)),
  spent: this.fb.control<number | null>(null),
  note: ['', Validators.maxLength(200)],
});
```

- **`formControlName`** connects the field as any field of the library: the form gets a number of minutes (_What the form holds_), and `required` marks the label and adds the rule.
- **A validator of the page** (`atMost`) returns an error with a text, and the field shows it as one of its own rules: _At most 8 h_. A failure of the field itself (a text that is no duration) is shown first.
- **`markAllAsTouched()`** on _Add the task_ makes every field report, ours as well, and `reset()` empties them.

Two switches change the defaults of the controls while the application runs, and `src/app/app.config.ts` sets one at the start:

<!-- prettier-ignore -->
```html
<div class="switches">
  <grd-switch
    label="Report while typing"
    [checked]="defaults.validateOn() === 'input'"
    (checkedChange)="defaults.validateOn.set($event ? 'input' : 'touched')"
  />
  <grd-switch
    label="Text fields: messages as badges"
    [checked]="defaults.controls.input.message() === 'top right badge'"
    (checkedChange)="
      defaults.controls.input.message.set($event ? 'top right badge' : undefined)
    "
  />
</div>
```

```ts
import { ApplicationConfig, provideBrowserGlobalErrorListeners } from '@angular/core';
import { provideGrdControlDefaults } from '@gridify/studio';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    // The switches of the page never show a message, so they keep no room for one under them: an
    // exception for the kind of control "switch". The other controls keep the defaults.
    provideGrdControlDefaults({ controls: { switch: { reserveMessageSpace: false } } }),
  ],
};
```

- **A common default** (`validateOn`, _Report while typing_) changes every field, ours with them.
- **An exception of a kind** (`controls.input.message`, _Text fields: messages as badges_) changes the fields of that kind: the title (`grd-input`) and the two durations, because their `kind` is `input`. The note is a `grd-textarea`, of the kind `textarea`, and keeps its hint under it.
- **`provideGrdControlDefaults`** sets them at the start: here an exception of the kind `switch`, which keeps no room for a message under the two switches.

### Step 8: run it

```
npm run tutorial 105
```

## Try it

1. **Type `90` into _Estimate_ and press Tab.** The box says _1 h 30 min_, and the form holds `estimate: 90`.
2. **Type `abc` instead, and press Tab.** The field says _Write a duration, such as 1 h 30 min_, and the form holds `NaN`.
3. **Type `10 h`.** _At most 8 h_: the validator of the page, shown by the field.
4. **Press the arrow of _Estimate_** (or Alt + Down arrow, or F4) and choose _2 h_. The panel closes, and the focus is back in the box. Esc closes the panel without a choice, and Tab past the last duration closes it and goes on.
5. **Type `1:15` into _Time spent_ and a title, and press _Add the task_.** The task is in the list, and the totals add up: the durations are numbers.
6. **Switch on _Report while typing_** and type into a duration: it reports at once, as the title does. **Switch on _Text fields: messages as badges_**: the title and the two durations show their messages as badges above the box, and the note keeps its hint under it.
7. **Switch the theme to IDE Dark** in the header. The field and its panel take the colors of the theme.

## The code

`src/app/duration-field.ts`:

```ts
import { Component, computed, inject, input, signal, viewChild } from '@angular/core';
import { NG_VALIDATORS, NG_VALUE_ACCESSOR } from '@angular/forms';
import {
  GRD_VALID,
  type GrdControlKind,
  grdControlId,
  GrdInputAddon,
  GrdInputButton,
  GrdInputFrame,
  grdInvalidText,
  GrdPopupPanel,
  GrdTextField,
  grdTextFieldValidator,
  type GrdValidatorRef,
} from '@gridify/studio';
import { DURATIONS, formatDuration, parseDuration } from './duration';

/**
 * A field of our own: a duration. It is typed the way people write it (90, 1:30, 1 h 30 min), or
 * chosen in a panel, and its value is a number of minutes. The frame, the rules, the messages and
 * Angular forms come from the library: the field adds only what a duration needs.
 */
@Component({
  selector: 'app-duration-field',
  imports: [GrdInputFrame, GrdInputAddon, GrdInputButton, GrdPopupPanel],
  // The connection to Angular forms. A class does not inherit providers, so every field lists them.
  providers: [
    { provide: NG_VALUE_ACCESSOR, useExisting: DurationField, multi: true },
    {
      provide: NG_VALIDATORS,
      multi: true,
      useFactory: () => grdTextFieldValidator(inject(DurationField)),
    },
  ],
  template: `
    <!-- The frame of the library: the label, the box, the symbols, the hint and the message. -->
    <grd-input-frame
      [label]="label()"
      [hint]="hint()"
      [required]="required()"
      [controlId]="controlId()"
      [validation]="field"
      [message]="message()"
      [reserveMessageSpace]="reserveMessageSpace()"
      [joined]="joined()"
      [validationIcons]="validationIcons()"
      [validationColorFrame]="validationColorFrame()"
      [validationMessage]="validationMessage()"
      [disabled]="isDisabled()"
      [readonly]="readonly()"
      [bare]="bare()"
      [kind]="kind"
    >
      <grd-input-addon place="start" icon="grd:clock" />
      <input
        #native
        class="native"
        [id]="controlId()"
        [value]="shown()"
        [placeholder]="placeholder()"
        [disabled]="isDisabled()"
        [readOnly]="readonly()"
        [attr.name]="name()"
        [attr.aria-label]="nativeAriaLabel()"
        [attr.aria-invalid]="field.invalid() ? 'true' : null"
        [attr.aria-required]="required() ? 'true' : null"
        [attr.aria-describedby]="describedBy()"
        autocomplete="off"
        (input)="onInput($event)"
        (blur)="onBlur()"
        (keydown)="onKeydown($event)"
      />
      <grd-input-button
        place="end"
        skipTab
        icon="grd:chevron-down"
        label="Choose a duration"
        [tooltip]="false"
        haspopup="dialog"
        [expanded]="isOpen()"
        [controls]="panel()?.panelId ?? null"
        [disabled]="isDisabled() || readonly()"
        (pressed)="toggle()"
      />
    </grd-input-frame>

    <!-- The panel of the library: it opens under the box and floats over the page. -->
    <grd-popup-panel
      closeOnFocusOut
      ariaLabel="Choose a duration"
      [anchor]="anchor()"
      (closed)="onPanelClosed()"
    >
      @if (isOpen()) {
        <div class="choices">
          @for (minutes of choices(); track minutes) {
            <button
              type="button"
              [class.chosen]="minutes === value()"
              [attr.aria-current]="minutes === value() ? 'true' : null"
              [attr.data-autofocus]="minutes === value() ? '' : null"
              (click)="choose(minutes)"
            >
              {{ format(minutes) }}
            </button>
          }
        </div>
      }
    </grd-popup-panel>
  `,
  styles: `
    :host {
      display: block;
      min-width: 0;
    }
    /* The text box takes the room between the clock and the arrow; the frame draws the border. */
    .native {
      flex: 1 1 auto;
      width: 100%;
      min-width: 0;
      height: 100%;
      margin: 0;
      padding: 0 var(--grd-control-padding-x, 10px);
      border: 0;
      outline: 0;
      background: transparent;
      color: inherit;
      font: inherit;
    }
    .choices {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 4px;
      padding: 8px;
    }
    .choices button {
      height: var(--grd-control-height, 28px);
      padding: 0 10px;
      border: 0;
      border-radius: var(--grd-input-radius, 6px);
      background: transparent;
      color: inherit;
      font: inherit;
      white-space: nowrap;
      cursor: pointer;
    }
    .choices button:hover {
      background: color-mix(in srgb, currentColor 12%, transparent);
    }
    /* The panel puts the focus on a duration also after a click on the arrow, so the ring is always
       drawn; it stands outside the button, so it is seen on the chosen one too. */
    .choices button:focus {
      outline: 2px solid var(--grd-accent);
      outline-offset: 1px;
    }
    .choices button.chosen {
      background: var(--grd-accent);
      color: var(--grd-accent-contrast);
      font-weight: 600;
    }
    /* Forced colors take the accent away: the chosen one gets the colors of a selection there. */
    @media (forced-colors: active) {
      .choices button.chosen {
        background: Highlight;
        color: HighlightText;
        forced-color-adjust: none;
      }
    }
  `,
})
export class DurationField extends GrdTextField<number | null> {
  /** The defaults of the plain text fields apply to it (`GrdControlDefaults.controls.input`). */
  protected readonly kind: GrdControlKind = 'input';

  /** The id of the text box: the label points to it. */
  readonly controlId = input(grdControlId('app-duration'));
  /** The durations that the panel offers, in minutes. */
  readonly choices = input<readonly number[]>(DURATIONS);

  private readonly inputFrame = viewChild(GrdInputFrame);
  protected readonly panel = viewChild(GrdPopupPanel);
  /** The box of the frame: the panel opens under it. */
  protected readonly anchor = computed(() => this.inputFrame()?.boxElement() ?? null);
  protected readonly isOpen = computed(() => this.panel()?.isOpen() ?? false);
  protected readonly format = formatDuration;

  /** The text as the user types it; `null` while the box shows the value written by the field. */
  private readonly typed = signal<string | null>(null);

  /** The text in the box: what is typed, while it still means the value; else the value written. */
  protected readonly shown = computed(() => {
    const typed = this.typed();
    const value = this.value();
    // `Object.is`, because NaN is not equal to itself.
    return typed !== null && Object.is(parseDuration(typed), value) ? typed : formatDuration(value);
  });

  // --- The value is a number of minutes, not a text ---------------------------------------------
  protected override emptyValue(): number | null {
    return null;
  }

  /** A value of the form: a number is minutes (NaN too: a text that is no duration), else none. */
  protected override fromControl(value: unknown): number | null {
    return typeof value === 'number' ? value : null;
  }

  /**
   * The text that the rules check: the value written by the field, or what is typed while it is
   * no duration.
   */
  protected override textOf(value: number | null): string {
    return Number.isNaN(value) ? (this.typed() ?? '').trim() : formatDuration(value);
  }

  /** A rule of its own, besides `required` and the rules of the page: a text that is a duration. */
  protected override extraRules(): readonly GrdValidatorRef[] {
    return [
      (text: string) =>
        Number.isNaN(parseDuration(text))
          ? grdInvalidText('Write a duration, such as 1 h 30 min')
          : GRD_VALID,
    ];
  }

  // --- Typing -----------------------------------------------------------------------------------
  /** Every key: the text stays as it is typed, and the value is what it means. */
  protected override onInput(event: Event): void {
    const text = (event.target as HTMLInputElement).value;
    this.typed.set(text);
    this.setValue(parseDuration(text));
  }

  /** The field is left: a duration is written the way of the field, so 90 becomes 1 h 30 min. */
  protected override onBlur(): void {
    // The focus went into the panel: the field is not left yet.
    if (this.isOpen()) return;
    if (!Number.isNaN(this.value())) this.typed.set(null);
    super.onBlur();
  }

  /** A value from the form replaces what was typed. */
  override writeValue(value: unknown): void {
    this.typed.set(null);
    super.writeValue(value);
  }

  /** Alt + Down arrow and F4 open the panel, as in the pickers of the library. */
  protected onKeydown(event: KeyboardEvent): void {
    if ((event.key === 'ArrowDown' && event.altKey) || event.key === 'F4') {
      event.preventDefault();
      this.toggle();
    }
  }

  // --- The panel --------------------------------------------------------------------------------
  /** Opens the panel with the focus on the chosen duration, or closes it. */
  protected toggle(): void {
    const panel = this.panel();
    if (!panel) return;
    if (panel.isOpen()) {
      panel.close();
      return;
    }
    // A field that is disabled or read only offers no choices: its arrow is disabled as well.
    if (this.isDisabled() || this.readonly()) return;
    // The focus is in the box first, so that Esc brings it back there.
    this.focus();
    panel.open();
    panel.focusFirst();
  }

  /** A duration was chosen: it is the value, and the focus goes back to the box. */
  protected choose(minutes: number): void {
    this.typed.set(null);
    this.setValue(minutes);
    this.focus();
    this.panel()?.close(false);
  }

  /** The panel closed with the focus outside the box (a press outside, Tab past it): it is left. */
  protected onPanelClosed(): void {
    const box = this.nativeControl();
    if (box && box.ownerDocument.activeElement !== box) this.onBlur();
  }
}
```

`src/app/app.ts`:

```ts
import { Component, computed, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import {
  type AbstractControl,
  NonNullableFormBuilder,
  ReactiveFormsModule,
  type ValidationErrors,
  Validators,
} from '@angular/forms';
import {
  GrdAppHeader,
  GrdButton,
  GrdControlDefaults,
  GrdGroupBox,
  GrdInput,
  GrdSwitch,
  GrdTextarea,
} from '@gridify/studio';
import { formatDuration } from './duration';
import { DurationField } from './duration-field';

/** A task of the list: its durations are numbers of minutes. */
interface Task {
  title: string;
  estimate: number;
  spent: number | null;
}

/** A validator of the page: at most so many minutes. Its text is what the field shows. */
function atMost(minutes: number) {
  return (control: AbstractControl): ValidationErrors | null =>
    typeof control.value === 'number' && control.value > minutes
      ? { atMost: `At most ${formatDuration(minutes)}` }
      : null;
}

@Component({
  selector: 'app-root',
  imports: [
    ReactiveFormsModule,
    GrdAppHeader,
    GrdButton,
    GrdGroupBox,
    GrdInput,
    GrdSwitch,
    GrdTextarea,
    DurationField,
  ],
  template: `
    <grd-app-header
      productName="Tasks"
      subtitle="a field of your own"
      icon="grd:logo"
      preferences="theme density"
    />
    <main>
      <div class="page">
        <p>
          The estimate and the time spent are fields of our own: they read a duration the way people
          write it, offer the common ones in a panel, and give the form a number of minutes.
        </p>

        <!-- Two defaults of the controls: our field follows them, as the library's fields do. -->
        <div class="switches">
          <grd-switch
            label="Report while typing"
            [checked]="defaults.validateOn() === 'input'"
            (checkedChange)="defaults.validateOn.set($event ? 'input' : 'touched')"
          />
          <grd-switch
            label="Text fields: messages as badges"
            [checked]="defaults.controls.input.message() === 'top right badge'"
            (checkedChange)="
              defaults.controls.input.message.set($event ? 'top right badge' : undefined)
            "
          />
        </div>

        <div class="boxes">
          <grd-group-box heading="New task" icon="grd:document">
            <form class="form" [formGroup]="form" (ngSubmit)="add()">
              <grd-input label="Title" formControlName="title" required />
              <app-duration-field
                label="Estimate"
                formControlName="estimate"
                required
                hint="Type 90, 1:30 or 1 h 30 min"
              />
              <app-duration-field
                label="Time spent"
                formControlName="spent"
                [choices]="[15, 30, 45, 60, 90, 120]"
              />
              <grd-textarea label="Note" formControlName="note" [rows]="2" hint="For the team" />
              <div class="actions">
                <grd-button type="submit" label="Add the task" icon="grd:plus" variant="primary" />
                <span aria-live="polite">{{ verdict() }}</span>
              </div>
            </form>
          </grd-group-box>

          <div class="side">
            <grd-group-box heading="What the form holds" icon="grd:tool">
              <pre class="values">{{ holds() }}</pre>
            </grd-group-box>

            <grd-group-box heading="Tasks" icon="grd:clock">
              <ul class="tasks">
                @for (task of tasks(); track $index) {
                  <li>
                    <span>{{ task.title }}</span>
                    <span>{{ format(task.estimate) }}</span>
                  </li>
                }
              </ul>
              <p class="total">
                In all: {{ format(estimated()) }} estimated, {{ format(spent()) }} spent
              </p>
            </grd-group-box>
          </div>
        </div>
      </div>
    </main>
  `,
  styles: `
    .switches {
      display: flex;
      flex-wrap: wrap;
      gap: 8px 24px;
    }
    .form {
      display: grid;
      gap: 4px;
    }
    .side {
      display: grid;
      gap: 16px;
      align-content: start;
    }
    .tasks {
      display: grid;
      gap: 6px;
      margin: 0;
      padding: 0;
      list-style: none;
    }
    .tasks li {
      display: flex;
      justify-content: space-between;
      gap: 12px;
    }
    .total {
      margin: 12px 0 0;
      font-weight: 600;
    }
  `,
})
export class App {
  protected readonly defaults = inject(GrdControlDefaults);
  private readonly fb = inject(NonNullableFormBuilder);
  protected readonly format = formatDuration;

  /** The form: the durations start empty (`null`), and the estimate has a rule of the page. */
  protected readonly form = this.fb.group({
    title: '',
    estimate: this.fb.control<number | null>(null, atMost(8 * 60)),
    spent: this.fb.control<number | null>(null),
    note: ['', Validators.maxLength(200)],
  });

  /** The value of the form as the code sees it, after every change. */
  private readonly value = toSignal(this.form.valueChanges, { initialValue: this.form.value });
  protected readonly holds = computed(() => {
    const { title, estimate, spent, note } = this.value();
    return [
      `title: ${JSON.stringify(title)}`,
      `estimate: ${estimate}`,
      `spent: ${spent}`,
      `note: ${JSON.stringify(note)}`,
    ].join('\n');
  });

  protected readonly tasks = signal<Task[]>([
    { title: 'Write the release notes', estimate: 90, spent: 45 },
    { title: 'Test the shop', estimate: 180, spent: null },
  ]);
  /** The numbers add up: the durations are minutes. */
  protected readonly estimated = computed(() =>
    this.tasks().reduce((sum, task) => sum + task.estimate, 0),
  );
  protected readonly spent = computed(() =>
    this.tasks().reduce((sum, task) => sum + (task.spent ?? 0), 0),
  );
  protected readonly verdict = signal('');

  /** Add the task: every field reports (markAllAsTouched), and only a form in order is added. */
  protected add(): void {
    this.form.markAllAsTouched();
    if (this.form.invalid) {
      this.verdict.set('Correct the marked fields.');
      return;
    }
    const { title, estimate, spent } = this.form.getRawValue();
    this.tasks.update((tasks) => [...tasks, { title, estimate: estimate ?? 0, spent }]);
    this.form.reset();
    this.verdict.set(`Added: ${title}.`);
  }
}
```

## How it fits together

- **The fields of the library are made the same way.** `grd-input`, `grd-spinner` and `grd-color-picker` extend `GrdTextField` and put a native control into `grd-input-frame`, and the pickers and the color field open a `grd-popup-panel` from it. A field of your own is one of them.
- **The base does what every field does**: the rules (`required`, `validators`, `extraRules()`), when the field reports (`validateOn`), the message, and Angular forms in both directions. The field does what only it knows: what its text means.
- **The value and the text are two things.** The value is what the code gets, the text is what the user sees and types, and `textOf()` and `shown` connect them.

## What you get without writing any of it

- **The label, the asterisk, the hint and the message**, and the symbols and colors of the validation, in every theme and density.
- **Angular forms** (`formControlName`, `ngModel`) and `[(value)]`; the errors of the validators of the page shown by the field; `markAllAsTouched()`, `reset()` and a disabled control.
- **The defaults of the controls** (`GrdControlDefaults`) and the exceptions of its kind.
- **The panel**: above the page, under the box or above it, Esc, a press outside, and the focus back where it was.
- **A screen reader** hears the label, the message (`aria-describedby`), whether the field is wrong (`aria-invalid`) or required, and the arrow as a button that opens a dialog.

## More

- **Parts of the page in the field**: an `<ng-content select="[place=after]" ngProjectAs="[place=after]" />` in the frame lets the page put a button of its own after the box, as in the fields of the library.
- **A field that is not typed into** (the color field): a native input with `readonly`, and the panel opened by a click and by Enter.
- **A server check**: `asyncValidator` of the base works for your field too (198).

## Build it from 150

The quick way: `npm run tutorial:eject 105 path/to/new-folder` in the root of the repository writes this tutorial into a new folder as an Angular project of its own (see [Make a tutorial a project of its own](../README.md#make-a-tutorial-a-project-of-its-own)). By hand:

1. Make the application of 150 (see [Build it yourself from scratch](../150-text-fields/README.md#build-it-yourself-from-scratch)), or eject 150.
2. Add `src/app/duration.ts` and `src/app/duration-field.ts`, and replace `src/app/app.ts` and `src/app/app.config.ts` with the code above.
3. Run it:

   ```
   ng serve
   ```
