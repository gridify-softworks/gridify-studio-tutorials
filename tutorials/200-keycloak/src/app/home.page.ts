import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { GrdAuth } from '@gridify/studio';

/** The first page. Anybody may see it. */
@Component({
  selector: 'app-home',
  imports: [RouterLink],
  template: `
    <h1>Welcome</h1>
    @if (auth.isAuthenticated()) {
      <p>You are signed in. Open the <a routerLink="/orders">orders</a>.</p>
    } @else {
      <p>
        Nobody is signed in. Open the <a routerLink="/orders">orders</a>: the application sends you
        to the sign-in page, the button there to Keycloak, and Keycloak back to the orders.
      </p>
      <p>
        Keycloak knows <code>eva</code> and <code>jan</code>, both with the password
        <code>gridify</code>. It runs beside the application, and so does the server of the orders:
        <code>docker compose up</code> and <code>node server/orders-api.mjs</code> in the folder of
        the tutorial start them (see the README).
      </p>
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
export class HomePage {
  protected readonly auth = inject(GrdAuth);
}
