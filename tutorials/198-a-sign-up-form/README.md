# 198 – A sign-up form with server checks

This tutorial shows a form for a new account whose fields the server checks while the user fills them in: whether the name is free, whether an invitation code is good, and at the end the account itself. The server is played in the page, so you can see every request it gets. You will learn how to:

- check a field on the server (`asyncValidator`): a function that asks the server and says what it answered (`grdValidText`, `grdInvalidText`);
- choose when the server is asked: while typing, after a pause (`validateOn="input"`, `debounceMs`), or when the field is left;
- stop a request that is no longer needed (the `AbortSignal` of the check);
- check every field before the form is sent, and wait for the checks that are on their way (`validate()`, `valid()`, `invalid()`);
- show on a field what the server says when the account is made (`reset()` and `validate()`).

It continues the series 190–197 with the step before a sign-in: making the account. It is one page, the application of 150 with another form, without a router and without a docking engine.

```
npm run tutorial 198
```

In the root of the repository: one `npm i` there is enough for all the tutorials, and every tutorial has an address of its own (see [the tutorials](../README.md)).

Open http://localhost:30198, type `alice` into _Name_, and watch the box _The server_ on the right.

## The words first

- **A server check** is a rule that only the server can answer: is the name free, is the code good. The field asks it after its own rules pass, shows a spinner while it waits, and then the answer: green with a text (_alice-tea is free_) or red with the reason (_alice is taken_).
- **A pause after the last key** (a debounce): a field that is checked while it is typed does not ask the server about every letter, only about the text that stays the same for a moment.
- **Stopping a request**: when the user types on while the server is answering, the answer is no longer wanted. The field aborts its `AbortSignal`, and `fetch` with that signal stops the request.
- **The last word is the server's.** The checks of the fields help the user; the server checks everything again when the account is made, because somebody else may have taken the name in the meantime, and anybody can send a request without the form.

## Step by step

The application of 150 (or one made by `npm run tutorial:eject 150 path/to/new-folder` in the root of the repository): the same `src/styles.scss`, a new `src/app/app.ts`, and the server in `src/app/pretend-server.ts`.

### Step 1: the server

`src/app/pretend-server.ts` plays the backend of the shop. Its `fetch` takes the requests of the form instead of the network and answers after 800 ms, so that a field can be seen waiting:

| Request                       | Answer                                                                                                 |
| ----------------------------- | ------------------------------------------------------------------------------------------------------ |
| `GET /api/names/{name}`       | `200 { free: true }` or `200 { free: false }` (`alice`, `tomas`, `admin`, `support` are taken)         |
| `GET /api/invitations/{code}` | `200 { months: 3 }` for `TEA-2026`, `410` for `TEA-2025` (expired), `404` for any other                |
| `POST /api/accounts`          | `201` the account is made, `409 { error: 'name-taken' }`, `400` a name or a password against the rules |

It writes every request into `log` (a signal, which the box _The server_ shows), and what became of it: the answer, the request stopped, or no answer while the switch _Offline_ is on. The button _Somebody takes the name_ makes the name in the field taken on the server, as if another user had just made an account with it.

### Step 2: the name, checked while it is typed

```html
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
```

```ts
protected readonly nameRule = GrdValidators.pattern(/^[a-z0-9._-]{3,20}$/i, {
  message: 'Use 3 to 20 letters, digits, dots, dashes or underscores',
});

protected readonly nameIsFree: GrdAsyncValidator = async (name, signal) => {
  const response = await server.fetch(`/api/names/${encodeURIComponent(name)}`, { signal });
  const { free } = await response.json();
  return free ? grdValidText(`${name} is free`) : grdInvalidText(`${name} is taken`);
};
```

- **`asyncValidator`** is a function of the text and an `AbortSignal` that returns a promise of the verdict. `grdValidText` is a yes with a text to show, `grdInvalidText` a no with its reason.
- **The rules first.** `required` and `nameRule` are checked in the page, at once. The server is asked only about a text that passes them: `al` never goes to the server.
- **`validateOn="input"`** checks the name while it is typed (the default checks a field once it has been left). **`debounceMs`** is the pause after the last key before the server is asked: 400 ms here, 450 ms without it.
- **`signal`** goes to `fetch`. When the user types on, the field aborts it, and the request stops; an answer that comes anyway is not shown.
- The field asks the server once for a text: leaving the field or pressing _Create the account_ shows the answer it has.

