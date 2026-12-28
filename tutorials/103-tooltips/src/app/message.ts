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
