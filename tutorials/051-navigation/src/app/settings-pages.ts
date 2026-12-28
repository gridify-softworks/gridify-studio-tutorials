import { Component, signal } from '@angular/core';
import { GrdCheckbox, GrdGroupBox, GrdInput, type GrdOption, GrdSelect } from '@gridify/studio';

/** The styles of the two pages of the settings. */
const STYLES = `
  :host {
    display: grid;
    gap: 12px;
    max-width: 28rem;
  }
  h1 {
    margin: 0;
    font-size: 1.15rem;
  }
`;

/** Settings › Profile: the name of the shop and where its mail goes. */
@Component({
  selector: 'app-profile-page',
  imports: [GrdGroupBox, GrdInput],
  template: `
    <h1>Profile</h1>
    <grd-group-box heading="The shop">
      <grd-input label="Name" [(value)]="name" />
      <grd-input label="E-mail" type="email" [(value)]="email" />
    </grd-group-box>
  `,
  styles: STYLES,
})
export class ProfilePage {
  protected readonly name = signal('Tea House');
  protected readonly email = signal('orders@tea-house.example');
}

/** Settings › Delivery: who takes the parcels, and on which days. */
@Component({
  selector: 'app-delivery-page',
  imports: [GrdCheckbox, GrdGroupBox, GrdSelect],
  template: `
    <h1>Delivery</h1>
    <grd-group-box heading="Parcels">
      <grd-select label="Carrier" [options]="carriers" [(value)]="carrier" />
      <grd-checkbox label="Deliver on Saturdays" [(checked)]="saturday" />
    </grd-group-box>
  `,
  styles: STYLES,
})
export class DeliveryPage {
  protected readonly carriers: GrdOption<string>[] = [
    { value: 'post', label: 'The post' },
    { value: 'courier', label: 'A courier' },
    { value: 'pickup', label: 'Pick-up at the shop' },
  ];
  protected readonly carrier = signal<string | null>('post');
  protected readonly saturday = signal(false);
}
