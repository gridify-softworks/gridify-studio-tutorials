import { Component, Injector, computed, effect, inject, signal, viewChild } from '@angular/core';
import {
  GrdAppHeader,
  type GrdAsyncValidator,
  GrdButton,
  GrdCheckbox,
  GrdGroupBox,
  GrdInput,
  GrdPassword,
  type GrdPasswordPolicy,
  GrdSwitch,
  GrdValidators,
  grdInvalidText,
  grdValidText,
} from '@gridify/studio';
import { server } from './pretend-server';

@Component({
  selector: 'app-root',
  imports: [GrdAppHeader, GrdButton, GrdCheckbox, GrdGroupBox, GrdInput, GrdPassword, GrdSwitch],
  template: `
    <grd-app-header productName="Tea House" subtitle="Tutorial 198" preferences="theme density" />
    <main>
      <div class="page">
        <p>
          A new account of a tea shop. The server checks the name while it is typed, and the
          invitation code when the field is left; the box on the right shows every request it gets.
        </p>

        <div class="boxes">
          @if (created(); as name) {
            <grd-group-box heading="Welcome">
              <p>
                The account <strong>{{ name }}</strong> is ready. The name is taken now.
              </p>
              <div class="actions">
                <grd-button label="Make another account" (pressed)="another()" />
              </div>
            </grd-group-box>
          } @else {
            <grd-group-box heading="A new account">
              <!-- checked by the server while it is typed, 400 ms after the last key -->
              <grd-input
                #nameField
                label="Name"
                hint="3 to 20 letters, digits, dots, dashes or underscores"
                autocomplete="username"
                [(value)]="name"
                [validators]="[nameRule]"
                [asyncValidator]="nameIsFree"
                [debounceMs]="400"
                validateOn="input"
                required
              />
              <grd-input
                #emailField
                label="E-mail"
                type="email"
                autocomplete="email"
                [(value)]="email"
                [validators]="['email']"
                required
              />
              <grd-password
                #passwordField
                label="Password"
                autocomplete="new-password"
                [(value)]="password"
                [policy]="policy"
                strength
                showRules
                required
              />
              <!-- optional: checked by the server when the field is left, and only when filled -->
              <grd-input
                #codeField
                label="Invitation code"
                hint="If a friend gave you one"
                [(value)]="code"
                [asyncValidator]="invitation"
              />
              <grd-checkbox
                #termsField
                label="I accept the terms of the shop"
                [(checked)]="terms"
                required
              />
              <div class="actions">
                <grd-button
                  label="Create the account"
                  variant="primary"
                  [busy]="busy()"
                  (pressed)="create()"
                />
                <span aria-live="polite">{{ status() }}</span>
              </div>
            </grd-group-box>
          }

          <grd-group-box heading="The server">
            <grd-switch label="Offline" [(checked)]="server.offline" />
            <div class="actions">
              <grd-button
                label="Somebody takes the name"
                [disabled]="!name() || !!created()"
                (pressed)="server.takeName(name())"
              />
            </div>
            <ol class="log" aria-label="Requests">
              @for (line of server.log(); track $index) {
                <li>{{ line }}</li>
              }
            </ol>
          </grd-group-box>
        </div>
      </div>
    </main>
  `,
  styles: `
    .log {
      max-height: 22em;
      margin: 12px 0 0;
      padding: 0;
      overflow: auto;
      list-style: none;
      font-family: var(--grd-font-mono);
      font-size: 12px;
      line-height: 1.6;
    }
  `,
})
export class App {
  private readonly injector = inject(Injector);
  protected readonly server = server;

  protected readonly name = signal('');
  protected readonly email = signal('');
  protected readonly password = signal('');
  protected readonly code = signal('');
  protected readonly terms = signal(false);

  /** The name of the account that was made, or null while the form is shown. */
  protected readonly created = signal<string | null>(null);
  protected readonly busy = signal(false);
  protected readonly status = signal('');

  protected readonly policy: GrdPasswordPolicy = { minLength: 8, upper: true, digit: true };

  /** The rule of a name, checked in the page before the server is asked. */
  protected readonly nameRule = GrdValidators.pattern(/^[a-z0-9._-]{3,20}$/i, {
    message: 'Use 3 to 20 letters, digits, dots, dashes or underscores',
  });

  /** The server check of the name. The signal stops the request when the user types on. */
  protected readonly nameIsFree: GrdAsyncValidator = async (name, signal) => {
    const response = await server.fetch(`/api/names/${encodeURIComponent(name)}`, { signal });
    const { free } = await response.json();
    return free ? grdValidText(`${name} is free`) : grdInvalidText(`${name} is taken`);
  };

  /** The server check of an invitation code: what it gives, or why it does not. */
  protected readonly invitation: GrdAsyncValidator = async (code, signal) => {
    const response = await server.fetch(`/api/invitations/${encodeURIComponent(code)}`, {
      signal,
    });
    if (response.ok) {
      const { months } = await response.json();
      return grdValidText(`${months} months of free delivery`);
    }
    return grdInvalidText(response.status === 410 ? 'The code has expired' : 'No such code');
  };

  // The fields of the form, by their names in the template.
  private readonly nameField = viewChild<GrdInput>('nameField');
  private readonly emailField = viewChild<GrdInput>('emailField');
  private readonly passwordField = viewChild<GrdPassword>('passwordField');
  private readonly codeField = viewChild<GrdInput>('codeField');
  private readonly termsField = viewChild<GrdCheckbox>('termsField');

  /** The fields that must have a verdict before the account is sent; the code only when filled. */
  private readonly fields = computed(() =>
    [
      this.nameField(),
      this.emailField(),
      this.passwordField(),
      this.code() ? this.codeField() : undefined,
      this.termsField(),
    ].filter((field): field is Field => field !== undefined),
  );

  /** Checks every field, waits for the server checks that are on their way, and sends it all. */
  protected async create(): Promise<void> {
    this.status.set('');
    this.busy.set(true);
    for (const field of this.fields()) field.validate();
    await this.answered();
    const wrong = this.fields().find((field) => field.invalid());
    if (wrong) {
      this.busy.set(false);
      wrong.focus();
      return;
    }
    try {
      const account = { name: this.name(), email: this.email(), password: this.password() };
      const response = await server.fetch('/api/accounts', {
        method: 'POST',
        body: JSON.stringify(this.code() ? { ...account, code: this.code() } : account),
      });
      if (response.status === 201) {
        this.created.set(this.name());
      } else if (response.status === 409) {
        // Somebody made an account with the name after the field asked: the field asks again.
        const field = this.nameField();
        field?.reset();
        field?.validate();
        field?.focus();
      } else {
        this.status.set('The server did not make the account.');
      }
    } catch {
      this.status.set('The server does not answer. Try it again in a moment.');
    } finally {
      this.busy.set(false);
    }
  }

  /** Back to an empty form, for another account. */
  protected another(): void {
    this.name.set('');
    this.email.set('');
    this.password.set('');
    this.code.set('');
    this.terms.set(false);
    this.created.set(null);
  }

  /** Waits until every field has its verdict: the server checks on their way have answered. */
  private answered(): Promise<void> {
    return new Promise((resolve) => {
      const watch = effect(
        () => {
          if (!this.fields().every((field) => field.valid() || field.invalid())) return;
          watch.destroy();
          resolve();
        },
        { injector: this.injector },
      );
    });
  }
}

/** What the form needs of a field: to check it, its verdict and the focus. */
type Field = GrdInput | GrdPassword | GrdCheckbox;
