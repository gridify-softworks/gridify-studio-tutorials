import { Component, computed, inject, signal } from '@angular/core';
import {
  GrdAccordion,
  GrdAppHeader,
  GrdButton,
  GrdCard,
  GrdCheckbox,
  GrdControlDefaults,
  GrdExpander,
  GrdGroupBox,
  GrdInput,
  type GrdOption,
  GrdPropertyPage,
  GrdPropertySheet,
  GrdSelect,
  GrdSeparator,
  GrdSplitPane,
  GrdSplitter,
  type GrdSplitTrack,
  GrdStack,
  GrdSwitch,
} from '@gridify/studio';
import { LOOKS } from './looks';

const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

@Component({
  selector: 'app-root',
  imports: [
    GrdAccordion,
    GrdAppHeader,
    GrdButton,
    GrdCard,
    GrdCheckbox,
    GrdExpander,
    GrdGroupBox,
    GrdInput,
    GrdPropertyPage,
    GrdPropertySheet,
    GrdSelect,
    GrdSeparator,
    GrdSplitPane,
    GrdSplitter,
    GrdStack,
    GrdSwitch,
  ],
  template: `
    <grd-app-header
      productName="A whole page"
      subtitle="the settings of a shop"
      icon="grd:logo"
      preferences="theme density"
    />
    <main>
      <grd-stack class="page" gap="24px">
        <grd-stack direction="row" align="last-baseline" justify="between" wrap>
          <p>
            The settings of a shop, made of the layout elements of 141–148: stacks, cards, a
            separator, a splitter, a property sheet, group boxes and an accordion.
          </p>
          <grd-select
            label="The look of the page"
            [options]="looks"
            [value]="look()"
            (valueChange)="setLook($event)"
            style="width: 12em"
          />
        </grd-stack>

        <grd-stack direction="row" gap="16px" wrap>
          <grd-card heading="Orders today" description="Since midnight" style="flex: 1 1 14em">
            <span style="font-size: 2em; font-weight: 600">12</span>
          </grd-card>
          <grd-card heading="Questions" description="From the customers" style="flex: 1 1 14em">
            <grd-button
              grd-card-actions
              label="Answer"
              appearance="flat"
              (pressed)="said.set('Answering the questions.')"
            />
            <span style="font-size: 2em; font-weight: 600">3</span>
          </grd-card>
          <grd-card heading="Low stock" description="Under five pieces" style="flex: 1 1 14em">
            <span style="font-size: 2em; font-weight: 600">2</span>
            <grd-button
              grd-card-footer
              label="Order more"
              (pressed)="said.set('Ordering the products.')"
            />
          </grd-card>
        </grd-stack>

        <grd-separator label="Settings" align="start" />

        <div style="height: 30em">
          <grd-splitter [(columns)]="columns">
            <grd-split-pane>
              <grd-property-sheet ariaLabel="Settings" [(selected)]="page" style="height: 100%">
                <grd-property-page name="shop" label="The shop" icon="grd:tool">
                  <grd-stack gap="16px">
                    <grd-group-box heading="Contact" icon="grd:user">
                      <grd-input label="Name" [(value)]="name" required />
                      <grd-input label="E-mail" type="email" [(value)]="email" />
                      <grd-stack direction="row" wrap>
                        <grd-input label="Post code" [(value)]="postCode" style="flex: 1 1 6em" />
                        <grd-input label="City" [(value)]="city" style="flex: 2 1 10em" />
                      </grd-stack>
                    </grd-group-box>
                    <grd-group-box
                      heading="Open on"
                      icon="grd:calendar"
                      gap="8px"
                      style="--grd-group-box-columns: repeat(2, minmax(0, 1fr))"
                    >
                      @for (day of days; track day) {
                        <grd-checkbox
                          [label]="day"
                          [checked]="openDays().includes(day)"
                          (checkedChange)="setOpen(day, $event)"
                          [reserveMessageSpace]="false"
                        />
                      }
                    </grd-group-box>
                  </grd-stack>
                </grd-property-page>

                <grd-property-page name="payments" label="Payments" icon="grd:key">
                  <grd-stack gap="16px">
                    <grd-group-box heading="Ways to pay" gap="8px">
                      <grd-checkbox label="Card" [checked]="true" [reserveMessageSpace]="false" />
                      <grd-checkbox label="Bank transfer" [reserveMessageSpace]="false" />
                      <grd-checkbox label="Cash on delivery" [reserveMessageSpace]="false" />
                    </grd-group-box>
                    <grd-accordion ariaLabel="More about payments">
                      <grd-expander heading="Fees" description="What a customer pays for a way">
                        <p>A card and a transfer cost nothing; cash on delivery costs 2 euros.</p>
                      </grd-expander>
                      <grd-expander heading="Refunds" description="When the money goes back">
                        <p>Within 14 days, the same way it came.</p>
                      </grd-expander>
                    </grd-accordion>
                  </grd-stack>
                </grd-property-page>

                <grd-property-page name="notifications" label="Notifications" icon="grd:alert">
                  <grd-group-box heading="Tell me about" gap="8px">
                    <grd-switch
                      label="A new order"
                      [checked]="true"
                      [reserveMessageSpace]="false"
                    />
                    <grd-switch label="A question" [checked]="true" [reserveMessageSpace]="false" />
                    <grd-switch label="Low stock" [reserveMessageSpace]="false" />
                  </grd-group-box>
                </grd-property-page>
              </grd-property-sheet>
            </grd-split-pane>

            <grd-split-pane style="padding-left: 8px">
              <grd-card heading="Preview" description="What the customers see">
                <grd-stack>
                  <b>{{ name() || 'The name of the shop' }}</b>
                  <span>{{ postCode() }} {{ city() }}</span>
                  <span>Open on {{ openText() }}</span>
                </grd-stack>
              </grd-card>
            </grd-split-pane>
          </grd-splitter>
        </div>

        <grd-stack direction="row" justify="between" wrap>
          <grd-button label="Reset" appearance="flat" (pressed)="reset()" />
          <grd-stack direction="row" gap="8px">
            <grd-button label="Cancel" (pressed)="said.set('Nothing was changed.')" />
            <grd-button
              label="Save"
              variant="primary"
              (pressed)="said.set('The settings would be saved now.')"
            />
          </grd-stack>
        </grd-stack>

        <p aria-live="polite">{{ said() }}</p>
      </grd-stack>
    </main>
  `,
})
export class App {
  /** The defaults of all the controls: the look of the page sets several of them at once. */
  private readonly defaults = inject(GrdControlDefaults);

