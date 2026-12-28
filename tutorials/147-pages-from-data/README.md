# 147 – Pages from data

This tutorial shows how to make the pages of a property sheet from data: one page for every item of a list. You will learn how to:

- give a sheet its pages as a list (`pages`, `GrdPropertyPageDef`), made by a `computed` from a signal;
- show a component on a page and give it inputs (`component`, `inputs`), and let the component ask whether its page is shown (`inject(GrdPropertyPage)`, `active()`);
- show a template of the application on a page (`template`);
- hide a page and bring it back (`hidden`), add a page and show it at once, and show a page by its name from the code (`select(name)`);
- take the component of a page away when the page is left (`destroyHidden`).

The tutorial is from the series about the layout of a page (141–149); it is the application of 141 with another page, and it goes on from 146, where the pages are written in the template.

```
npm run tutorial 147
```

In the root of the repository: one `npm i` there is enough for all the tutorials, and every tutorial has an address of its own (see [the tutorials](../README.md)).

Open http://localhost:30147 and press **+** at the end of the tabs: a new project is a new page, and it is shown at once.

## Step by step

The application of 141 (or one made by `npm run tutorial:eject 141 path/to/new-folder` in the root of the repository): the same `src/styles.scss`, a new `src/app/app.ts`.

### Step 1: the data

The projects are a signal of a list. A project is a plain object, and a change of a project is a new list:

```ts
interface Project {
  id: string;
  name: string;
  tasks: number;
  archived: boolean;
}
```

```ts
protected readonly projects = signal<Project[]>([
  { id: 'website', name: 'Website', tasks: 4, archived: false },
  { id: 'shop', name: 'Shop', tasks: 2, archived: false },
  { id: 'phone', name: 'Phone app', tasks: 7, archived: false },
]);
```

### Step 2: the pages are a computed list

`pages` takes a list of `GrdPropertyPageDef`: the same fields as the attributes of a `grd-property-page` of 146 (`name`, `label`, `icon`, `badge`, `hidden`, `disabled`, …). A `computed` makes it from the projects, so the sheet follows every change of the list:

```ts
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
```

```html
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
```

The badge is the number of open tasks; a number is a count, so a project without tasks shows 0.

### Step 3: a component on a page

`component` is shown on the page, and `inputs` are its inputs by their names, the way the router gives a route its component. A new object sets them again, and the component is not made again: **One task done** makes a new list, the page gets the new project, and the time when it was made stays:

```ts
@Component({
  selector: 'app-project-page',
  imports: [GrdButton, GrdStack],
  template: `…`,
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
```

A component of a page can inject its page and ask `active()`, `name()` and `key()`. This one counts how many times its page was shown: a component of a page is made when the page is first shown, and kept when it is left. The two functions in the inputs are arrow functions of `App`, so they keep their `this`.

### Step 4: a template on a page

`template` is a `TemplateRef` of the application, shown on the page; it is made when the page is first shown, like a component:

```html
<ng-template #about>
  <p>
    {{ projects().length }} projects, {{ openTasks() }} open tasks. This page is a template of the
    application.
  </p>
</ng-template>
```

```ts
private readonly about = viewChild.required<TemplateRef<GrdPropertyPageContext>>('about');
```

A template is given the page (`let-page`) and whether it is shown (`let-active="active"`).

### Step 5: a page that is hidden, a page that is new

**Archive the project** marks the project, and its page is `hidden`: it has no tab and is not shown, and the sheet shows the first page that can be shown. **Show the archived projects** brings the pages back. A new project is a new page, and `add()` sets `selected` to its name: the sheet shows the page as soon as it has it:

```ts
protected add(): void {
  const id = `project-${this.projects().length + 1}`;
  const name = `Project ${this.projects().length + 1}`;
  this.projects.update((list) => [...list, { id, name, tasks: 0, archived: false }]);
  this.page.set(id);
}
```

`selected` is never corrected: a name of a page that cannot be shown stays, and the page is shown when it can be.

### Step 6: show a page by its name

`select(name)` shows a page and says `false` when it cannot (a page that does not exist, is disabled or hidden):

```ts
protected show(sheet: GrdPropertySheet): void {
  const name = this.target();
  if (!name) return;
  this.said.set(sheet.select(name) ? '' : 'That page cannot be shown now: it is archived.');
}
```

### Step 7: take a page away when it is left

`destroyHidden` takes the component or the template of a page away when the page is left, and makes it again when it is shown. Without it they are kept, so a form on a page keeps what was typed into it.

## Try it

1. **Press One task done.** The number on the tab goes down, and the time when the page was made stays.
2. **Choose another tab and come back.** The count of the times the page was shown goes up.
3. **Archive the Shop.** Its tab goes. Choose Shop in Go to and press **Show it**: the sheet says it cannot be shown. Turn on **Show the archived projects**, and the tab is back.
4. **Press + at the end of the tabs.** Project 4 is a new page with 0 tasks, and it is shown. The tabs do not fit any more: the row scrolls with the arrows.
5. **Turn on destroyHidden, choose another tab and come back.** The page is made again: the time is new.
6. **Choose About.** The template counts the projects and the open tasks.

## The code

`src/app/app.ts`:

```ts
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
```

`src/styles.scss` is the one of 141.

## How it fits together

- **Data in, pages out.** The list of `GrdPropertyPageDef` is the whole description of the pages. A page as data and a page written in the template (146) have the same fields, and a sheet can have both: the tags come first.
- **Made once, kept.** A component or a template of a page is made when the page is first shown and kept when it is left (`destroyHidden` changes that). New `inputs` reach the component without making it again.
- **A page knows its page.** `inject(GrdPropertyPage)` gives a component its page: `active()`, `name()`, `key()`.
- **The name is the model.** `selected` is the name of the page; the sheet shows the first page that can be shown while that page cannot, and does not correct the name.

## What you get without writing any of it

- **The tabs of a list**: a tab for every item, with its badge, the tabs that come and go with the data, and the arrows of a row that does not fit.
- **The components of the pages**: made when they are needed, given their inputs like the components of routes, kept or taken away.
- **The keys and the accessibility of 146**: the arrows, Home and End, the `tablist` and its `tabpanel`s.

## Build it from 141

The quick way: `npm run tutorial:eject 147 path/to/new-folder` in the root of the repository writes this tutorial into a new folder as an Angular project of its own (see [Make a tutorial a project of its own](../README.md#make-a-tutorial-a-project-of-its-own)). By hand:

1. Make the application of 141 (see [Build it yourself from scratch](../141-columns-and-rows/README.md#build-it-yourself-from-scratch)), or eject 141.
2. Replace `src/app/app.ts` with the code above.
3. Run it:

   ```
   ng serve
   ```
