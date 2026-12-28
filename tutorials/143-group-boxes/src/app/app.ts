import { Component, inject, signal } from '@angular/core';
import {
  GrdAppHeader,
  GrdButton,
  GrdCheckbox,
  GrdControlDefaults,
  GrdGroupBox,
  type GrdGroupBoxLegendStyle,
  GrdInput,
  type GrdOption,
  GrdSelect,
  GrdStack,
  GrdSwitch,
  GrdTextarea,
} from '@gridify/studio';

@Component({
  selector: 'app-root',
  imports: [
    GrdAppHeader,
    GrdButton,
    GrdCheckbox,
    GrdGroupBox,
    GrdInput,
    GrdSelect,
    GrdStack,
    GrdSwitch,
    GrdTextarea,
  ],
  template: `
    <grd-app-header
      productName="Group boxes"
      subtitle="frames around the fields that belong together"
      icon="grd:logo"
      preferences="theme density"
    />
    <main>
      <grd-stack class="page" gap="24px">
        <p>
          A group box is a frame with a title around the fields that belong together. The title sits
          on the line of the frame, and a screen reader reads it as the name of the group.
        </p>

        <grd-stack direction="row" align="last-baseline" wrap>
          <grd-select
            label="The title of every box that sets none"
            [options]="legendStyles"
            [value]="defaults.groupBoxLegendStyle()"
            (valueChange)="setLegendStyle($event)"
            style="width: 16em"
          />
          <grd-switch label="Frames of the same height" [(checked)]="sameHeight" />
        </grd-stack>

        <grd-stack direction="row" gap="16px" wrap>
          <grd-group-box
            heading="Customer"
            icon="grd:user"
            [fill]="sameHeight()"
            style="flex: 1 1 22em"
          >
            <grd-input label="Name" [(value)]="name" required />
            <grd-input label="E-mail" type="email" [(value)]="email" />
            <grd-checkbox label="Deliver to another address" [(checked)]="otherAddress" />
          </grd-group-box>

          <grd-group-box
            heading="Delivery address"
            legendStyle="plain"
            [disabled]="!otherAddress()"
            [fill]="sameHeight()"
            style="flex: 1 1 22em"
          >
            <grd-input label="Street" [(value)]="street" />
            <grd-stack direction="row" wrap>
              <grd-input label="Post code" [(value)]="postCode" style="flex: 1 1 6em" />
              <grd-input label="City" [(value)]="city" style="flex: 2 1 10em" />
            </grd-stack>
          </grd-group-box>
        </grd-stack>

        <grd-stack direction="row" gap="16px" wrap>
          <grd-group-box
            heading="Options"
            icon="grd:tool"
            gap="8px"
            [fill]="sameHeight()"
            style="flex: 1 1 22em; --grd-group-box-columns: repeat(2, minmax(0, 1fr))"
          >
            @for (option of options; track option) {
              <grd-checkbox [label]="option" [reserveMessageSpace]="false" />
            }
          </grd-group-box>

          <grd-group-box
            heading="A note"
            [hover]="false"
            [fill]="sameHeight()"
            style="flex: 1 1 22em"
          >
            <grd-textarea label="For the courier" [rows]="3" [(value)]="note" />
          </grd-group-box>
        </grd-stack>

        <grd-stack direction="row" gap="8px" align="center">
          <grd-button label="Order" variant="primary" (pressed)="order()" />
          <span aria-live="polite">{{ said() }}</span>
        </grd-stack>
      </grd-stack>
    </main>
  `,
})
export class App {
  /** The defaults of all the controls: a box takes from here what it does not set itself. */
  protected readonly defaults = inject(GrdControlDefaults);

  protected readonly name = signal('');
  protected readonly email = signal('');
  protected readonly otherAddress = signal(false);
  protected readonly street = signal('');
  protected readonly postCode = signal('');
  protected readonly city = signal('');
  protected readonly note = signal('');
  protected readonly sameHeight = signal(false);
  /** What the page was told last. */
  protected readonly said = signal('');

  protected readonly options = ['Gift wrap', 'Insurance', 'Invoice by e-mail', 'Leave at the door'];
  protected readonly legendStyles: GrdOption<GrdGroupBoxLegendStyle>[] = [
    { value: 'pill', label: 'pill, a capsule' },
    { value: 'plain', label: 'plain, the text' },
  ];

  protected setLegendStyle(style: GrdGroupBoxLegendStyle | null): void {
    if (style) this.defaults.groupBoxLegendStyle.set(style);
  }

  protected order(): void {
    const to = this.otherAddress()
      ? `${this.street()}, ${this.city()}`
      : 'the address of the customer';
    this.said.set(`The order would go to ${to}.`);
  }
}
