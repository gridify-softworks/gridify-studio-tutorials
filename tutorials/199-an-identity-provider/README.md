# 199 – An identity provider

This tutorial lets the user sign in at an identity provider, as an application signs in with Microsoft Entra ID, Keycloak or Okta: OpenID Connect, the Authorization Code flow with PKCE. The identity provider is played in the application (_Pretend ID_), so the tutorial needs no server. You will learn how to:

- add an identity provider to the sign-in (`grdOidcProvider` with `authority`, `clientId`, `redirectUri` and `scope`);
- send the user there from the sign-in screen, and take the user back on the page of the return (`GrdAuth.complete`, `takeReturnUrl`);
- use what the identity provider said: the user from the claims of the ID token, and the access token for the requests (`accessToken()`);
- renew the session with a refresh token (`offline_access`, `refresh()`), and sign out at the identity provider too (`postLogoutRedirectUri`).

It is the tenth tutorial of the series about signing in (190–200), and it starts from the application of 190. The next one, 200, starts from this application and signs in at Keycloak, a real identity provider that runs on your own machine.

```
npm run tutorial 199
```

In the root of the repository: one `npm i` there is enough for all the tutorials, and every tutorial has an address of its own (see [the tutorials](../README.md)).

Open http://localhost:30199, open **Orders** and press _Sign in with Pretend ID_.

## The words first

- **An identity provider** signs users in for other applications: Microsoft Entra ID, Keycloak, Okta, Auth0. The application keeps no passwords: it sends the user there, and gets back who signed in.
- **OpenID Connect** is how the two talk. In the **Authorization Code flow**, the browser leaves for the identity provider and comes back with a **code**; the application trades the code for the **tokens** at the **token endpoint**, a request in the background.
- **The tokens**: the **ID token** says who signed in (its **claims**: `sub`, `name`, `email`, `roles`…), the **access token** goes with the requests to the server of the application, and the **refresh token** gets new tokens before they run out.
- **The client** is the application as the identity provider knows it: a `clientId`, and the addresses where the identity provider may send the user (`redirectUri`, `postLogoutRedirectUri`). A page in a browser cannot keep a secret, so it is a **public client**.
- **PKCE** stands in for the secret. Before the trip, the library makes a random **verifier** and sends only its hash, the **challenge**. The code is traded only with the verifier, so a code that somebody else catches on its way is worth nothing.

## Step by step

It starts from the application of 190: the same `main.ts` and `styles.scss`, the pages Home and Orders, the guard and the sign-in page. `demo-server.ts` goes; `identity.ts`, `callback.page.ts` and the three files of Pretend ID are new.

### Step 1: the identity provider

`src/app/identity.ts`:

```ts
import { grdOidcProvider } from '@gridify/studio';
import { CLIENT_ID, PRETEND_ID, pretendIdFetch, REDIRECT_URI, SIGNED_OUT_URI } from './pretend-id';

/**
 * The sign-in through an identity provider that speaks OpenID Connect: the Authorization Code flow
 * with PKCE. The button takes the page to the identity provider, which sends the user back to
 * `redirectUri` with a code; the page there trades the code for the tokens (see callback.page.ts).
 */
export const identity = grdOidcProvider({
  id: 'oidc',
  label: 'Sign in with Pretend ID',
  // The address of the identity provider: its other addresses come from its discovery document.
  authority: PRETEND_ID,
  // What the application is registered under there.
  clientId: CLIENT_ID,
  redirectUri: REDIRECT_URI,
  // offline_access asks for a refresh token: the session is renewed before it ends.
  scope: 'openid profile email offline_access',
  // Signing out leaves for the identity provider too, which sends the user back here.
  postLogoutRedirectUri: SIGNED_OUT_URI,
  // Only for Pretend ID, whose back channel is played in this page: a real one needs no fetch.
  fetch: pretendIdFetch,
});
```

