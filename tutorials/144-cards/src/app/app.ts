import { Component, inject, signal } from '@angular/core';
import {
  GRD_CARD_APPEARANCES,
  GrdAppHeader,
  GrdBadge,
  GrdButton,
  GrdCard,
  type GrdCardAppearance,
  GrdControlDefaults,
  type GrdOption,
  GrdProgressBar,
  GrdSelect,
  GrdStack,
  GrdSwitch,
} from '@gridify/studio';

@Component({
  selector: 'app-root',
  imports: [
    GrdAppHeader,
    GrdBadge,
    GrdButton,
    GrdCard,
    GrdProgressBar,
    GrdSelect,
    GrdStack,
    GrdSwitch,
  ],
  template: `
    <grd-app-header
      productName="Cards"
      subtitle="a frame with a header and a body"
      icon="grd:logo"
      preferences="theme density"
    />
    <main>
      <grd-stack class="page" gap="24px">
        <p>
          A card is a frame around a header and a body, with a rule between them and a footer when
          it needs one. The cards of this page are the overview of an account.
        </p>

        <grd-stack direction="row" align="last-baseline" wrap>
          <grd-select
            label="The look of every card that sets none"
            [options]="appearances"
            [value]="defaults.cardAppearance()"
            (valueChange)="setAppearance($event)"
            style="width: 16em"
          />
          <grd-switch
            label="A rule under the header"
            [checked]="defaults.cardRule()"
            (checkedChange)="defaults.cardRule.set($event)"
          />
        </grd-stack>

        <grd-stack direction="row" gap="16px" wrap>
          <grd-card heading="Profile" description="How the others see you" style="flex: 1 1 18em">
            <grd-badge grd-card-header variant="success" dot>Verified</grd-badge>
            <grd-button
              grd-card-actions
              label="Edit"
              appearance="flat"
              (pressed)="said.set('Edit the profile')"
            />
            <grd-stack>
              <span><b>Name:</b> Jan Novak</span>
              <span><b>E-mail:</b> jan&#64;example.com</span>
              <span><b>Member since:</b> 2021</span>
            </grd-stack>
          </grd-card>

          <grd-card heading="Storage" description="4.2 GB of 10 GB" style="flex: 1 1 18em">
            <grd-progress-bar label="Used" [value]="42" showValue />
            <grd-button
              grd-card-footer
              label="Get more room"
              variant="primary"
              (pressed)="said.set('More room')"
            />
          </grd-card>
        </grd-stack>

        <grd-card
          heading="Notifications"
          description="What we tell you, and how"
          orientation="vertical"
          headerSize="12em"
          bodyPadding="rows"
        >
          @for (channel of channels; track channel) {
            <grd-switch [label]="channel" [reserveMessageSpace]="false" style="padding: 6px 12px" />
          }
        </grd-card>

        <grd-card heading="Help" appearance="flat" [rule]="false">
          <p>
            Every card of this page follows the select at the top, except this one: it sets its look
            itself.
          </p>
        </grd-card>

        <p aria-live="polite">{{ said() }}</p>
      </grd-stack>
    </main>
  `,
})
export class App {
  /** The defaults of all the controls: a card takes from here what it does not set itself. */
  protected readonly defaults = inject(GrdControlDefaults);

  protected readonly channels = ['E-mail', 'A message to the phone', 'The newsletter once a month'];
  protected readonly appearances: GrdOption<GrdCardAppearance>[] = GRD_CARD_APPEARANCES.map(
    (value) => ({ value, label: value }),
  );
  /** What the page was told last. */
  protected readonly said = signal('');

  protected setAppearance(appearance: GrdCardAppearance | null): void {
    if (appearance) this.defaults.cardAppearance.set(appearance);
  }
}
