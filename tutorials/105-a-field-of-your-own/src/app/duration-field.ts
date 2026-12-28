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
