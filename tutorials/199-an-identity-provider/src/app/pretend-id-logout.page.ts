import { Component } from '@angular/core';
import { forgetPerson, SIGNED_OUT_URI } from './pretend-id';

/**
 * The sign-out page of Pretend ID, at its end-session endpoint. It ends the session there too, and
 * offers the way back to the address that the application registered for it.
 */
@Component({
  selector: 'app-pretend-id-logout',
  template: `
    <div class="card">
      <h1>Pretend ID</h1>
      <p>You are signed out of Pretend ID.</p>
      @if (back) {
        <a [href]="back">Back to the application</a>
      }
    </div>
  `,
  styles: `
    :host {
      position: fixed;
      inset: 0;
      display: grid;
      place-items: center;
      background: #2d3a4b;
      font-family: system-ui, sans-serif;
    }
    .card {
      display: grid;
      gap: 10px;
      min-width: 18em;
      padding: 24px;
      border-radius: 8px;
      background: #fff;
      color: #1f2937;
    }
    h1 {
      margin: 0;
      font-size: 1.4em;
      color: #6d28d9;
    }
    p {
      margin: 0;
    }
    a {
      color: #6d28d9;
    }
  `,
})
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
