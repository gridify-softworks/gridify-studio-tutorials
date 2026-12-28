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
