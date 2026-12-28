import { Component, inject } from '@angular/core';
import { Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { GrdAppHeader, GrdAuth, GrdButton, grdUserName } from '@gridify/studio';

@Component({
  selector: 'app-root',
  imports: [GrdAppHeader, GrdButton, RouterLink, RouterLinkActive, RouterOutlet],
  template: `
    <!-- Pretend ID plays another site: around its pages, nothing of the application. -->
    @if (!pretendId) {
      <grd-app-header productName="Orders" subtitle="Tutorial 199" preferences="theme density">
        <div grdAppHeaderEnd class="who">
          @if (auth.user(); as user) {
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
    }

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

  /**
   * Is it a page of Pretend ID? The browser only ever comes to one by loading its address (never by
   * a link of the router), so the address at the start says it.
   */
  protected readonly pretendId = location.pathname.startsWith('/pretend-id/');

  constructor() {
    // Somebody signed out: no page that needs a user may stay on the screen.
    this.auth.on('signedOut', () => void this.router.navigateByUrl('/'));
  }

  /**
   * Ends the session here at once. Then the provider takes back the refresh token at the identity
   * provider, and leaves for its sign-out page, which ends the session there too and sends the user
   * back to `postLogoutRedirectUri`.
   */
  protected signOut(): void {
    void this.auth.signOut();
  }
}
