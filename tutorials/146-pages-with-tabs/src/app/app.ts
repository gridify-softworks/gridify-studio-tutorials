import { Component, computed, inject, signal } from '@angular/core';
import {
  GrdAppHeader,
  GrdButton,
  type GrdChangingEvent,
  GrdCheckbox,
  GrdInput,
  GrdMessageBox,
  type GrdOption,
  GrdPropertyPage,
  GrdPropertyPageContentTemplate,
  GrdPropertySheet,
  GrdSelect,
  type GrdSheetAppearance,
  type GrdSheetTabAlign,
  type GrdSheetTabPosition,
  GrdStack,
  GrdSwitch,
} from '@gridify/studio';

/** Options of a select whose labels are the values themselves. */
const choices = <T extends string>(values: readonly T[]): GrdOption<T>[] =>
  values.map((value) => ({ value, label: value }));

/** A page that is made when it is first shown: it shows when it was made, and keeps what is typed. */
@Component({
  selector: 'app-advanced',
  imports: [GrdInput],
  template: `
    <p>This page was made at {{ madeAt }}.</p>
    <grd-input label="A note that stays" [(value)]="note" />
  `,
})
export class Advanced {
  protected readonly madeAt = new Date().toLocaleTimeString();
  protected readonly note = signal('');
}

@Component({
  selector: 'app-root',
  imports: [
    Advanced,
    GrdAppHeader,
    GrdButton,
    GrdCheckbox,
    GrdInput,
    GrdPropertyPage,
    GrdPropertyPageContentTemplate,
    GrdPropertySheet,
    GrdSelect,
    GrdStack,
    GrdSwitch,
  ],
  template: `
    <grd-app-header
      productName="Pages with tabs"
      subtitle="the property sheet"
      icon="grd:logo"
      preferences="theme density"
    />
    <main>
      <grd-stack class="page" gap="24px">
        <p>
          A property sheet shows one page at a time, with a tab for every page: the settings of an
          application, a form in parts, the properties of a thing.
        </p>

        <grd-stack direction="row" align="last-baseline" wrap>
          <grd-select
            label="tabPosition"
            [options]="positions"
            [(value)]="position"
            style="width: 9em"
          />
          <grd-select label="tabAlign" [options]="aligns" [(value)]="align" style="width: 9em" />
          <grd-select label="appearance" [options]="looks" [(value)]="look" style="width: 9em" />
          <grd-switch label="equalHeight" [(checked)]="equal" />
        </grd-stack>

        <grd-stack direction="row" gap="8px" align="center" wrap>
          <grd-button label="Previous page" (pressed)="sheet.selectPrevious()" />
          <grd-button label="Next page" (pressed)="sheet.selectNext()" />
          <span>The page that is shown: {{ page() }}</span>
        </grd-stack>

        <grd-property-sheet
          #sheet
          ariaLabel="Settings"
          [(selected)]="page"
          [tabPosition]="position()"
          [tabAlign]="align()"
          [appearance]="look()"
          [equalHeight]="equal()"
          [style.height]="sideTabs() ? '26em' : null"
          (selectionChanging)="leaving($event)"
        >
          <grd-property-page name="general" label="General" icon="grd:tool">
            <grd-input label="The name of the shop" [(value)]="shopName" />
            <grd-checkbox label="The shop is open" [(checked)]="open" />
            <grd-stack direction="row" gap="8px" align="center">
              <grd-button
                label="Save"
                variant="primary"
                [disabled]="!generalChanged()"
                (pressed)="saveGeneral()"
              />
              <span>{{ generalChanged() ? 'Changes that are not saved' : 'Saved' }}</span>
            </grd-stack>
          </grd-property-page>

          <grd-property-page
            name="mail"
            label="Mail"
            icon="grd:document"
            [badge]="unread() || null"
          >
            <grd-stack align="start">
              <p>{{ unread() }} messages that you have not read yet.</p>
              <grd-button label="Read them" (pressed)="unread.set(0)" />
            </grd-stack>
          </grd-property-page>

          <grd-property-page
            name="security"
            label="Security"
            icon="grd:lock"
            tooltip="Passwords and sessions"
          >
            <grd-checkbox label="Ask for a code from the phone" />
            <grd-checkbox label="Sign out after an hour of nothing" />
            <grd-checkbox label="Tell me about a new sign-in" />
          </grd-property-page>

          <grd-property-page name="advanced" label="Advanced" icon="grd:key">
            <ng-template grdPropertyPageContent><app-advanced /></ng-template>
          </grd-property-page>

          <grd-property-page name="billing" label="Billing" disabled>
            <p>The invoices.</p>
          </grd-property-page>

          <!-- A tool stands upright: at a side, Help shows only its icon, so the column stays narrow. -->
          <grd-button
            grdSheetTools
            label="Help"
            icon="grd:help"
            [iconOnly]="sideTabs()"
            appearance="flat"
            (pressed)="said.set('Help for the page ' + page())"
          />
        </grd-property-sheet>

        <p aria-live="polite">{{ said() }}</p>
      </grd-stack>
    </main>
  `,
})
export class App {
  private readonly box = inject(GrdMessageBox);

  /** The name of the page that is shown: the tabs write it, and the page can write it too. */
  protected readonly page = signal<string | null>('general');

  protected readonly shopName = signal('Corner shop');
  protected readonly open = signal(true);
  /** What the page General saved last; the two fields hold what is typed. */
  private readonly savedGeneral = signal({ name: 'Corner shop', open: true });
  /** The page General has changes that are not saved. */
  protected readonly generalChanged = computed(
    () => this.shopName() !== this.savedGeneral().name || this.open() !== this.savedGeneral().open,
  );
  protected readonly unread = signal(3);
  /** What the page was told last. */
  protected readonly said = signal('');

  // The look of the sheet, chosen in the selects.
  protected readonly position = signal<GrdSheetTabPosition | null>('top');
  protected readonly align = signal<GrdSheetTabAlign | null>('start');
  protected readonly look = signal<GrdSheetAppearance | null>('outlined');
  protected readonly equal = signal(false);
  /**
   * A column of tabs at the side takes the height that the sheet has: the sheet gets one. Help
   * shows only its icon there.
   */
  protected readonly sideTabs = computed(
    () => this.position() === 'start' || this.position() === 'end',
  );

  protected readonly positions = choices<GrdSheetTabPosition>(['top', 'bottom', 'start', 'end']);
  protected readonly aligns = choices<GrdSheetTabAlign>(['start', 'center', 'end', 'stretch']);
  protected readonly looks = choices<GrdSheetAppearance>(['outlined', 'flat']);

  protected saveGeneral(): void {
    this.savedGeneral.set({ name: this.shopName(), open: this.open() });
  }

  /**
   * Before the sheet shows another page. Leaving General with changes that are not saved: the
   * move is stopped, and the user says what becomes of the changes.
   */
  protected leaving(event: GrdChangingEvent<string | null>): void {
    if (event.from !== 'general' || !this.generalChanged()) return;
    // The handler cannot wait for the answer: the move is stopped now, and made after it.
    event.cancel();
    void this.box
      .question('Save the changes of the page General?', { buttons: 'yesNoCancel' })
      .closed.then((answer) => {
        // Cancel, Escape and the cross: the user stays on the page, with the changes.
        if (answer !== 'yes' && answer !== 'no') return;
        if (answer === 'yes') {
          this.saveGeneral();
        } else {
          this.shopName.set(this.savedGeneral().name);
          this.open.set(this.savedGeneral().open);
        }
        // The page that writes selected is never asked.
        this.page.set(event.to);
      });
  }
}