### Step 3: the invitation code, checked when the field is left

```html
<grd-input
  #codeField
  label="Invitation code"
  hint="If a friend gave you one"
  [(value)]="code"
  [asyncValidator]="invitation"
/>
```

```ts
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
```

The field has the default `validateOn`: it is checked when it is left the first time, at once, and then after every change with the pause. It is optional: an empty code is not sent to the server, and the field says nothing.

When the server does not answer at all (the request fails), the field says so with the text of the library, _The check could not be completed_, and asks again the next time.

### Step 4: e-mail, password and terms

```html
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
<grd-checkbox #termsField label="I accept the terms of the shop" [(checked)]="terms" required />
```

The password shows how strong it is and lists what the policy asks for, each requirement marked as it is met (as in 150).

The e-mail address has no server check on purpose: a field that told whether an address has an account would tell anybody who shops here. A real server deals with an address that has an account already when the account is made (see [With a real server](#with-a-real-server)).

### Step 5: check everything, then send

_Create the account_ checks every field, waits for the server checks that are on their way, and sends the account only when every field is right:

```ts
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
  // … POST /api/accounts
}
```

- **`validate()`** checks a field now, as if it had been left: an empty required field reports, and a server check that is not answered yet is asked at once.
- **`valid()` and `invalid()`** are the verdict of a field as signals. While its server check runs, a field is neither. `answered()` is a promise that an `effect` keeps until every field has a verdict:

  ```ts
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
  ```

- **`fields`** are the fields of the template, by their names (`viewChild`); the invitation code only when it is filled in, because an empty optional field has no verdict.
- **`busy`** turns the button into a spinner while the form waits and sends.

### Step 6: what the server says at the end

The server answers the account with `201`, and the page shows _Welcome_. When it answers `409`, somebody made an account with the name after the field had asked. The field asks again, so that it shows the answer of the server where the user looks for it:

```ts
const field = this.nameField();
field?.reset();
field?.validate();
field?.focus();
```

`reset()` forgets the answer the field had (_free_), and `validate()` asks the server once more: _oolong.fan is taken_.

### Step 7: run it

```
npm run tutorial 198
```

## Try it

1. **Type `alice` into _Name_.** One request goes to the server, about the whole name, 400 ms after the last key; the field shows a spinner, and then _alice is taken_.
2. **Type `-tea` after it.** _alice-tea is free_, in green.
3. **Type `x`, wait half a second, and delete it again.** The server was asked about `alice-teax`; the log says that the request was _stopped_, and the field asks about `alice-tea` again.
4. **Press Tab.** The name is left, and no request goes out: the field shows the answer it has.
5. **Replace the name with `al`.** The rule of the page says what is wrong at once, and the server is not asked.
6. **Type `jana.tea`, then `TEA-2025` into _Invitation code_, and press Tab.** Nothing is asked while you type the code; leaving the field asks at once: _The code has expired_. Change it to `TEA-2026`: _3 months of free delivery_.
7. **Turn _Offline_ on and change the code to `tea-2026`.** The log says _no answer_, and the field _The check could not be completed_. Turn _Offline_ off, click the field and press Tab: it asks again, and the code is good.
8. **Fill in an e-mail address and a password (`Darjeeling7`), tick the terms, and press _Create the account_.** The button spins while the request is on its way; the log shows `POST /api/accounts` with the password hidden, and the page says _Welcome_. Press _Make another account_ and type `jana.tea` again: it is taken now.
9. **Fill in the form with a free name (`oolong.fan`), press _Somebody takes the name_, and then _Create the account_.** The server answers `409`, the name is asked about again, and the field says _oolong.fan is taken_, with the focus in it.
10. **Reload the page and press _Create the account_ at once.** Every required field says that it is required, and the focus goes to _Name_.

## With a real server

- **`fetch`** is the one of the browser: leave out `server.fetch` and call `fetch('/api/names/' + …, { signal })`. With `HttpClient`, a request stops when its subscription ends: `firstValueFrom(this.http.get(url).pipe(takeUntil(fromEvent(signal, 'abort'))))`.
- **The server checks everything again** when the account is made: the rules of the name and of the password, a name that is free, an invitation that is good. A field check is a help for the user, not a guard.
- **Many requests**: a check of every name while it is typed is many requests. The pause keeps them low; the server can still limit how often one address asks (`429`). The check above then fails to read the answer, and the field says that the check could not be completed.
- **The password** goes only to the account, over HTTPS, and the server keeps a hash of it (Argon2, scrypt or bcrypt), never the password.
- **An e-mail address** that has an account already: the server makes no second account and sends a message to the address instead; the form says the same in both cases, so nobody learns from it who has an account.

## The code

`src/app/app.ts`:

```ts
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
```

`src/app/pretend-server.ts`:

```ts
import { signal } from '@angular/core';

/** The names that have an account already (a real server looks them up in its database). */
const TAKEN = ['alice', 'tomas', 'admin', 'support'];

/** The invitation codes: one that gives three months of free delivery, one that has expired. */
const INVITATIONS: Readonly<Record<string, { months: number; expired?: boolean }>> = {
  'TEA-2026': { months: 3 },
  'TEA-2025': { months: 3, expired: true },
};

/** The rules of a name, the same as the form has: the server checks them again. */
const NAME = /^[a-z0-9._-]{3,20}$/i;

/** How long the server takes to answer, in milliseconds: long enough to see a field wait. */
const DELAY = 800;

/** An answer of the server, as fetch gives it. */
function answer(status: number, body?: unknown): Response {
  return new Response(body === undefined ? null : JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });
}

/** Waits `ms`; stops at once with an AbortError when the signal is aborted, as fetch does. */
function wait(ms: number, signal?: AbortSignal | null): Promise<void> {
  return new Promise((resolve, reject) => {
    const stop = () => {
      clearTimeout(timer);
      reject(new DOMException('The request was stopped.', 'AbortError'));
    };
    const timer = setTimeout(() => {
      signal?.removeEventListener('abort', stop);
      resolve();
    }, ms);
    if (signal?.aborted) stop();
    else signal?.addEventListener('abort', stop, { once: true });
  });
}

/**
 * The backend of the shop, played in the page. It answers the checks of the form (is a name
 * free, is an invitation code good) and makes the account, and it writes every request into
 * its log.
 */
export class PretendServer {
  /** Every request that came and what became of it, the newest first. */
  readonly log = signal<readonly string[]>([]);
  /** The server does not answer: every request fails as with no connection. */
  readonly offline = signal(false);

  private readonly names = new Set(TAKEN);
  private serial = 0;

  /** The requests of the form come here instead of to the network (a real form calls fetch). */
  readonly fetch = (async (input: RequestInfo | URL, init?: RequestInit): Promise<Response> => {
    const method = init?.method ?? 'GET';
    const path = String(input);
    const sent: Record<string, string> =
      typeof init?.body === 'string' ? JSON.parse(init.body) : {};
    const request = `#${++this.serial}`;
    this.write(`${request} ${method} ${path}${sentText(sent)}`);
    try {
      await wait(DELAY, init?.signal);
    } catch (error) {
      this.write(`${request} stopped: the form does not need the answer any more`);
      throw error;
    }
    if (this.offline()) {
      this.write(`${request} no answer: the server is offline`);
      throw new TypeError('Failed to fetch');
    }
    const [response, note] = this.answer(method, path, sent);
    this.write(`${request} → ${response.status}${note}`);
    return response;
  }) as typeof fetch;

  /** Somebody else makes an account with this name: from now on it is taken. */
  takeName(name: string): void {
    this.names.add(name.toLowerCase());
    this.write(`somebody else made an account: ${name}`);
  }

  private answer(method: string, path: string, sent: Record<string, string>): [Response, string] {
    const [, api, kind, value = ''] = path.split('/');
    const asked = decodeURIComponent(value);
    if (method === 'GET' && api === 'api' && kind === 'names') {
      // GET /api/names/{name}: is the name free?
      const free = !this.names.has(asked.toLowerCase());
      return [answer(200, { free }), free ? ', free' : ', taken'];
    }
    if (method === 'GET' && api === 'api' && kind === 'invitations') {
      // GET /api/invitations/{code}: 200 with what it gives, 410 expired, 404 unknown.
      const invitation = INVITATIONS[asked.toUpperCase()];
      if (!invitation) return [answer(404), ', no such code'];
      if (invitation.expired) return [answer(410), ', expired'];
      return [answer(200, { months: invitation.months }), `, ${invitation.months} months`];
    }
    if (method === 'POST' && path === '/api/accounts') {
      // POST /api/accounts: the server checks everything again before it makes the account.
      const name = sent['name'] ?? '';
      if (!NAME.test(name) || (sent['password'] ?? '').length < 8) {
        return [answer(400, { error: 'invalid' }), ', invalid'];
      }
      if (this.names.has(name.toLowerCase())) {
        return [answer(409, { error: 'name-taken' }), `, ${name} is taken`];
      }
      this.names.add(name.toLowerCase());
      return [answer(201, { name }), `, the account ${name} is made`];
    }
    return [answer(404), ''];
  }

  private write(line: string): void {
    this.log.update((log) => [`${new Date().toLocaleTimeString()}  ${line}`, ...log]);
  }
}

