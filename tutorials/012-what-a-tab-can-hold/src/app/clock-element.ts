/** A line of the clock: a `div` with a class and a text (as text, never as HTML). */
const line = (className: string, text: string): HTMLDivElement => {
  const div = document.createElement('div');
  div.className = className;
  div.textContent = text;
  return div;
};

/**
 * A clock as a custom element: a class of the DOM (`HTMLElement`) with no Angular in it. The
 * engine makes it from its tag (`document.createElement('tutorial-clock')`) and sets the
 * properties of `componentProps` on it, here `zone`. An element made with another framework (Lit,
 * Stencil, Angular Elements, Vue) is shown the same way.
 */
export class ClockElement extends HTMLElement {
  /** The time zone, a name of the IANA database (`Europe/Prague`). The engine sets it. */
  zone = 'UTC';

  private timer: ReturnType<typeof setInterval> | undefined;

  /** The element is in the page: the clock goes. It comes here again after its tab is moved. */
  connectedCallback(): void {
    this.stop();
    this.render();
    this.timer = setInterval(() => this.render(), 1000);
  }

  /** The element left the page (its tab was closed or is on its way): the clock stops. */
  disconnectedCallback(): void {
    this.stop();
  }

  private stop(): void {
    clearInterval(this.timer);
    this.timer = undefined;
  }

  private render(): void {
    const time = new Date().toLocaleTimeString('en-GB', { timeZone: this.zone });
    this.replaceChildren(line('time', time), line('zone', this.zone));
  }
}