- **`authority`** is the address of the identity provider, the issuer. The library asks it for its discovery document (`/.well-known/openid-configuration`), which gives the other addresses: where the user signs in, the token endpoint, the sign-out. An address has to be `https`; `http` only on the machine itself (`localhost`).
- **`clientId`** and **`redirectUri`** are what the application is registered under at the identity provider: the identity provider sends a code only to an address registered for the client.
- **`scope`** says what the application asks for: `openid` (always, the library adds it), `profile` and `email` for the claims of the user, and `offline_access` for a refresh token.
- **`postLogoutRedirectUri`**: signing out leaves for the identity provider too, which ends the session there and sends the user back to this address. Without it, signing out ends only the session in the application.
- **`fetch`** is only for Pretend ID (Step 7). A real identity provider needs none.

### Step 2: tell the application about it

`src/app/app.config.ts` puts the provider in the place of the pretend server of 190:

```ts
import { ApplicationConfig, provideBrowserGlobalErrorListeners } from '@angular/core';
import { provideRouter } from '@angular/router';
import { provideGrdAuth } from '@gridify/studio';
import { routes } from './app.routes';
import { identity } from './identity';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    // The pages of the application, the page of the return, and the pages of Pretend ID.
    provideRouter(routes),
    // The sign-in, with one way: the identity provider (see identity.ts). The tokens stay in
    // memory, so F5 ends the session here; Pretend ID remembers the user, and the next sign-in is
    // one click.
    provideGrdAuth({ providers: [identity] }),
  ],
};
```

### Step 3: the page of the return

The identity provider sends the user back to `redirectUri` with a code in the address: `/auth/callback?code=…&state=…`. `src/app/app.routes.ts` has a page for that address, and the pages of Pretend ID:

```ts
import { Routes } from '@angular/router';
import { grdAuthGuard } from '@gridify/studio';
import { CallbackPage } from './callback.page';
import { HomePage } from './home.page';
import { OrdersPage } from './orders.page';
import { PretendIdLogoutPage } from './pretend-id-logout.page';
import { PretendIdPage } from './pretend-id.page';
import { SignInPage } from './sign-in.page';

/** The guard of a page that needs a signed-in user, as in tutorial 190. */
const signedIn = grdAuthGuard({ signIn: '/sign-in' });

export const routes: Routes = [
  { path: '', component: HomePage, title: 'Home' },
  { path: 'sign-in', component: SignInPage, title: 'Sign in' },
  // Where the identity provider sends the user back to, with a code (`redirectUri` in identity.ts).
  { path: 'auth/callback', component: CallbackPage, title: 'Signing in' },
  { path: 'orders', component: OrdersPage, title: 'Orders', canActivate: [signedIn] },
  // The pages of Pretend ID. A real identity provider is a site of its own: these routes play it.
  { path: 'pretend-id/authorize', component: PretendIdPage, title: 'Pretend ID' },
  { path: 'pretend-id/logout', component: PretendIdLogoutPage, title: 'Pretend ID' },
  { path: '**', redirectTo: '' },
];
```

`src/app/callback.page.ts`:

```ts
import { Component, inject, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { GrdAuth, grdLoginError, tkx } from '@gridify/studio';

/**
 * The page that the identity provider sends the user back to (`redirectUri`), with a code in the
 * address. `complete` checks it and trades it for the tokens; then the user goes on to the page
 * that they wanted to see.
 */
@Component({
  selector: 'app-callback',
  imports: [RouterLink],
  template: `
    @if (problem(); as text) {
      <h1>The sign-in did not work</h1>
      <p>{{ text }}</p>
      <p><a routerLink="/sign-in">Back to the sign-in</a></p>
    } @else {
      <p>Signing in…</p>
    }
  `,
  styles: `
    :host {
      display: block;
      padding: 16px 24px;
    }
    a {
      color: var(--grd-link-color, var(--grd-accent));
    }
  `,
})
export class CallbackPage {
  private readonly auth = inject(GrdAuth);
  private readonly router = inject(Router);
  protected readonly problem = signal<string | null>(null);

  constructor() {
    void this.finish();
  }

  private async finish(): Promise<void> {
    const result = await this.auth.complete('oidc', location.href);
    if (result.status === 'ok') {
      // The page that the sign-in began for: the provider kept it while the user was away (/orders
      // when the guard sent the user to the sign-in, else /). replaceUrl: the address with the code
      // does not stay in the history of the browser.
      void this.router.navigateByUrl(this.auth.takeReturnUrl(), { replaceUrl: true });
    } else {
      // What went wrong, in the words of the sign-in screen: the user cancelled at the identity
      // provider, the return came too late or twice, the token was not right, the network failed…
      const error = grdLoginError(result.status === 'error' ? result : { code: 'unavailable' });
      this.problem.set('key' in error ? tkx(error.key) : error.text);
    }
  }
}
```

