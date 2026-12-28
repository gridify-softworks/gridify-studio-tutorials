# 200 – Keycloak

This tutorial signs in at Keycloak, an identity provider that you run yourself: here in a container, on your own machine. The application is the one of 199, and so is the way it signs in (OpenID Connect, the Authorization Code flow with PKCE, `grdOidcProvider`); only the identity provider is a real one now, with its own sign-in page, its users and their passwords, and tokens that it signs. And the orders come from a server now, a small one beside the application, which gives them only for an access token of Keycloak. You will learn how to:

- run Keycloak with Docker, and give it a realm from a file when it starts (`compose.yaml`, `keycloak/orders-realm.json`);
- register the application at the identity provider: a public client with PKCE, the addresses where it may come back, and the pages that may call it (`redirectUris`, `post.logout.redirect.uris`, `webOrigins`);
- give the users roles at Keycloak, and take them in the application (`realm_access.roles`, `rolesClaim`);
- point `grdOidcProvider` at Keycloak, and see what a real identity provider adds: the password asked on its own page, a session that it keeps, signed tokens, and a sign-out that ends its session;
- check the access token on the server of the application (`server/orders-api.mjs`): its signature, its issuer, its audience and its end, and then what the user may do (`401` and `403`);
- send the access token with the requests of the application (`grdAuthInterceptor`), through the proxy of the dev server (`src/proxy.conf.json`).

It is the last tutorial of the series about signing in (190–200), and it starts from the application of 199.

Besides Node.js, it needs **Docker** (Docker Desktop on Windows and macOS): Keycloak runs in a container. In the folder of the tutorial, `tutorials/200-keycloak`,

```
docker compose up
```

starts Keycloak on http://localhost:8080 (the first time, Docker downloads its image). In a second terminal, in the same folder,

```
node server/orders-api.mjs
```

starts the server of the orders on http://localhost:3000. Then, in the root of the repository:

```
npm run tutorial 200
```

Open http://localhost:30200, open **Orders**, press _Sign in with Keycloak_, and sign in as `eva` with the password `gridify`.

## The words first

- **Keycloak** is an identity provider that you run yourself, as a server. It has the sign-in page, the users and their passwords, and it gives the tokens. Applications sign in there with OpenID Connect, as they do at Microsoft Entra ID or Okta.
- **A realm** is a world of its own in Keycloak: its users, its roles, its applications, and its own address, the issuer (`http://localhost:8080/realms/orders`). The realm `master` is only for the administrators of Keycloak.
- **A client** is an application that the realm knows: here `orders-app`, a public client, as in 199.
- **Realm roles** are the roles of the realm, which an administrator gives to users: here `editor` and `viewer`. Keycloak writes them into the tokens, under `realm_access.roles`.
- **A protocol mapper** says what goes into the tokens: which claim, and into which token (the ID token, the access token, the answer of the userinfo endpoint).
- **A realm file** is a realm written as JSON. Keycloak imports it when it starts, so the tutorial needs no clicks in the administration.
- **The keys of the realm** are a pair. With the private key, which never leaves it, Keycloak signs the tokens. The public key is there for everybody (`jwks_uri`): with it anybody can check a signature, and nobody can make one.
- **The audience** of a token (`aud`) is for whom it was made. The ID token is for the application, `orders-app`. The access token is for the server of the orders, `orders-api`, and a server takes no token that was made for somebody else.
- **401 and 403** are the two ways in which a server says no. `401`: it does not know who asks, because there is no access token, or one that is not right. `403`: it knows who asks, and the user may not do it.

## Step by step

It starts from the application of 199: the same `main.ts` and `styles.scss`, the pages Home and Orders, the guard, the sign-in page and the page of the return (`callback.page.ts`). The three files of Pretend ID go; `compose.yaml`, `keycloak/orders-realm.json` and `server/orders-api.mjs` are new, beside `src`, and so is `src/proxy.conf.json`.

### Step 1: Keycloak in a container

`compose.yaml`:

