import { DatePipe } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import { GrdAuth, GrdButton, grdUserName } from '@gridify/studio';
import { pretendLog } from './pretend-id';

/** One order of the list. */
interface Order {
  id: number;
  customer: string;
  total: number;
}

/**
 * The orders, and what the application got from the identity provider. Only for a signed-in user.
 */
@Component({
  selector: 'app-orders',
  imports: [DatePipe, GrdButton],
  template: `
    <section>
      <h1>Orders</h1>
      <p>Hello, {{ name() }}! Pretend ID told the application who you are.</p>
      <table>
        <thead>
          <tr>
            <th>Order</th>
            <th>Customer</th>
            <th class="number">Total</th>
          </tr>
        </thead>
        <tbody>
          @for (order of orders; track order.id) {
            <tr>
              <td>{{ order.id }}</td>
              <td>{{ order.customer }}</td>
              <td class="number">{{ order.total }}</td>
            </tr>
          }
        </tbody>
      </table>

      @if (auth.user(); as user) {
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
      }
    </section>

    <section>
      <h2>The claims of the ID token</h2>
      <dl>
        @for (claim of claims(); track claim.name) {
          <dt>{{ claim.name }}</dt>
          <dd>
            <code>{{ claim.value }}</code>
          </dd>
        }
      </dl>

      <h2>What Pretend ID was asked</h2>
      <ol>
        @for (line of log(); track $index) {
          <li>
            <code>{{ line }}</code>
          </li>
        }
      </ol>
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
    ol {
      margin: 0;
      padding-left: 1.5em;
    }
  `,
})
export class OrdersPage {
  protected readonly auth = inject(GrdAuth);

  /** The name of the user: the claim `name` of the ID token. */
  protected readonly name = computed(() => grdUserName(this.auth.user()));

  /** All the claims of the ID token, which the user keeps (`user.claims`). */
  protected readonly claims = computed(() =>
    Object.entries(this.auth.user()?.claims ?? {}).map(([name, value]) => ({
      name,
      value: JSON.stringify(value),
    })),
  );

  /** What Pretend ID was asked in the background: its last eight requests, the oldest first. */
  protected readonly log = signal(pretendLog());

  protected readonly orders: Order[] = [
    { id: 1001, customer: 'Northwind', total: 1240 },
    { id: 1002, customer: 'Contoso', total: 310 },
    { id: 1003, customer: 'Fabrikam', total: 5890 },
  ];

  /**
   * A new access token for the refresh token, as the library does by itself a minute before the
   * session ends. Pretend ID turns the refresh token: the old one is gone, a new one comes.
   */
  protected async renew(): Promise<void> {
    await this.auth.refresh();
    this.log.set(pretendLog());
  }
}