- **`complete('oidc', location.href)`** reads the address, checks the state, trades the code and the verifier for the tokens, checks the ID token, and signs the user in. Every return is good once: the verifier, the state and the nonce are taken away before anything else is done with it.
- **`takeReturnUrl()`** gives the page that the sign-in began for. The page was gone while the user was at the identity provider, so the provider kept the address for the trip and hands it back.
- **A failure** has the text of the sign-in screen (`grdLoginError`): a cancel at the identity provider, a return that came too late or twice, a token that is not right, a network that failed.

### Step 4: the sign-in page

`src/app/sign-in.page.ts` has the sign-in screen of 190:

<!-- prettier-ignore -->
```html
<!--
  The sign-in screen of tutorial 190. Its provider is an identity provider: no fields, one
  button, which leaves for Pretend ID. The user comes back to /auth/callback (see
  callback.page.ts), so (signedIn) of this screen is never needed.
-->
<grd-login
  heading="Sign in to the orders"
  subtitle="With your account at Pretend ID"
  [preferences]="false"
/>
```

- **One button**: `grd-login` draws a button for an identity provider, with its `label`. Pressing it starts the trip (`GrdAuth.begin`): the verifier, the challenge, the state and the nonce, and the browser goes to the identity provider.
- **The guard** of 190 still sends a user who is not signed in to this page, and remembers the page they wanted.

### Step 5: what the application got

`src/app/orders.page.ts` shows the user, the tokens and the claims:

<!-- prettier-ignore -->
```html
<h2>What the application knows</h2>
<dl>
  <dt>The user</dt>
  <dd>{{ user.id }}: {{ user.email }}, roles {{ user.roles.join(', ') }}</dd>
  <dt>The access token</dt>
  <dd>
    <code>{{ auth.accessToken() }}</code>
  </dd>
  <dt>The session ends</dt>
  <dd>{{ auth.session().expiresAt | date: 'mediumTime' }}</dd>
</dl>
<grd-button label="Renew the session" (pressed)="renew()" />
```

```ts
/** All the claims of the ID token, which the user keeps (`user.claims`). */
protected readonly claims = computed(() =>
  Object.entries(this.auth.user()?.claims ?? {}).map(([name, value]) => ({
    name,
    value: JSON.stringify(value),
  })),
);
```

```ts
/**
 * A new access token for the refresh token, as the library does by itself a minute before the
 * session ends. Pretend ID turns the refresh token: the old one is gone, a new one comes.
 */
protected async renew(): Promise<void> {
  await this.auth.refresh();
  this.log.set(pretendLog());
}
```

- **The user** comes from the claims of the ID token: `sub` is its id, `name` the name to show, `email` the e-mail, `roles` the roles (`rolesClaim` for another claim); all the claims are kept in `user.claims`.
- **`accessToken()`** is the token for the requests to the server of the application (`Authorization: Bearer`; `grdAuthInterceptor` of 191 and 193 adds it). It is kept in memory only.
- **`refresh()`** trades the refresh token for new tokens, as the library does by itself a minute before the session ends. Pretend ID turns the refresh token: every one is good once.

