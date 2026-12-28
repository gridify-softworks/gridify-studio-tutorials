import {
  Component,
  computed,
  effect,
  inject,
  input,
  signal,
  type TemplateRef,
  untracked,
  viewChild,
} from '@angular/core';
import {
  GrdAppHeader,
  GrdButton,
  type GrdOption,
  GrdPropertyPage,
  type GrdPropertyPageContext,
  type GrdPropertyPageDef,
  GrdPropertySheet,
  GrdSelect,
  GrdStack,
  GrdSwitch,
} from '@gridify/studio';

/** A project of the application: every project is a page of the sheet. */
interface Project {
  id: string;
  name: string;
  tasks: number;
  archived: boolean;
}

/** The page of a project: a component that the sheet makes, with the inputs that its page gives it. */
@Component({
  selector: 'app-project-page',
  imports: [GrdButton, GrdStack],
  template: `
    <grd-stack align="start">
      <p>
        <b>{{ project().name }}</b> has {{ project().tasks }} open tasks. This page was made at
        {{ madeAt }}. Times it was shown: {{ shown() }}.
      </p>
      <grd-stack direction="row" gap="8px">
        <grd-button
          label="One task done"
          [disabled]="project().tasks === 0"
          (pressed)="done()(project().id)"
        />
        <grd-button label="Archive the project" (pressed)="archive()(project().id)" />
      </grd-stack>
    </grd-stack>
  `,
})
export class ProjectPage {
  readonly project = input.required<Project>();
  readonly done = input.required<(id: string) => void>();
  readonly archive = input.required<(id: string) => void>();

  /** The page this component stands in: active() says whether it is the one that is shown. */
  private readonly page = inject(GrdPropertyPage);
  protected readonly madeAt = new Date().toLocaleTimeString();
  protected readonly shown = signal(0);

  constructor() {
    effect(() => {
      if (this.page.active()) untracked(() => this.shown.update((count) => count + 1));
    });
  }
}

@Component({
  selector: 'app-root',
  imports: [GrdAppHeader, GrdButton, GrdPropertySheet, GrdSelect, GrdStack, GrdSwitch],
  template: `
    <grd-app-header
      productName="Pages from data"
      subtitle="a property sheet made from a list"
      icon="grd:logo"
      preferences="theme density"
    />
    <main>
      <grd-stack class="page" gap="24px">
        <p>
          The pages of this sheet are data: one page for every project of a list, and the page about
          them. A new project is a new page.
        </p>

        <grd-stack direction="row" align="last-baseline" wrap>
          <grd-select label="Go to" [options]="goTo()" [(value)]="target" style="width: 14em" />
          <grd-button label="Show it" (pressed)="show(sheet)" />
          <grd-switch label="Show the archived projects" [(checked)]="showArchived" />
          <grd-switch label="destroyHidden" [(checked)]="destroy" />
        </grd-stack>

        <grd-property-sheet
          #sheet
          ariaLabel="Projects"
          [pages]="pages()"
          [(selected)]="page"
          [destroyHidden]="destroy()"
          style="max-width: 44em"
        >
          <grd-button
            grdSheetTools
            label="A new project"
            icon="grd:plus"
            iconOnly
            appearance="flat"
            (pressed)="add()"
          />
        </grd-property-sheet>

        <p aria-live="polite">{{ said() }}</p>
      </grd-stack>
    </main>

    <ng-template #about>
      <p>
        {{ projects().length }} projects, {{ openTasks() }} open tasks. This page is a template of
        the application.
      </p>
    </ng-template>
  `,
})
export class App {
  protected readonly projects = signal<Project[]>([
    { id: 'website', name: 'Website', tasks: 4, archived: false },
    { id: 'shop', name: 'Shop', tasks: 2, archived: false },
    { id: 'phone', name: 'Phone app', tasks: 7, archived: false },
  ]);
  protected readonly showArchived = signal(false);
  protected readonly destroy = signal(false);
  /** The name of the page that is shown. */
  protected readonly page = signal<string | null>('website');
  protected readonly target = signal<string | null>('shop');
  /** What the page was told last. */
  protected readonly said = signal('');

  private readonly about = viewChild.required<TemplateRef<GrdPropertyPageContext>>('about');
  protected readonly openTasks = computed(() =>
    this.projects().reduce((sum, project) => sum + project.tasks, 0),
  );

  /** The pages: a component for every project, and a template at the end. */
  protected readonly pages = computed<GrdPropertyPageDef[]>(() => [
    ...this.projects().map((project) => ({
      name: project.id,
      label: project.name,
      badge: project.tasks,
      hidden: project.archived && !this.showArchived(),
      component: ProjectPage,
      inputs: { project, done: this.done, archive: this.archive },
    })),
    { name: 'about', label: 'About', icon: 'grd:document', template: this.about() },
  ]);

  /** Every page, also the hidden ones, for Go to. */
  protected readonly goTo = computed<GrdOption<string>[]>(() =>
    this.pages().map((page) => ({ value: page.name, label: page.label })),
  );

  /** A task of a project is done: a new list, so the pages get new inputs. */
  protected readonly done = (id: string): void => {
    this.projects.update((list) =>
      list.map((project) =>
        project.id === id ? { ...project, tasks: project.tasks - 1 } : project,
      ),
    );
  };

  protected readonly archive = (id: string): void => {
    this.projects.update((list) =>
      list.map((project) => (project.id === id ? { ...project, archived: true } : project)),
    );
    this.said.set('The project is archived: its page has no tab now.');
  };

  /** A new project is a new page, and it is shown at once. */
  protected add(): void {
    const id = `project-${this.projects().length + 1}`;
    const name = `Project ${this.projects().length + 1}`;
    this.projects.update((list) => [...list, { id, name, tasks: 0, archived: false }]);
    this.page.set(id);
  }

  /** select() shows a page by its name, and says false when the page cannot be shown. */
  protected show(sheet: GrdPropertySheet): void {
    const name = this.target();
    if (!name) return;
    this.said.set(sheet.select(name) ? '' : 'That page cannot be shown now: it is archived.');
  }
}
