import { DatePipe } from '@angular/common';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Component, computed, inject, signal } from '@angular/core';
import { GrdAuth, GrdButton, grdUserName } from '@gridify/studio';
import { firstValueFrom } from 'rxjs';

/** One order, as the server sends it. */
interface Order {
  id: number;
  customer: string;
  total: number;
  /** Who shipped it: the server writes the name here, from the token of the request. */
  shippedBy: string | null;
}

/** A claim of a token, to show: its name, and its value as JSON. */
interface Claim {
  name: string;
  value: string;
}

/** The claims as a list to show. */
function listed(claims: Record<string, unknown>): Claim[] {
  return Object.entries(claims).map(([name, value]) => ({ name, value: JSON.stringify(value) }));
}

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

/** Why the server did not do it, in its own words, or that nobody answered. */
function reasonOf(error: unknown): string {
  const { status, error: body } = error as HttpErrorResponse;
  return body?.error
    ? `The server answered ${status}: ${body.error}.`
    : 'The server of the orders does not answer. Does it run? node server/orders-api.mjs';
}

/**
 * The orders, from their server, and what the application got from Keycloak. Only for a signed-in
 * user.
 */
@Component({
  selector: 'app-orders',
  imports: [DatePipe, GrdButton],
  template: `
    <section>
      <h1>Orders</h1>
      <p>
        Hello, {{ name() }}! Keycloak told the application who you are. The server of the orders
        reads it from your access token.
      </p>
      <table>
        <thead>
          <tr>
            <th>Order</th>
            <th>Customer</th>
            <th class="number">Total</th>
            <th>Shipped by</th>
          </tr>
        </thead>
        <tbody>
          @for (order of orders(); track order.id) {
            <tr>
              <td>{{ order.id }}</td>
              <td>{{ order.customer }}</td>
              <td class="number">{{ order.total }}</td>
              <td>
                <!-- For everybody, to see what the server says to whom (see the README). -->
                @if (order.shippedBy) {
                  {{ order.shippedBy }}
                } @else {
                  <grd-button label="Ship" (pressed)="ship(order.id)" />
                }
              </td>
            </tr>
          }
        </tbody>
      </table>
      <p role="status">{{ answer() }}</p>

      @if (auth.user(); as user) {
        <h2>What the application knows</h2>
        <dl>
          <dt>The user</dt>
          <dd>{{ user.name }}: {{ user.email }}, roles {{ user.roles.join(', ') }}</dd>
          <dt>Its id</dt>
          <dd>
            <code>{{ user.id }}</code>
          </dd>
          <dt>The access token</dt>
          <dd>
            <code>{{ token() }}</code>
          </dd>
          <dt>The session ends</dt>
          <dd>{{ auth.session().expiresAt | date: 'mediumTime' }}</dd>
        </dl>
        <grd-button label="Renew the session" (pressed)="renew()" />
      }
    </section>

    <section>
      <h2>The claims of the ID token</h2>
      <dl>
        @for (claim of idClaims(); track claim.name) {
          <dt>{{ claim.name }}</dt>
          <dd>
            <code>{{ claim.value }}</code>
          </dd>
        }
      </dl>

      <h2>The claims of the access token</h2>
      <dl>
        @for (claim of accessClaims(); track claim.name) {
          <dt>{{ claim.name }}</dt>
          <dd>
            <code>{{ claim.value }}</code>
          </dd>
        }
      </dl>
    </section>
  `,
  styles: `
    :host {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(26em, 1fr));
      gap: 0 32px;
      padding: 16px 24px;
    }
    h1 {
      margin: 0 0 12px;
    }
    h2 {
      margin: 24px 0 8px;
      font-size: 1.1em;
    }
    section > h2:first-child {
      margin-top: 0;
    }
    table {
      border-collapse: collapse;
    }
    th,
    td {
      padding: 4px 12px;
      border-bottom: 1px solid var(--grd-border-color);
      text-align: left;
    }
    td {
      /* A row stays as high as with the button when the name takes its place. */
      height: var(--grd-control-height);
    }
    .number {
      text-align: right;
    }
    dl {
      display: grid;
      grid-template-columns: max-content 1fr;
      gap: 4px 16px;
      margin: 0 0 12px;
    }
    dt {
      font-weight: bold;
    }
    dd {
      margin: 0;
      overflow-wrap: anywhere;
    }
  `,
})
export class OrdersPage {
  protected readonly auth = inject(GrdAuth);
  private readonly http = inject(HttpClient);

  /** The name of the user: the claim `name` of the ID token. */
  protected readonly name = computed(() => grdUserName(this.auth.user()));

  /** The access token, short: its start, its end and its length. */
  protected readonly token = computed(() => {
    const token = this.auth.accessToken() ?? '';
    return `${token.slice(0, 24)}…${token.slice(-8)} (${token.length} characters)`;
  });

  /** All the claims of the ID token, which the user keeps (`user.claims`). */
  protected readonly idClaims = computed(() => listed(this.auth.user()?.claims ?? {}));

  /** The claims of the access token: what the server of the application reads from it. */
  protected readonly accessClaims = computed(() => listed(claimsOf(this.auth.accessToken())));

  /** The orders, as the server has them. */
  protected readonly orders = signal<Order[]>([]);
  /** What the server said when it did not do what the page asked for. */
  protected readonly answer = signal('');

  constructor() {
    void this.load();
  }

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

  /**
   * New tokens for the refresh token, as the library does by itself a minute before the session
   * ends: the tokens of Keycloak last five minutes, so every four minutes.
   */
  protected async renew(): Promise<void> {
    await this.auth.refresh();
  }
}