### Step 6: signing out

`src/app/app.ts` keeps the header of 190, with _Sign out_:

```ts
/**
 * Ends the session here at once. Then the provider takes back the refresh token at the identity
 * provider, and leaves for its sign-out page, which ends the session there too and sends the user
 * back to `postLogoutRedirectUri`.
 */
protected signOut(): void {
  void this.auth.signOut();
}
```

**`signOut()`** ends the session in the application at once. Then the provider takes back the refresh token at the identity provider (its revocation endpoint), and leaves for its sign-out page with `post_logout_redirect_uri`.

### Step 7: Pretend ID

A real identity provider is a site of its own. Pretend ID plays one in the application: its pages are routes, and what the library asks it in the background goes through the `fetch` of the provider. `src/app/pretend-id.ts`:

```ts
import { grdBase64Url, grdPkceChallenge } from '@gridify/studio';

// Pretend ID: an identity provider played in this application, so the tutorial needs no server. Its
// pages (signing in, signing out) are routes of the application; its back channel (the addresses
// the provider asks in the background, such as the token endpoint) is the `fetch` that identity.ts
// gives the provider.

/** The address of Pretend ID, the issuer. `http` is allowed only on the machine itself. */
export const PRETEND_ID = `${location.origin}/pretend-id`;
/** The application at Pretend ID: its id, and the addresses where Pretend ID sends the user. */
export const CLIENT_ID = 'orders-app';
export const REDIRECT_URI = `${location.origin}/auth/callback`;
export const SIGNED_OUT_URI = `${location.origin}/`;

/** A person who has an account at Pretend ID. */
export interface Person {
  sub: string;
  name: string;
  email: string;
  roles: string[];
}

export const PEOPLE: readonly Person[] = [
  { sub: 'eva', name: 'Eva Müller', email: 'eva@example.com', roles: ['editor'] },
  { sub: 'jan', name: 'Jan Novák', email: 'jan@example.com', roles: ['viewer'] },
];

/** What a code stands for: the request of the application, and who signed in. */
export interface Grant {
  clientId: string;
  redirectUri: string;
  challenge: string;
  nonce: string;
  sub: string;
}

/** Pretend ID keeps its memory in the storage of the tab: the page reloads on every trip. */
const CODES = 'pretend-id.codes';
const REFRESH = 'pretend-id.refresh';
const PERSON = 'pretend-id.person';
const LOG = 'pretend-id.log';

const read = <T>(key: string, empty: T): T =>
  JSON.parse(sessionStorage.getItem(key) ?? 'null') ?? empty;
const write = (key: string, value: unknown) => sessionStorage.setItem(key, JSON.stringify(value));
const random = () => grdBase64Url(crypto.getRandomValues(new Uint8Array(16)));
const json = (status: number, body: unknown) =>
  new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } });

/** A line of what Pretend ID was asked, for the page of the orders. */
export function pretendLog(line?: string): string[] {
  const lines = read<string[]>(LOG, []);
  if (line) write(LOG, [...lines, line].slice(-8));
  return read<string[]>(LOG, []);
}

/** The person who is signed in at Pretend ID, so the next sign-in is one click. */
export function rememberedPerson(): Person | null {
  return PEOPLE.find((person) => person.sub === sessionStorage.getItem(PERSON)) ?? null;
}

/** The sign-in page of Pretend ID: a code for the application, used once at the token endpoint. */
export function grantCode(grant: Grant): string {
  const code = random();
  write(CODES, { ...read<Record<string, Grant>>(CODES, {}), [code]: grant });
  sessionStorage.setItem(PERSON, grant.sub);
  return code;
}

/** The sign-out page of Pretend ID: it forgets who was signed in there. */
export function forgetPerson(): void {
  sessionStorage.removeItem(PERSON);
}

/** An ID token as Pretend ID writes it: claims, and no signature (the provider checks none). */
function idToken(person: Person, nonce: string): string {
  const now = Math.floor(Date.now() / 1000);
  const part = (value: unknown) => grdBase64Url(new TextEncoder().encode(JSON.stringify(value)));
  const claims = { iss: PRETEND_ID, aud: CLIENT_ID, iat: now, exp: now + 3600, nonce, ...person };
  return `${part({ alg: 'none', typ: 'JWT' })}.${part(claims)}.`;
}

/** The token endpoint: a code and its verifier for the tokens, or a refresh token for new ones. */
async function token(form: URLSearchParams): Promise<Response> {
  if (form.get('grant_type') === 'authorization_code') {
    const codes = read<Record<string, Grant>>(CODES, {});
    const grant = codes[form.get('code') ?? ''];
    // A code is good for one trade only.
    delete codes[form.get('code') ?? ''];
    write(CODES, codes);
    const verified =
      grant &&
      grant.clientId === form.get('client_id') &&
      grant.redirectUri === form.get('redirect_uri') &&
      (await grdPkceChallenge(form.get('code_verifier') ?? '')) === grant.challenge;
    const person = PEOPLE.find((one) => one.sub === grant?.sub);
    if (!verified || !person) return json(400, { error: 'invalid_grant' });
    const refreshToken = `rt-${random()}`;
    write(REFRESH, { ...read<Record<string, string>>(REFRESH, {}), [refreshToken]: person.sub });
    return json(200, {
      token_type: 'Bearer',
      access_token: `at-${random()}`,
      id_token: idToken(person, grant.nonce),
      refresh_token: refreshToken,
      expires_in: 3600,
    });
  }
  if (form.get('grant_type') === 'refresh_token') {
    const tokens = read<Record<string, string>>(REFRESH, {});
    const sub = tokens[form.get('refresh_token') ?? ''];
    if (!sub) return json(400, { error: 'invalid_grant' });
    // The refresh token turns: the old one is gone, a new one comes.
    delete tokens[form.get('refresh_token') ?? ''];
    const refreshToken = `rt-${random()}`;
    write(REFRESH, { ...tokens, [refreshToken]: sub });
    return json(200, {
      token_type: 'Bearer',
      access_token: `at-${random()}`,
      refresh_token: refreshToken,
      expires_in: 3600,
    });
  }
  return json(400, { error: 'unsupported_grant_type' });
}

/** The back channel of Pretend ID: what the provider asks with `fetch`. */
export async function pretendIdFetch(
  input: RequestInfo | URL,
  init: RequestInit = {},
): Promise<Response> {
  const path = new URL(String(input)).pathname.replace('/pretend-id', '');
  const form = new URLSearchParams(typeof init.body === 'string' ? init.body : '');
  let answer: Response;
  if (path === '/.well-known/openid-configuration') {
    answer = json(200, {
      issuer: PRETEND_ID,
      authorization_endpoint: `${PRETEND_ID}/authorize`,
      token_endpoint: `${PRETEND_ID}/token`,
      revocation_endpoint: `${PRETEND_ID}/revoke`,
      end_session_endpoint: `${PRETEND_ID}/logout`,
    });
  } else if (path === '/token') {
    answer = await token(form);
  } else if (path === '/revoke') {
    const tokens = read<Record<string, string>>(REFRESH, {});
    delete tokens[form.get('token') ?? ''];
    write(REFRESH, tokens);
    answer = json(200, {});
  } else {
    answer = json(404, { error: 'not_found' });
  }
  const grant = form.get('grant_type') ? ` (${form.get('grant_type')})` : '';
  pretendLog(`${init.method ?? 'GET'} ${path}${grant}: ${answer.status}`);
  return answer;
}
```