```yaml
# Keycloak for tutorial 200, on http://localhost:8080. `docker compose up` in this folder starts it
# and imports the realm orders of keycloak/orders-realm.json: the application, two roles and two
# users. The administration: http://localhost:8080/admin, admin / admin.
services:
  keycloak:
    image: quay.io/keycloak/keycloak:26.8.2
    # The development mode (http, the data in the container), and the import of the realm files
    # of /opt/keycloak/data/import when it starts: a realm that is there already stays as it is.
    command: [start-dev, --import-realm]
    environment:
      # The first administrator of Keycloak, only for this machine.
      KC_BOOTSTRAP_ADMIN_USERNAME: admin
      KC_BOOTSTRAP_ADMIN_PASSWORD: admin
    ports:
      # Only this machine reaches it.
      - '127.0.0.1:8080:8080'
    volumes:
      - ./keycloak:/opt/keycloak/data/import:ro
```

- **The image** is the one of Keycloak, `quay.io/keycloak/keycloak`, in a version that does not change by itself (26.8.2).
- **`start-dev`** is the development mode: `http`, and the data in a database inside the container, with nothing to set up. A real Keycloak runs with `start` (see [Keycloak for real](#keycloak-for-real)).
- **`--import-realm`** imports the realm files of `/opt/keycloak/data/import` when Keycloak starts, and the folder `keycloak` of the tutorial is put there (`volumes`, read only). A realm that is there already is not imported again.
- **`KC_BOOTSTRAP_ADMIN_USERNAME` and `KC_BOOTSTRAP_ADMIN_PASSWORD`** make the first administrator, for the administration of Keycloak at http://localhost:8080/admin.
- **`127.0.0.1:8080:8080`**: Keycloak listens on the port 8080, and only this machine can reach it.

### Step 2: the realm

`keycloak/orders-realm.json` (Keycloak imports a realm file whose name is the name of the realm and `-realm.json`):

```json
{
  "realm": "orders",
  "displayName": "Orders",
  "enabled": true,
  "roles": {
    "realm": [
      { "name": "editor", "description": "May change the orders." },
      { "name": "viewer", "description": "May see the orders." }
    ]
  },
  "users": [
    {
      "username": "eva",
      "enabled": true,
      "firstName": "Eva",
      "lastName": "Müller",
      "email": "eva@example.com",
      "emailVerified": true,
      "credentials": [{ "type": "password", "value": "gridify", "temporary": false }],
      "realmRoles": ["editor"]
    },
    {
      "username": "jan",
      "enabled": true,
      "firstName": "Jan",
      "lastName": "Novák",
      "email": "jan@example.com",
      "emailVerified": true,
      "credentials": [{ "type": "password", "value": "gridify", "temporary": false }],
      "realmRoles": ["viewer"]
    }
  ],
  "clients": [
    {
      "clientId": "orders-app",
      "name": "Orders",
      "description": "The application of tutorial 200.",
      "protocol": "openid-connect",
      "enabled": true,
      "publicClient": true,
      "standardFlowEnabled": true,
      "implicitFlowEnabled": false,
      "directAccessGrantsEnabled": false,
      "fullScopeAllowed": false,
      "redirectUris": [
        "http://localhost:30200/auth/callback",
        "http://localhost:4200/auth/callback"
      ],
      "webOrigins": ["http://localhost:30200", "http://localhost:4200"],
      "attributes": {
        "pkce.code.challenge.method": "S256",
        "post.logout.redirect.uris": "http://localhost:30200/##http://localhost:4200/"
      },
      "protocolMappers": [
        {
          "name": "realm roles in the ID token",
          "protocol": "openid-connect",
          "protocolMapper": "oidc-usermodel-realm-role-mapper",
          "config": {
            "claim.name": "realm_access.roles",
            "jsonType.label": "String",
            "multivalued": "true",
            "id.token.claim": "true",
            "access.token.claim": "false",
            "userinfo.token.claim": "false",
            "introspection.token.claim": "false"
          }
        },
        {
          "name": "the server of the orders in the access token",
          "protocol": "openid-connect",
          "protocolMapper": "oidc-audience-mapper",
          "config": {
            "included.custom.audience": "orders-api",
            "access.token.claim": "true",
            "id.token.claim": "false",
            "introspection.token.claim": "true"
          }
        }
      ]
    }
  ],
  "scopeMappings": [{ "client": "orders-app", "roles": ["editor", "viewer"] }]
}
```

- **`realm`** is the name of the realm, which is in its address: `http://localhost:8080/realms/orders`. `enabled: true` switches the realm, the users and the client on.
- **`roles`**: the realm roles `editor` and `viewer`.
- **`users`**: Eva Müller and Jan Novák, with their names and e-mails, the password `gridify` (`temporary: false`: no new password at the first sign-in), and a role each. Keycloak keeps only a hash of the password.
- **`clients`**: the application, `orders-app`.
  - `publicClient`: no secret, as in 199. `standardFlowEnabled`: the Authorization Code flow, and nothing else: no implicit flow, and no password that the application itself sends to Keycloak (`directAccessGrantsEnabled: false`).
  - `pkce.code.challenge.method: S256`: Keycloak takes no request without a challenge.
  - `redirectUris`: the addresses where Keycloak may send a code, whole and exact: the tutorial (the port 30200) and a project made by `npm run tutorial:eject` (the port 4200).
  - `post.logout.redirect.uris`: where the sign-out may send the user back, the two addresses separated by `##`.
  - `webOrigins`: the pages that may call Keycloak in the background (CORS), such as its token endpoint and its revocation.
  - `protocolMappers`: by itself, Keycloak writes the realm roles into the access token only, not into the ID token, where the library reads the user. The first mapper writes them into the ID token too, under the same name.
  - The second mapper is for the server: Keycloak does not know by itself for which server an access token is. An audience mapper (`oidc-audience-mapper`) writes the name of ours, `orders-api`, into its `aud`.
- **`scopeMappings`**, with `fullScopeAllowed: false` at the client: the roles that may go into the tokens of this application, `editor` and `viewer`. Without them, Keycloak would put in every role that a user has.

### Step 3: start Keycloak

In the folder of the tutorial:

```
docker compose up
```

- **Keycloak is ready** when its log says that it has started. Before the first start, Docker downloads the image.
- **Its discovery document**, http://localhost:8080/realms/orders/.well-known/openid-configuration, is the one of 199 at a real identity provider: the issuer, the endpoints (where the user signs in, the token endpoint, userinfo, the sign-out, the revocation), and the address of the keys of its signatures (`jwks_uri`).
- **The administration** is at http://localhost:8080/admin, `admin` / `admin`. In the realm `orders` are its users, its roles, the client and the sessions.
- **Ctrl+C** stops Keycloak, and `docker compose up` starts it again with what it had. After a change of the realm file: `docker compose down` (the container goes, with its data) and `docker compose up` (a new one imports the file).

### Step 4: the identity provider

`src/app/identity.ts`:

```ts
import { grdOidcProvider } from '@gridify/studio';

/**
 * The sign-in at Keycloak, an identity provider that runs on this machine (see compose.yaml): the
 * Authorization Code flow with PKCE, as in tutorial 199. The button takes the page to Keycloak,
 * which sends the user back to `redirectUri` with a code; the page there trades the code for the
 * tokens (see callback.page.ts).
 */
export const identity = grdOidcProvider({
  id: 'oidc',
  label: 'Sign in with Keycloak',
  // The issuer: Keycloak and the realm of the tutorial (keycloak/orders-realm.json). The other
  // addresses come from its discovery document, /.well-known/openid-configuration.
  authority: 'http://localhost:8080/realms/orders',
  // The client of the realm, and the address where Keycloak may send it a code.
  clientId: 'orders-app',
  redirectUri: `${location.origin}/auth/callback`,
  // No offline_access: Keycloak gives a refresh token for its session anyway.
  scope: 'openid profile email',
  // Where Keycloak writes the roles of the realm: { "realm_access": { "roles": ["editor"] } }.
  rolesClaim: 'realm_access.roles',
  // Signing out ends the session at Keycloak too, which sends the user back here.
  postLogoutRedirectUri: `${location.origin}/`,
});
```

- **`authority`** is the issuer of the realm: the address of Keycloak and the name of the realm. `http` is allowed because it is on the machine itself (`localhost`).
- **`clientId`** and **`redirectUri`** are the client of the realm file and one of its `redirectUris`. With `location.origin`, the address is right on the port 30200 and on 4200 alike.
- **`scope`** has no `offline_access`: Keycloak gives a refresh token for the session that it keeps. `offline_access` would ask for an offline token, which outlives that session, and Keycloak gives one only to a user with the role `offline_access`.
- **`rolesClaim`**: the roles of the user are a list in the claim `realm_access`, and the library reads the path `realm_access.roles`.
- **`postLogoutRedirectUri`** is one of the `post.logout.redirect.uris` of the client.
- **No `fetch`**: the library asks Keycloak itself.

### Step 5: the server of the orders

`server/orders-api.mjs` is the server of the application: a small one, in Node.js, with one library, [`jose`](https://github.com/panva/jose), for the tokens. It is in the `package.json` of the root, so `npm i` there has installed it. A server in another language does the same with a library of its own: ASP.NET Core with `AddJwtBearer` (`Authority` and `Audience`), Spring Security with its resource server (`issuer-uri` and `audiences`).

First, whose tokens it takes:

```js
import { createServer } from 'node:http';
import { createRemoteJWKSet, jwtVerify } from 'jose';

/** Whose tokens the server takes: the ones of the realm, the `authority` of identity.ts. */
const issuer = 'http://localhost:8080/realms/orders';

/**
 * The public keys of the realm: `jwks_uri` in its discovery document. `jose` loads them for the
 * first token and keeps them, so the server does not ask Keycloak on every request.
 */
const keys = createRemoteJWKSet(new URL(`${issuer}/protocol/openid-connect/certs`));
```

- **`issuer`** is the realm, the same address as `authority` in `identity.ts`. In each token it is the claim `iss`.
- **`createRemoteJWKSet`** loads the public keys of the realm, for the first token that comes, and keeps them. So the server does not ask Keycloak on every request. When a token is signed with a key that it does not know, it loads them again: an identity provider changes its keys now and then.

Then, who asks:

```js
/**
 * The user of a request, from its access token. `jwtVerify` checks the signature with the keys of
 * the realm, the issuer, the audience (the token was made for this server) and the end. When one of
 * them is not right, it throws.
 */
async function userOf(request) {
  const [scheme, token] = (request.headers.authorization ?? '').split(' ');
  if (scheme !== 'Bearer') throw new Error('the request has no access token');
  const { payload } = await jwtVerify(token, keys, { issuer, audience: 'orders-api' });
  return { id: payload.sub, name: payload.name, roles: payload.realm_access?.roles ?? [] };
}
```

- **The access token** comes with every request, in the header `Authorization: Bearer <token>`.
- **`jwtVerify`** checks four things: the **signature** (Keycloak made this token, and nobody has changed it), the **issuer** (our realm), the **audience** (it was made for this server) and the **end** (it has not run out). When one of them is not right, it throws, and the server answers `401`.
- **Only then the server believes the claims.** `sub` is the id of the user, which never changes: a real server keeps the data of a user under it, not under the name or the e-mail. `realm_access.roles` are the roles.
- **There is no session and no password here.** The token has all that the server needs to know.

What the user may do is the business of the server itself (`orders` is a list in the file here; a real server has a database):

```js
/** What the server does for a user that it knows: the status of the answer, and its body. */
function answerTo({ method, url }, user) {
  const may = (...roles) => roles.some((role) => user.roles.includes(role));

  // GET /api/orders: a viewer may see the orders, and so may an editor.
  if (method === 'GET' && url === '/api/orders') {
    if (!may('viewer', 'editor')) return [403, { error: 'you may not see the orders' }];
    return [200, orders];
  }

  // POST /api/orders/1002/ship: only an editor may change an order.
  const [, id] = /^\/api\/orders\/(\d+)\/ship$/.exec(url) ?? [];
  const order = orders.find((order) => order.id === Number(id));
  if (method === 'POST' && order) {
    if (!may('editor')) return [403, { error: 'only an editor may ship an order' }];
    // Who shipped it says the token, never the page.
    order.shippedBy = user.name;
    return [200, order];
  }

  return [404, { error: 'there is nothing at this address' }];
}
```

- **The roles decide**: an editor or a viewer may see the orders, and only an editor may ship one. Otherwise the answer is `403`.
- **Who shipped the order** comes from the token. The page does not send it, and the server would not believe it.

And the two together:

```js
const server = createServer(async (request, response) => {
  let user, status, body;
  try {
    user = await userOf(request);
    [status, body] = answerTo(request, user);
  } catch (error) {
    // No access token, or one that is not right: the server does not know who asks.
    [status, body] = [401, { error: error.message }];
    response.setHeader('www-authenticate', 'Bearer');
  }
  const who = user ? `${user.name} (${user.roles.join(', ')})` : 'nobody';
  console.log(status, request.method, request.url, '-', who, body.error ? `- ${body.error}` : '');
  response.writeHead(status, { 'content-type': 'application/json' });
  response.end(JSON.stringify(body));
});

server.listen(3000, 'localhost', () => console.log('The orders: http://localhost:3000/api/orders'));
```

- **`userOf` first, `answerTo` second**: a request without a good access token never comes to the orders.
- **The log** says for every request what the server answered, and to whom. Keep an eye on it in [Try it](#try-it).
- **`localhost`**: only this machine can reach the server.

Start it in the folder of the tutorial, in a terminal of its own:

```
node server/orders-api.mjs
```

### Step 6: the requests of the application

The application asks for `/api/orders`, at its own address. `src/proxy.conf.json` tells the dev server to send everything under `/api` on to the server of the orders:

```json
{
  "/api": {
    "target": "http://localhost:3000"
  }
}
```

and `ng serve` knows the file from `angular.json` (`"proxyConfig": "src/proxy.conf.json"` in the options of `serve`). So the page and its server have one address, as they do behind the web server of a real application, and the browser asks for no permission (CORS).

`src/app/app.config.ts` puts the access token on the requests:

```ts
// The requests of the application: the interceptor puts the access token on every request of
// this site (Authorization: Bearer ...), and on no request to another one. /api is this site
// too: the dev server sends it on to the server of the orders (see src/proxy.conf.json).
provideHttpClient(withInterceptors([grdAuthInterceptor()])),
```

- **`grdAuthInterceptor()`** is the one of 191 and 193: `Authorization: Bearer <access token>` on the requests to the site of the application, and on no others: whoever has the token can ask the server with it.
- **When the server answers `401`**, the interceptor asks Keycloak for new tokens and sends the request once more. When Keycloak gives none, the session has ended, and the user signs in again (Step 7).

`src/app/orders.page.ts` loads the orders, and ships one:

```ts
/** GET /api/orders. The interceptor puts the access token on the request; the server checks it. */
private async load(): Promise<void> {
  try {
    this.orders.set(await firstValueFrom(this.http.get<Order[]>('/api/orders')));
    this.answer.set('');
  } catch (error) {
    this.answer.set(reasonOf(error));
  }
}

/** POST /api/orders/1002/ship, then the list again. Whether the user may do it says the server. */
protected async ship(id: number): Promise<void> {
  try {
    await firstValueFrom(this.http.post(`/api/orders/${id}/ship`, {}));
    await this.load();
  } catch (error) {
    this.answer.set(reasonOf(error));
  }
}
```

`reasonOf` makes a sentence of the answer: _The server answered 403: only an editor may ship an order._ The button is there for everybody:

<!-- prettier-ignore -->
```html
<td>
  <!-- For everybody, to see what the server says to whom (see the README). -->
  @if (order.shippedBy) {
    {{ order.shippedBy }}
  } @else {
    <grd-button label="Ship" (pressed)="ship(order.id)" />
  }
</td>
```

A real application would show it only to an editor (`*grdCan`, 191). That is a comfort for the user, not a protection: the browser hides, the server decides.

### Step 7: the rest of the application

`src/app/callback.page.ts` is the one of 199. `src/app/app.routes.ts` has no pages of Pretend ID:

```ts
import { Routes } from '@angular/router';
import { grdAuthGuard } from '@gridify/studio';
import { CallbackPage } from './callback.page';
import { HomePage } from './home.page';
import { OrdersPage } from './orders.page';
import { SignInPage } from './sign-in.page';

/** The guard of a page that needs a signed-in user, as in tutorial 190. */
const signedIn = grdAuthGuard({ signIn: '/sign-in' });

export const routes: Routes = [
  { path: '', component: HomePage, title: 'Home' },
  { path: 'sign-in', component: SignInPage, title: 'Sign in' },
  // Where Keycloak sends the user back to, with a code (`redirectUri` in identity.ts).
  { path: 'auth/callback', component: CallbackPage, title: 'Signing in' },
  { path: 'orders', component: OrdersPage, title: 'Orders', canActivate: [signedIn] },
  { path: '**', redirectTo: '' },
];
```

- **`app.ts`** shows the header and the links on every page: `pretendId` is gone. And it takes the user to the sign-in page when the session has ended: an administrator can end it at Keycloak, and then the library gets no new tokens. The user of an ended session is still known (`auth.user()`), so the header and the sign-in page ask `auth.isAuthenticated()` too.

```ts
// The session ended, and Keycloak gave no new tokens for it: an administrator ended the session
// there, for example. The user signs in again, and comes back to this page.
this.auth.on('expired', () => {
  this.auth.rememberReturnUrl(this.router.url);
  void this.router.navigateByUrl('/sign-in');
});
```

- **`sign-in.page.ts`** says _With your account at Keycloak_ under the heading, and after the end of a session why the user is here (`[reason]`): _Your session has expired. Sign in again to continue._
- **`orders.page.ts`** shows the user, its id, the access token, and the claims of both tokens. An access token of Keycloak is a JWT too, and the page reads its claims:

```ts
/**
 * The claims of a JWT, only to show them: the middle one of its three parts, in base64url, is
 * JSON. The signature is not checked here: the server of the application checks it before it
 * believes a claim. A token that is no JWT has no claims to show.
 */
function claimsOf(token: string | null): Record<string, unknown> {
  try {
    const middle = (token ?? '').split('.')[1].replace(/-/g, '+').replace(/_/g, '/');
    const bytes = Uint8Array.from(atob(middle), (char) => char.charCodeAt(0));
    return JSON.parse(new TextDecoder().decode(bytes));
  } catch {
    return {};
  }
}
```

<!-- prettier-ignore -->
```html
<h2>The claims of the access token</h2>
<dl>
  @for (claim of accessClaims(); track claim.name) {
    <dt>{{ claim.name }}</dt>
    <dd>
      <code>{{ claim.value }}</code>
    </dd>
  }
</dl>
```

```ts
/** The claims of the access token: what the server of the application reads from it. */
protected readonly accessClaims = computed(() => listed(claimsOf(this.auth.accessToken())));
```

### Step 8: run it

With Keycloak (Step 3) and the server of the orders (Step 5) running, in the root of the repository:

```
npm run tutorial 200
```

Without Keycloak, the sign-in screen says _The server cannot be reached. Check the connection and try again._ Without the server of the orders, the page says _The server of the orders does not answer._

## Try it

1. **Open _Orders_.** The guard sends you to the sign-in page, which has one button: _Sign in with Keycloak_.
2. **Press it.** The browser leaves for the sign-in page of Keycloak. Its address is the authorization endpoint of the realm, with the request of 199: `response_type=code`, `client_id=orders-app`, `redirect_uri`, `scope`, `state`, `nonce`, `code_challenge` and `code_challenge_method=S256`.
3. **Sign in as `eva` with a wrong password.** Keycloak says so on its own page; the application knows nothing of it.
4. **Now with `gridify`.** Keycloak sends you to `/auth/callback` with a code, and the page of the return takes you on to the orders. The header says _Signed in as Eva Müller_. The page shows `eva`, the role `editor`, and the id that Keycloak gave Eva when it imported her (`sub`). The ID token is about the user: the issuer (`iss`), the client (`aud`), `name`, `email`, `preferred_username` and `realm_access`. The access token is for the server of the orders: its name (`aud`), the same user (`sub`), the client that asked for it (`azp`), what was asked (`scope`), the roles (`realm_access`), and its end (`exp`), five minutes after it was made (`iat`).
5. **Look at the terminal of the server.** It says `200 GET /api/orders - Eva Müller (editor)`: it read the name and the role from the access token. Press _Ship_ at an order: _Shipped by_ says Eva Müller, and the server says `200 POST /api/orders/1001/ship`.
6. **Ask the server without a token**, in one more terminal: `curl -i http://localhost:3000/api/orders` (in the PowerShell of Windows `curl.exe`). The answer is `401 Unauthorized`, and no orders.
7. **Press _Renew the session_.** New tokens: the session ends later, and `iat` and `exp` are new in both tokens. Leave the page open, and a minute before the end the library renews the session by itself.
8. **Press F5.** The tokens were in memory only: nobody is signed in, and the guard sends you to the sign-in page. Press the button: Keycloak remembers you, and sends you back at once, without its page.
9. **Open the administration** in another tab: http://localhost:8080/admin, `admin` / `admin`, the realm `orders`, _Sessions_. Eva has a session there, with the client `orders-app`.
10. **Press _Sign out_.** The provider takes back the refresh token, and the browser goes to the sign-out of Keycloak, which ends its session and sends you straight back to Home: nobody is signed in, and _Sessions_ in the administration is empty when you reload it. The next sign-in asks for the password again.
11. **Sign in as `jan`.** Other claims, and the role `viewer`. Jan sees the orders. Press _Ship_: _The server answered 403: only an editor may ship an order._
12. **A new role.** In the administration, give Jan the realm role `editor` too (_Users_, `jan`, _Role mapping_). Press _Ship_ again: still `403`, the access token of Jan has the old roles. Press _Renew the session_, and then _Ship_: the new token has both roles, and the server ships the order.
13. **End the session of Jan at Keycloak**: in the administration, _Users_, `jan`, _Sessions_, _Logout all sessions_. The page goes on, because the server does not ask Keycloak. Press _Renew the session_ (or wait: the library does it a minute before the end): Keycloak gives no new tokens, and the application is at the sign-in page. _Your session has expired._

## How it fits together

- **Keycloak keeps the users, their passwords and their roles.** The application keeps none of them: an address, a client id, and the tokens of the session in memory.
- **The realm decides where the user may come back to.** A code goes only to a registered `redirectUri`, the sign-out sends back only to a registered address, and only a registered web origin may call the token endpoint from a page. A new address of the application (another port, the real host) is added to the client first.
- **There are two sessions.** The session of the application ends with F5. The session of Keycloak is in a cookie of Keycloak, and makes the next sign-in quick. Signing out ends both.
- **The sign-in is the business of the application and Keycloak; the server only checks what comes of it.** Nobody tells the server that somebody signed in. It sees requests, and each of them brings an access token.
- **Keycloak signs its tokens** with a key of the realm, whose public half is at `jwks_uri`. The library checks the claims of the ID token (the issuer, the audience, the end, the nonce), not its signature: it came straight from the token endpoint. The access token came from the browser, where anybody can send anything. So the server checks its signature with those keys, and its issuer, its audience and its end, before it believes `realm_access`.
- **An access token is good until its end**, also when the user has signed out meanwhile, or an administrator has ended the session. That is why it lives only five minutes. A server that must know at once asks Keycloak about every token (its introspection endpoint), and pays for it with a request each time.
- **The roles come with the tokens.** A role that an administrator gives or takes reaches the application and its server with the next tokens: the next sign-in, or the next renewal.
- **Another identity provider** (Microsoft Entra ID, Okta, Auth0) is another `identity.ts`: its `authority`, the client id it registered, and the claim with the roles. On the server, it is another issuer, the address of its keys, another audience, and the claim with the roles. The rest stays as it is.

## Keycloak for real

- **`start` instead of `start-dev`**: `https` with a certificate, the host name of Keycloak, and a database of its own (PostgreSQL, for example). The server guides of Keycloak describe them.
- **The first administrator** has a password of its own, not `admin`.
- **The client** has the addresses of the application at its real host, with `https`, in `redirectUris`, `post.logout.redirect.uris` and `webOrigins`, and `authority` is `https://<host>/realms/<realm>`.
- **The server** has its issuer, the address of the keys and its audience in its configuration. When it cannot reach Keycloak for the keys, it answers `503`, not `401`: the token may be a good one.
- **The page and its server** have one address, behind one web server (nginx, IIS, a load balancer) that sends `/api` to the server, as the proxy of `ng serve` does here. A server at an address of its own allows the pages of the application (CORS), and the interceptor gets that address: `grdAuthInterceptor({ urls: ['https://api.example.com/'] })`.
- **The realm** lives in the database of Keycloak. A realm file is for a development machine or a test, and `kc.sh export` writes a realm into one.

## Build it yourself

`npm run tutorial:eject 200 path/to/new-folder` writes this tutorial as an Angular project of its own, with `compose.yaml`, `keycloak/` and `server/`; the realm knows the address of such a project, http://localhost:4200. There: `docker compose up`, then `npm i`, `node server/orders-api.mjs` in a terminal of its own, and `npm start`. By hand: start from your application of 199, take out `pretend-id.ts`, `pretend-id.page.ts` and `pretend-id-logout.page.ts`, their routes and `pretendId` in `app.ts`, add `compose.yaml`, `keycloak/orders-realm.json` and `server/orders-api.mjs` beside `src`, and `proxy.conf.json` to `src`, and replace `app.config.ts`, `identity.ts`, `app.routes.ts`, `app.ts`, `home.page.ts`, `sign-in.page.ts` and `orders.page.ts` with the ones of this tutorial. Then `npm i jose`, and in `angular.json`, in the target `serve`, `"options": { "proxyConfig": "src/proxy.conf.json" }`.
