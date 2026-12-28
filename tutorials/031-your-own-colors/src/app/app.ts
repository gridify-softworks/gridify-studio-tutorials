import { Component, DOCUMENT, computed, effect, inject, signal } from '@angular/core';
import {
  GrdAppHeader,
  GrdBadge,
  GrdButton,
  GrdCheckbox,
  GrdGroupBox,
  GrdInput,
  type GrdOption,
  GrdProgressBar,
  GrdRadioGroup,
  type GrdRadioOption,
  GrdSelect,
  GrdSlider,
  GrdSwitch,
  GrdTheme,
  GrdToggleGroup,
  type GrdToggleOption,
} from '@gridify/studio';

/** The rooms of the hotel, as the select offers them. */
const ROOMS: GrdOption<string>[] = [
  { value: 'single', label: 'Single room' },
  { value: 'double', label: 'Double room' },
  { value: 'suite', label: 'Suite with a sea view' },
];

/** The rooms of the hotel, all booked or not. */
const ALL_ROOMS = 40;

@Component({
  selector: 'app-root',
  imports: [
    GrdAppHeader,
    GrdBadge,
    GrdButton,
    GrdCheckbox,
    GrdGroupBox,
    GrdInput,
    GrdProgressBar,
    GrdRadioGroup,
    GrdSelect,
    GrdSlider,
    GrdSwitch,
    GrdToggleGroup,
  ],
  template: `
    <grd-app-header
      productName="Your own colors"
      subtitle="the accent of a brand in every theme"
      icon="grd:logo"
      preferences="theme density"
    />
    <main>
      <div class="page">
        <p>
          The booking page of Teal Bay, a made-up hotel, in the color of the hotel: a teal accent
          instead of the accent of the theme, in every theme. The color is a few CSS variables in
          styles.scss; the code only turns them off and on. Pick a theme in the header, and turn Our
          colors off and on.
        </p>

        <div class="boxes">
          <div class="column">
            <grd-group-box heading="Our colors">
              <grd-switch label="Our colors" [(checked)]="ourColors" />
              <p class="note" aria-live="polite">{{ themeText() }}</p>
              <!-- each swatch is drawn with a variable of the theme, as it is now -->
              <ul class="swatches">
                <li><span class="swatch accent"></span><code>--grd-accent</code></li>
                <li><span class="swatch contrast">Aa</span><code>--grd-accent-contrast</code></li>
                <li><span class="swatch glow"></span><code>--grd-accent-glow</code></li>
                <li><span class="swatch link">Aa</span><code>--grd-link-color</code></li>
              </ul>
            </grd-group-box>

            <grd-group-box heading="Tonight">
              <grd-progress-bar
                label="Rooms booked"
                [value]="booked()"
                [max]="allRooms"
                showValue
              />
              <div class="badges">
                <grd-badge variant="accent">New</grd-badge>
                <grd-badge variant="success" dot>Sea view free</grd-badge>
                <grd-badge variant="warning">{{ allRooms - booked() }} rooms left</grd-badge>
              </div>
            </grd-group-box>

            <!-- one part of the page in a density of its own, whatever the header says -->
            <grd-group-box heading="Filters" data-grd-density="compact">
              <grd-input label="Search" placeholder="A room or a word" [(value)]="search" />
              <grd-select label="Sort by" [options]="sorts" [(value)]="sort" />
              <grd-checkbox label="Only rooms with a sea view" [(checked)]="seaView" />
            </grd-group-box>
          </div>

          <div class="column">
            <grd-group-box heading="A room">
              <grd-input label="Name" placeholder="Your name" [(value)]="name" />
              <grd-select label="Room" [options]="rooms" [(value)]="room" />
              <grd-toggle-group label="Nights" [options]="nightOptions" [(value)]="nights" />
              <grd-slider
                label="Budget a night"
                [min]="60"
                [max]="300"
                [step]="10"
                showValue
                [valueText]="euros"
                [(value)]="budget"
              />
              <grd-radio-group label="Beds" [options]="beds" [(value)]="bed" />
              <grd-checkbox label="Breakfast" [(checked)]="breakfast" />
              <grd-switch label="Late check-out" [(checked)]="lateCheckOut" />
              <div class="actions">
                <grd-button label="Book" icon="grd:check" variant="primary" (pressed)="book()" />
                <grd-button label="Clear" appearance="flat" variant="primary" (pressed)="clear()" />
              </div>
              <p class="note" aria-live="polite">{{ verdict() }}</p>
            </grd-group-box>

            <!-- an element of the application, drawn with the variables of the theme -->
            <section class="tile">
              <h2>Teal Bay</h2>
              <p>
                This card is not a component of the library. Its background, its frame, its text and
                the line at its start are variables of the theme, so it changes with the theme and
                takes our colors like the rest of the page.
              </p>
            </section>
          </div>
        </div>
      </div>
    </main>
  `,
})
export class App {
  protected readonly theme = inject(GrdTheme);
  private readonly root = inject(DOCUMENT).documentElement;