`src/app/pretend-id.page.ts` is its sign-in page, at its authorization endpoint (`/pretend-id/authorize`):

```ts
export class PretendIdPage {
  protected readonly request = new URLSearchParams(location.search);
  protected readonly people = PEOPLE;
  protected readonly remembered = rememberedPerson();
  protected readonly issuer = PRETEND_ID;
  /**
   * A code goes only to an application that Pretend ID knows, to its registered address, and with
   * the challenge of PKCE: an application in a browser has no secret to prove who it is.
   */
  protected readonly known =
    this.request.get('client_id') === CLIENT_ID &&
    this.request.get('redirect_uri') === REDIRECT_URI &&
    this.request.get('code_challenge_method') === 'S256' &&
    !!this.request.get('code_challenge');

  /** A code for the application, and back to it with the code and the state it sent. */
  protected signIn(person: Person): void {
    const code = grantCode({
      clientId: CLIENT_ID,
      redirectUri: REDIRECT_URI,
      challenge: this.request.get('code_challenge') ?? '',
      nonce: this.request.get('nonce') ?? '',
      sub: person.sub,
    });
    this.back({ code });
  }

  /** The user gave up: back with an error instead of a code. */
  protected cancel(): void {
    this.back({ error: 'access_denied' });
  }

  /** Back to the application, at its registered address, with the answer and the state it sent. */
  private back(answer: Record<string, string>): void {
    const params = new URLSearchParams({ ...answer, state: this.request.get('state') ?? '' });
    location.assign(`${REDIRECT_URI}?${params}`);
  }
}
```

