import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { GrdAuth, GrdLogin, grdUserName } from '@gridify/studio';

/** The sign-in page. The guard sends somebody here who opened a page that needs a user. */
@Component({
  selector: 'app-sign-in',
  imports: [GrdLogin, RouterLink],
  template: `
    @if (auth.isAuthenticated() && auth.user(); as user) {
      <p class="done">You are signed in as {{ nameOf(user) }}.</p>
      <p class="done">Go to the <a routerLink="/orders">orders</a>.</p>
    } @else {
      <!--
        The sign-in screen of tutorial 190. Its provider is an identity provider: no fields, one
        button, which leaves for Keycloak. Keycloak asks for the name and the password on its own
        page, and the user comes back to /auth/callback (see callback.page.ts), so (signedIn) of
        this screen is never needed. After the end of a session (see app.ts), a line says why it is
        here.
      -->
      <grd-login
        heading="Sign in to the orders"
        subtitle="With your account at Keycloak"
        [reason]="auth.status() === 'expired' ? 'expired' : null"
        [preferences]="false"
      />
    }
  `,
  styles: `
    :host {
      display: block;
      height: 100%;
    }
    grd-login {
      --grd-login-min-height: 100%;
      height: 100%;
    }
    .done {
      margin: 0;
      padding: 16px 24px 0;
    }
    a {
      color: var(--grd-link-color, var(--grd-accent));
    }
  `,
})
export class SignInPage {
  protected readonly auth = inject(GrdAuth);
  protected readonly nameOf = grdUserName;
}
