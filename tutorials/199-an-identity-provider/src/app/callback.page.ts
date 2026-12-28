import { Component, inject, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { GrdAuth, grdLoginError, tkx } from '@gridify/studio';

/**
 * The page that the identity provider sends the user back to (`redirectUri`), with a code in the
 * address. `complete` checks it and trades it for the tokens; then the user goes on to the page
 * that they wanted to see.
 */
@Component({
  selector: 'app-callback',
  imports: [RouterLink],
  template: `
    @if (problem(); as text) {
      <h1>The sign-in did not work</h1>
      <p>{{ text }}</p>
      <p><a routerLink="/sign-in">Back to the sign-in</a></p>
    } @else {
      <p>Signing in…</p>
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
export class CallbackPage {
  private readonly auth = inject(GrdAuth);
  private readonly router = inject(Router);
  protected readonly problem = signal<string | null>(null);

  constructor() {
    void this.finish();
  }

  private async finish(): Promise<void> {
    const result = await this.auth.complete('oidc', location.href);
    if (result.status === 'ok') {
      // The page that the sign-in began for: the provider kept it while the user was away (/orders
      // when the guard sent the user to the sign-in, else /). replaceUrl: the address with the code
      // does not stay in the history of the browser.
      void this.router.navigateByUrl(this.auth.takeReturnUrl(), { replaceUrl: true });
    } else {
      // What went wrong, in the words of the sign-in screen: the user cancelled at the identity
      // provider, the return came too late or twice, the token was not right, the network failed…
      const error = grdLoginError(result.status === 'error' ? result : { code: 'unavailable' });
      this.problem.set('key' in error ? tkx(error.key) : error.text);
    }
  }
}