/** What a request sent, for the log: the fields by their names, the password hidden. */
function sentText(sent: Readonly<Record<string, string>>): string {
  const fields = Object.entries(sent).map(
    ([name, value]) => `${name}=${name === 'password' ? '•••' : value}`,
  );
  return fields.length ? ` ${fields.join(' ')}` : '';
}

/** The one server of the tutorial. */
export const server = new PretendServer();
```

`src/styles.scss`, `src/app/app.config.ts` and `src/main.ts` are the ones of 150.

## How it fits together

- **The field asks, the page answers.** The library calls the check of a field with the text and a signal, waits for its promise, shows the spinner meanwhile and the verdict after it. What the check asks, and how, is the page's: a `fetch`, an `HttpClient`, a service.
- **One run at a time.** A newer check of a field stops the older one (its signal is aborted), and an answer of an older check is never shown over a newer one, even when the server ignores the abort.
- **A question is asked once.** The field remembers the last question and its answer: the same text again (leaving the field, `validate()`) shows the answer without a request. A check that failed (no answer) is not remembered, so the next one asks again. `reset()` forgets the answer.
- **The verdict is a signal.** `valid()` and `invalid()` of every field are signals, so the page can wait for them (`answered()`), or enable something when all are right.

## What you get without writing any of it

- **The spinner** in the field while the server answers, the green frame and the check mark of a free name, the red frame and the reason of a taken one, in the place of the hint.
- **The pause and the stop**: the server is asked about the text that stays, and a request that is no longer needed is aborted.
- **The rules before the server**: a text that fails the rules of the field never goes to the server.
- **A failed check** shows _The check could not be completed_ in the language of the application, and is asked again.
- **The password**: the strength bar and the list of what the policy asks for, each requirement marked as it is met, as in 150.

## More

- **A check by its name**: `inject(GrdValidation).registerAsync('freeName', check)` once, at the start of the application, and `asyncValidator="freeName"` on any field.
- **Angular forms**: with `formControlName`, a no of the server is the error `grdAsync` of the control. The control is not `pending` while the check runs, so wait for the verdicts of the fields as here before the form is sent.
- **A check on more fields**: `grd-mask-input`, `grd-textarea`, `grd-spinner` and `grd-combobox` take `asyncValidator` and `debounceMs` too.

## Build it from 150

The quick way: `npm run tutorial:eject 198 path/to/new-folder` in the root of the repository writes this tutorial into a new folder as an Angular project of its own (see [Make a tutorial a project of its own](../README.md#make-a-tutorial-a-project-of-its-own)). By hand:

1. Make the application of 150 (see [Build it yourself from scratch](../150-text-fields/README.md#build-it-yourself-from-scratch)), or eject 150.
2. Add `src/app/pretend-server.ts` and replace `src/app/app.ts` with the code above. With a real server, leave out `pretend-server.ts` and call `fetch`.
3. Run it:

   ```
   ng serve
   ```
