import { Component, computed, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import {
  type AbstractControl,
  NonNullableFormBuilder,
  ReactiveFormsModule,
  type ValidationErrors,
  Validators,
} from '@angular/forms';
import {
  GrdAppHeader,
  GrdButton,
  GrdControlDefaults,
  GrdGroupBox,
  GrdInput,
  GrdSwitch,
  GrdTextarea,
} from '@gridify/studio';
import { formatDuration } from './duration';
import { DurationField } from './duration-field';

/** A task of the list: its durations are numbers of minutes. */
interface Task {
  title: string;
  estimate: number;
  spent: number | null;
}

/** A validator of the page: at most so many minutes. Its text is what the field shows. */
function atMost(minutes: number) {
  return (control: AbstractControl): ValidationErrors | null =>
    typeof control.value === 'number' && control.value > minutes
      ? { atMost: `At most ${formatDuration(minutes)}` }
      : null;
}

@Component({
  selector: 'app-root',
  imports: [
    ReactiveFormsModule,
    GrdAppHeader,
    GrdButton,
    GrdGroupBox,
    GrdInput,
    GrdSwitch,
    GrdTextarea,
    DurationField,
  ],
  template: `
    <grd-app-header
      productName="Tasks"
      subtitle="a field of your own"
      icon="grd:logo"
      preferences="theme density"
    />
    <main>
      <div class="page">
        <p>
          The estimate and the time spent are fields of our own: they read a duration the way people
          write it, offer the common ones in a panel, and give the form a number of minutes.
        </p>

        <!-- Two defaults of the controls: our field follows them, as the library's fields do. -->
        <div class="switches">
          <grd-switch
            label="Report while typing"
            [checked]="defaults.validateOn() === 'input'"
            (checkedChange)="defaults.validateOn.set($event ? 'input' : 'touched')"
          />
          <grd-switch
            label="Text fields: messages as badges"
            [checked]="defaults.controls.input.message() === 'top right badge'"
            (checkedChange)="
              defaults.controls.input.message.set($event ? 'top right badge' : undefined)
            "
          />
        </div>

        <div class="boxes">
          <grd-group-box heading="New task" icon="grd:document">
            <form class="form" [formGroup]="form" (ngSubmit)="add()">
              <grd-input label="Title" formControlName="title" required />
              <app-duration-field
                label="Estimate"
                formControlName="estimate"
                required
                hint="Type 90, 1:30 or 1 h 30 min"
              />
              <app-duration-field
                label="Time spent"
                formControlName="spent"
                [choices]="[15, 30, 45, 60, 90, 120]"
              />
              <grd-textarea label="Note" formControlName="note" [rows]="2" hint="For the team" />
              <div class="actions">
                <grd-button type="submit" label="Add the task" icon="grd:plus" variant="primary" />
                <span aria-live="polite">{{ verdict() }}</span>
              </div>
            </form>
          </grd-group-box>

          <div class="side">
            <grd-group-box heading="What the form holds" icon="grd:tool">
              <pre class="values">{{ holds() }}</pre>
            </grd-group-box>

            <grd-group-box heading="Tasks" icon="grd:clock">
              <ul class="tasks">
                @for (task of tasks(); track $index) {
                  <li>
                    <span>{{ task.title }}</span>
                    <span>{{ format(task.estimate) }}</span>
                  </li>
                }
              </ul>
              <p class="total">
                In all: {{ format(estimated()) }} estimated, {{ format(spent()) }} spent
              </p>
            </grd-group-box>
          </div>
        </div>
      </div>
    </main>
  `,
  styles: `
    .switches {
      display: flex;
      flex-wrap: wrap;
      gap: 8px 24px;
    }
    .form {
      display: grid;
      gap: 4px;
    }
    .side {
      display: grid;
      gap: 16px;
      align-content: start;
    }
    .tasks {
      display: grid;
      gap: 6px;
      margin: 0;
      padding: 0;
      list-style: none;
    }
    .tasks li {
      display: flex;
      justify-content: space-between;
      gap: 12px;
    }
    .total {
      margin: 12px 0 0;
      font-weight: 600;
    }
  `,
})
export class App {
  protected readonly defaults = inject(GrdControlDefaults);
  private readonly fb = inject(NonNullableFormBuilder);
  protected readonly format = formatDuration;

  /** The form: the durations start empty (`null`), and the estimate has a rule of the page. */
  protected readonly form = this.fb.group({
    title: '',
    estimate: this.fb.control<number | null>(null, atMost(8 * 60)),
    spent: this.fb.control<number | null>(null),
    note: ['', Validators.maxLength(200)],
  });

  /** The value of the form as the code sees it, after every change. */
  private readonly value = toSignal(this.form.valueChanges, { initialValue: this.form.value });
  protected readonly holds = computed(() => {
    const { title, estimate, spent, note } = this.value();
    return [
      `title: ${JSON.stringify(title)}`,
      `estimate: ${estimate}`,
      `spent: ${spent}`,
      `note: ${JSON.stringify(note)}`,
    ].join('\n');
  });

  protected readonly tasks = signal<Task[]>([
    { title: 'Write the release notes', estimate: 90, spent: 45 },
    { title: 'Test the shop', estimate: 180, spent: null },
  ]);
  /** The numbers add up: the durations are minutes. */
  protected readonly estimated = computed(() =>
    this.tasks().reduce((sum, task) => sum + task.estimate, 0),
  );
  protected readonly spent = computed(() =>
    this.tasks().reduce((sum, task) => sum + (task.spent ?? 0), 0),
  );
  protected readonly verdict = signal('');

  /** Add the task: every field reports (markAllAsTouched), and only a form in order is added. */
  protected add(): void {
    this.form.markAllAsTouched();
    if (this.form.invalid) {
      this.verdict.set('Correct the marked fields.');
      return;
    }
    const { title, estimate, spent } = this.form.getRawValue();
    this.tasks.update((tasks) => [...tasks, { title, estimate: estimate ?? 0, spent }]);
    this.form.reset();
    this.verdict.set(`Added: ${title}.`);
  }
}
