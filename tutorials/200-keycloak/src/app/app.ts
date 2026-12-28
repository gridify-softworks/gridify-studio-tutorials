import { Component, inject } from '@angular/core';
import { Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { GrdAppHeader, GrdAuth, GrdButton, grdUserName } from '@gridify/studio';

@Component({
  selector: 'app-root',
  imports: [GrdAppHeader, GrdButton, RouterLink, RouterLinkActive, RouterOutlet],
  template: `
    <grd-app-header productName="Orders" subtitle="Tutorial 200" preferences="theme density">
      <div grdAppHeaderEnd class="who">
        @if (auth.isAuthenticated() && auth.user(); as user) {
          <span>Signed in as {{ nameOf(user) }}</span>
          <grd-button label="Sign out" (pressed)="signOut()" />
        } @else {
          <a routerLink="/sign-in">Sign in</a>
        }
      </div>
    </grd-app-header>

    <nav>
      <a routerLink="/" routerLinkActive="active" [routerLinkActiveOptions]="exact">Home</a>
      <a routerLink="/orders" routerLinkActive="active">Orders</a>
    </nav>

    <main>
      <router-outlet />
    </main>
  `,
  styles: `
    :host {
      display: flex;
      flex-direction: column;
      height: 100%;
      color: var(--grd-text-main);
      background: var(--grd-bg-main);
    }
    .who {
      display: flex;
      align-items: center;
      gap: 12px;
    }
    nav {
      display: flex;
      gap: 16px;
      padding: 6px 16px;
      border-bottom: 1px solid var(--grd-border-color);
      background: var(--grd-bg-panel);
    }
    a {
      color: var(--grd-link-color, var(--grd-accent));
    }
    nav a.active {
      font-weight: bold;
      text-decoration: none;
    }
    main {
      flex: 1;
      min-height: 0;
      overflow: auto;
    }
  `,
})
export class App {
  protected readonly auth = inject(GrdAuth);
  private readonly router = inject(Router);
  protected readonly nameOf = grdUserName;
  protected readonly exact = { exact: true };

  constructor() {
    // Somebody signed out: no page that needs a user may stay on the screen.
    this.auth.on('signedOut', () => void this.router.navigateByUrl('/'));
    // The session ended, and Keycloak gave no new tokens for it: an administrator ended the session
    // there, for example. The user signs in again, and comes back to this page.
    this.auth.on('expired', () => {
      this.auth.rememberReturnUrl(this.router.url);
      void this.router.navigateByUrl('/sign-in');
    });
  }

  /**
   * Ends the session here at once. Then the provider takes back the refresh token at Keycloak, and
   * sends the browser to the sign-out of Keycloak, which ends the session there too and sends the
   * user straight back to `postLogoutRedirectUri`.
   */
  protected signOut(): void {
    void this.auth.signOut();
  }
}