`src/app/pretend-id-logout.page.ts` is its sign-out page (`/pretend-id/logout`):

```ts
export class PretendIdLogoutPage {
  /**
   * Only a registered address: Pretend ID never sends anybody to an address that a link made up.
   */
  protected readonly back =
    new URLSearchParams(location.search).get('post_logout_redirect_uri') === SIGNED_OUT_URI
      ? SIGNED_OUT_URI
      : null;

  constructor() {
    forgetPerson();
  }
}
```

- **The discovery document** names the issuer and the addresses. The library takes it only when the issuer is the very `authority` it asked.
- **The sign-in page** gives a code only to a client it knows, for its registered address, and with a challenge. It remembers who signed in, so the next sign-in is one click.
- **The token endpoint** checks that the code is for this client and this address, and that the hash of the verifier is the challenge; a code is good for one trade. The ID token has the issuer, the audience (the client), the end, the nonce of the request and the claims of the person. A real identity provider signs it; Pretend ID does not, and the library does not check the signature (see [How it fits together](#how-it-fits-together)).
- **The sign-out page** ends the session at Pretend ID, and offers the way back only to the registered address.

`src/app/app.ts` shows nothing of the application around the pages of Pretend ID (`@if (!pretendId)` around the header and the links):

```ts
/**
 * Is it a page of Pretend ID? The browser only ever comes to one by loading its address (never by
 * a link of the router), so the address at the start says it.
 */
protected readonly pretendId = location.pathname.startsWith('/pretend-id/');
```

### Step 8: run it

```
npm run tutorial 199
```

## Try it

1. **Open _Orders_.** The guard sends you to the sign-in page, which has one button: _Sign in with Pretend ID_.
2. **Press it.** The browser leaves for Pretend ID. Its address has the request: `response_type=code`, `client_id=orders-app`, `redirect_uri`, `scope`, `state`, `nonce`, `code_challenge` and `code_challenge_method=S256`.
3. **Choose _Sign in as Eva Müller_.** Pretend ID sends you to `/auth/callback?code=…&state=…`, and the page of the return takes you on to the orders. The header says _Signed in as Eva Müller_. The page shows the user, the access token, the claims of the ID token, and what Pretend ID was asked: the discovery document twice (before the trip, and after it, when the application started again) and the token (`POST /token (authorization_code)`). The sign-in page of Pretend ID is not in the list: the browser went there, nothing asked it in the background.
4. **Press _Renew the session_.** A new access token, a later end of the session, and `POST /token (refresh_token)` in the list.
5. **Press F5.** The tokens were in memory only: nobody is signed in, and the guard sends you to the sign-in page. Press the button: Pretend ID remembers you, _Continue as Eva Müller_ is one click.
6. **Press _Sign out_.** The browser leaves for the sign-out page of Pretend ID: _You are signed out of Pretend ID._ Before that, the provider took back the refresh token (`POST /revoke`, in the list after the next sign-in). _Back to the application_: nobody is signed in.
7. **Open _Orders_, press _Sign in with Pretend ID_, and press _Cancel_ at Pretend ID.** The page of the return says _The sign-in was cancelled._ Go _Back to the sign-in_ and sign in as Jan Novák: other claims, and the role `viewer`. This sign-in began at the sign-in page, not at the orders, so it ends on Home.

## How it fits together

- **The application never sees a password.** The identity provider signs the user in, and the application gets only a code, then the tokens.
- **The browser carries the code, the background request the tokens.** The code travels in the address (the history, the logs of servers), so it is good once, for a short time, for one address, and only with the verifier, which never left the tab.
- **The state and the nonce** tie the return to the sign-in that began in this tab: a return without the state that was sent is refused, and an ID token without the nonce of the request too.
- **The tokens stay in memory.** Nothing can read them from the storage of the browser (what is under `pretend-id.` in the storage of the tab is the memory of Pretend ID, the other side), and F5 ends the session in the application; the identity provider remembers the user, so a new sign-in is quick (with a real one, often without a click).
- **The server of the application decides what a token is worth.** The library checks the claims of the ID token (the issuer, the audience, the end, the nonce), not its signature: it came straight from the token endpoint. The server checks every access token it is sent: its signature, its issuer, its audience and its end.

## What you get without writing any of it

- **The discovery** of the addresses, asked once after every start of the application, when it is first needed.
- **PKCE, the state and the nonce**, kept in the storage of the tab for the trip (ten minutes at most) and used once.
- **The check of the ID token**, and the user from its claims (`sub`, `name`, `email`, `roles`, `picture`, `locale`).
- **The refresh** a minute before the end, with a refresh token that turns, and a check that a new ID token is about the same person.
- **The sign-out**: the refresh token taken back, and the session ended at the identity provider.
- **The button** on the sign-in screen, and the texts of the failures in every language of the library.

## With a real identity provider

- **Register the application** as a public client (a single-page application) with the Authorization Code flow and PKCE, and the addresses of `redirectUri` and `postLogoutRedirectUri`.
- **`authority`** is the issuer: Keycloak `https://<host>/realms/<realm>`, Microsoft Entra ID `https://login.microsoftonline.com/<tenant id>/v2.0`. Leave out `fetch`.
- **Roles in another claim**: `rolesClaim` (Keycloak: `realm_access.roles`); permissions with `permissionsClaim`.
- **More from the identity provider**: `userinfo: true` asks its userinfo endpoint too; `extraParams` adds `prompt`, `login_hint`, `domain_hint` or `audience` to the request.
- **No discovery document**: `endpoints` gives the addresses by hand.
- **More identity providers on one screen**: every provider has an `id` of its own (`oidc:microsoft`, `oidc:keycloak`) and an address of the return of its own, whose page calls `complete` with that id.
- **The tokens only on a server** (a backend for the frontend): the server talks to the identity provider and keeps the session in a cookie, as in 195 (`grdSessionProvider`).

## Build it yourself

`npm run tutorial:eject 199 path/to/new-folder` writes this tutorial as an Angular project of its own. By hand: start from your application of 190, take `demo-server.ts` out, add `identity.ts`, `callback.page.ts`, `pretend-id.ts`, `pretend-id.page.ts` and `pretend-id-logout.page.ts` to `src/app`, and replace `app.config.ts`, `app.routes.ts`, `app.ts`, `home.page.ts`, `sign-in.page.ts` and `orders.page.ts` with the ones of this tutorial. With a real identity provider, leave out the files of Pretend ID, its routes, `pretendId` in `app.ts`, and `fetch`.