  protected readonly rooms = ROOMS;
  protected readonly allRooms = ALL_ROOMS;
  protected readonly nightOptions: GrdToggleOption<number>[] = [
    { value: 1, label: '1' },
    { value: 2, label: '2' },
    { value: 3, label: '3' },
    { value: 7, label: 'A week' },
  ];
  protected readonly beds: GrdRadioOption[] = [
    { value: 'one', label: 'One wide bed' },
    { value: 'two', label: 'Two beds' },
  ];
  protected readonly sorts: GrdOption<string>[] = [
    { value: 'price', label: 'Price' },
    { value: 'size', label: 'Size' },
    { value: 'floor', label: 'Floor' },
  ];
  protected readonly euros = (value: number): string => `${value} EUR`;

  /** Our colors: styles.scss gives them to the page while <html> has the class our-colors. */
  protected readonly ourColors = signal(true);

  protected readonly name = signal('');
  protected readonly room = signal<string | null>('double');
  protected readonly nights = signal<number | null>(2);
  protected readonly budget = signal(120);
  protected readonly bed = signal<string | null>('one');
  protected readonly breakfast = signal(true);
  protected readonly lateCheckOut = signal(false);
  protected readonly booked = signal(31);
  protected readonly verdict = signal('');

  protected readonly search = signal('');
  protected readonly sort = signal<string | null>('price');
  protected readonly seaView = signal(false);

  /** The theme by its name, and which of the two colors of light-dark() it takes. */
  protected readonly themeText = computed(() => {
    const id = this.theme.theme();
    const name = this.theme.themes.find((theme) => theme.id === id)?.label ?? id;
    if (!this.ourColors()) return `${name}, in the accent of the theme.`;
    return this.theme.isDark()
      ? `${name} is a dark theme: the lighter teal.`
      : `${name} is a light theme: the darker teal.`;
  });

  constructor() {
    // The class that turns our colors on. An application that always has its colors
    // writes the rules of styles.scss without the class and needs none of this.
    effect(() => this.root.classList.toggle('our-colors', this.ourColors()));
  }

  protected book(): void {
    if (this.booked() >= ALL_ROOMS) {
      this.verdict.set('The hotel is full tonight.');
      return;
    }
    this.booked.update((count) => count + 1);
    const room = ROOMS.find((option) => option.value === this.room())?.label ?? 'A room';
    const nights = this.nights() ?? 1;
    const guest = this.name().trim() || 'a guest';
    const stay = nights === 1 ? '1 night' : `${nights} nights`;
    this.verdict.set(`${room}, ${stay}, booked for ${guest}.`);
  }

  protected clear(): void {
    this.name.set('');
    this.room.set('double');
    this.nights.set(2);
    this.budget.set(120);
    this.bed.set('one');
    this.breakfast.set(true);
    this.lateCheckOut.set(false);
    this.verdict.set('');
  }
}