  protected readonly days = DAYS;
  protected readonly name = signal('Corner shop');
  protected readonly email = signal('');
  protected readonly postCode = signal('110 00');
  protected readonly city = signal('Prague');
  protected readonly openDays = signal(DAYS.slice(0, 6));
  /** The page of the sheet that is shown. */
  protected readonly page = signal<string | null>('shop');
  /** The sheet takes the room that is left, the preview starts at 280 px. */
  protected readonly columns = signal<readonly GrdSplitTrack[]>([
    '1fr',
    { size: '280px', min: 200, max: 420 },
  ]);
  /** What the page was told last. */
  protected readonly said = signal('');

  protected readonly look = signal<keyof typeof LOOKS>('classic');
  protected readonly looks: GrdOption<keyof typeof LOOKS>[] = [
    { value: 'classic', label: 'Classic' },
    { value: 'soft', label: 'Soft' },
  ];

  protected readonly openText = computed(() =>
    this.openDays().length === 7 ? 'every day' : this.openDays().join(', ') || 'no day',
  );

  protected setOpen(day: string, open: boolean): void {
    this.openDays.update((days) =>
      open ? DAYS.filter((d) => d === day || days.includes(d)) : days.filter((d) => d !== day),
    );
  }

  /** A look sets the defaults of five layout elements; every element that sets none follows. */
  protected setLook(look: keyof typeof LOOKS | null): void {
    if (!look) return;
    this.look.set(look);
    const values = LOOKS[look];
    this.defaults.groupBoxLegendStyle.set(values.groupBoxLegendStyle);
    this.defaults.cardAppearance.set(values.cardAppearance);
    this.defaults.sheetAppearance.set(values.sheetAppearance);
    this.defaults.separatorLine.set(values.separatorLine);
    this.defaults.accordionLayout.set(values.accordionLayout);
  }

  protected reset(): void {
    this.name.set('Corner shop');
    this.email.set('');
    this.postCode.set('110 00');
    this.city.set('Prague');
    this.openDays.set(DAYS.slice(0, 6));
    this.setLook('classic');
    this.said.set('');
  }
}
