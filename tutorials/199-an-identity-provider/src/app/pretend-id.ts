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
