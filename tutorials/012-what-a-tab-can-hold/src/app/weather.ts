import { Injectable } from '@angular/core';

/** A text as HTML that shows it as it is (`<` stays `<`). */
const escapeHtml = (text: string): string =>
  text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

/**
 * A pretend weather service. It answers after a second and a half, always with the same weather:
 * only the time of the answer changes, so you can see when the answer was made. A real
 * application would call its server here (`HttpClient`, `fetch`) and pass it the same
 * `AbortSignal`.
 */
@Injectable({ providedIn: 'root' })
export class Weather {
  /**
   * The HTML of the weather in a city (for the callback of an HTML tab). When `signal` is aborted
   * first (the engine does that when the tab is closed while it waits), the answer is not waited
   * for any more.
   */
  async forecast(city: string, signal: AbortSignal): Promise<string> {
    const time = await this.answer(signal);
    return (
      `<h2>${escapeHtml(city)}</h2><p>Cloudy, 6 °C.</p>` +
      `<p><i>The weather service answered at ${time}.</i></p>`
    );
  }

  /** The weather in a city as a line of text (for the factory of a component), the same way. */
  async summary(city: string, signal: AbortSignal): Promise<string> {
    const time = await this.answer(signal);
    return `${city}: cloudy, 6 °C. The weather service answered at ${time}.`;
  }

  /** Waits a second and a half for the answer, and gives its time; an aborted `signal` stops it. */
  private answer(signal: AbortSignal): Promise<string> {
    return new Promise((resolve, reject) => {
      const cancel = () => {
        clearTimeout(timer);
        reject(signal.reason);
      };
      const timer = setTimeout(() => {
        signal.removeEventListener('abort', cancel);
        resolve(new Date().toLocaleTimeString('en-GB'));
      }, 1500);
      signal.addEventListener('abort', cancel, { once: true });
    });
  }
}
