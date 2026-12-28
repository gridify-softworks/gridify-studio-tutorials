import { Component } from '@angular/core';
import {
  CLIENT_ID,
  grantCode,
  PEOPLE,
  type Person,
  PRETEND_ID,
  REDIRECT_URI,
  rememberedPerson,
} from './pretend-id';

/**
 * The sign-in page of Pretend ID, at its authorization endpoint. The application sends the user
 * here with its request in the address: who it is, where to come back to, the state, the nonce and
 * the challenge of PKCE. A real identity provider asks for a password, a second factor, a consent;
 * this one only asks who you are.
 */
@Component({
  selector: 'app-pretend-id',
  template: `
    <div class="card">
      <h1>Pretend ID</h1>
      @if (known) {
        <p>
          The application <b>{{ request.get('client_id') }}</b> asks who you are.
        </p>
        @for (person of people; track person.sub) {
          <button type="button" (click)="signIn(person)">
            {{ person === remembered ? 'Continue as' : 'Sign in as' }} {{ person.name }}
          </button>
        }
        <button type="button" class="cancel" (click)="cancel()">Cancel</button>
      } @else {
        <p>
          Pretend ID does not know this application, its address, or the request has no challenge.
        </p>
      }
      <p class="address">{{ issuer }}/authorize</p>
    </div>
  `,
  styles: `
    /* Pretend ID is a site of its own: its page fills the window. */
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
      max-width: 24em;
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
    button {
      padding: 8px 12px;
      border: 0;
      border-radius: 6px;
      background: #6d28d9;
      color: #fff;
      font: inherit;
      cursor: pointer;
    }
    button:focus-visible {
      outline: 3px solid #a78bfa;
      outline-offset: 2px;
    }
    button.cancel {
      background: #e5e7eb;
      color: #1f2937;
    }
    .address {
      font-size: 0.8em;
      color: #6b7280;
    }
  `,
})
export class PretendIdPage {
  protected readonly request = new URLSearchParams(location.search);
  protected readonly people = PEOPLE;
  protected readonly remembered = rememberedPerson();
  protected readonly issuer = PRETEND_ID;
  /**
   * A code goes only to an application that Pretend ID knows, to its registered address, and with
   * the challenge of PKCE: an application in a browser has no secret to prove who it is.
   */
  protected readonly known =
    this.request.get('client_id') === CLIENT_ID &&
    this.request.get('redirect_uri') === REDIRECT_URI &&
    this.request.get('code_challenge_method') === 'S256' &&
    !!this.request.get('code_challenge');

  /** A code for the application, and back to it with the code and the state it sent. */
  protected signIn(person: Person): void {
    const code = grantCode({
      clientId: CLIENT_ID,
      redirectUri: REDIRECT_URI,
      challenge: this.request.get('code_challenge') ?? '',
      nonce: this.request.get('nonce') ?? '',
      sub: person.sub,
    });
    this.back({ code });
  }

  /** The user gave up: back with an error instead of a code. */
  protected cancel(): void {
    this.back({ error: 'access_denied' });
  }

  /** Back to the application, at its registered address, with the answer and the state it sent. */
  private back(answer: Record<string, string>): void {
    const params = new URLSearchParams({ ...answer, state: this.request.get('state') ?? '' });
    location.assign(`${REDIRECT_URI}?${params}`);
  }
}
