import { Component, signal } from '@angular/core';
import {
  GrdAccordion,
  GrdAppHeader,
  GrdButton,
  GrdCheckbox,
  GrdExpander,
  GrdExpanderContentTemplate,
  GrdStack,
  GrdSwitch,
} from '@gridify/studio';

/** Something that takes a moment to make: it shows when it was made. */
@Component({
  selector: 'app-log',
  template: `<p>The log was made at {{ madeAt }}. Close the expander and open it again.</p>`,
})
export class Log {
  protected readonly madeAt = new Date().toLocaleTimeString();
}

@Component({
  selector: 'app-root',
  imports: [
    GrdAccordion,
    GrdAppHeader,
    GrdButton,
    GrdCheckbox,
    GrdExpander,
    GrdExpanderContentTemplate,
    GrdStack,
    GrdSwitch,
    Log,
  ],
  template: `
    <grd-app-header
      productName="Expanders and accordions"
      subtitle="parts that open and close"
      icon="grd:logo"
      preferences="theme density"
    />
    <main>
      <grd-stack class="page" gap="24px">
        <p>
          An expander is a header that opens and closes the part under it. An accordion is a group
          of expanders that belong together.
        </p>

        <grd-stack style="max-width: 44em">
          <h2>Questions</h2>
          <grd-accordion ariaLabel="Questions">
            @for (faq of faqs; track faq.question) {
              <grd-expander [heading]="faq.question">{{ faq.answer }}</grd-expander>
            }
          </grd-accordion>
        </grd-stack>

        <grd-stack style="max-width: 44em">
          <h2>Settings</h2>
          <grd-stack direction="row" gap="8px">
            <grd-button label="Open all" (pressed)="settings.expandAll()" />
            <grd-button label="Close all" (pressed)="settings.collapseAll()" />
          </grd-stack>
          <grd-accordion #settings ariaLabel="Settings" layout="separated" multiple>
            <grd-expander heading="Display" description="Sizes and colours" icon="grd:eye">
              <grd-checkbox label="Large text" />
              <grd-checkbox label="Show the pictures" [checked]="true" />
            </grd-expander>
            <grd-expander heading="Notifications" description="What we tell you" icon="grd:alert">
              <grd-switch label="E-mail" />
              <grd-switch label="A message to the phone" />
            </grd-expander>
            <grd-expander heading="Privacy" description="Who sees what" icon="grd:lock">
              <grd-checkbox label="Others may find me by my e-mail" />
            </grd-expander>
            <grd-expander
              heading="Billing"
              description="Only for the administrators"
              icon="grd:document"
              disabled
            >
              <p>The invoices of the account.</p>
            </grd-expander>
          </grd-accordion>
        </grd-stack>

        <grd-stack style="max-width: 44em">
          <h2>One expander</h2>
          <grd-stack direction="row" gap="8px" align="last-baseline" wrap>
            <grd-button label="Open the log" (pressed)="logOpen.set(true)" />
            <grd-switch label="Keep the log when it closes" [(checked)]="keepLog" />
          </grd-stack>
          <p>The log is {{ logOpen() ? 'open' : 'closed' }}.</p>
          <grd-expander
            heading="The log"
            description="Made when it is first opened"
            appearance="plain"
            chevronAt="start"
            [keepContent]="keepLog()"
            [(expanded)]="logOpen"
          >
            <ng-template grdExpanderContent><app-log /></ng-template>
          </grd-expander>
        </grd-stack>
      </grd-stack>
    </main>
  `,
})
export class App {
  protected readonly faqs = [
    {
      question: 'How do I change my password?',
      answer: 'On the page of your profile: the old password, then the new one twice.',
    },
    {
      question: 'Can I have two accounts?',
      answer: 'Yes, each with an e-mail address of its own.',
    },
    {
      question: 'Where are my invoices?',
      answer: 'In Settings, under Billing, for the administrators.',
    },
    {
      question: 'How do I close the account?',
      answer: 'Write to us, and we close it within a day.',
    },
  ];

  /** Whether the log is open: the expander writes it, and the page can write it too. */
  protected readonly logOpen = signal(false);
  protected readonly keepLog = signal(true);
}
