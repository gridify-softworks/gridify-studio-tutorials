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
