import { Component, computed, signal } from '@angular/core';
import {
  GrdAppHeader,
  GrdAvatar,
  GrdBadge,
  GrdButton,
  GrdGroupBox,
  GrdKanban,
  type GrdKanbanCard,
  GrdKanbanCardTemplate,
  type GrdKanbanMove,
  grdKanbanApplyMove,
  GrdPropertyPage,
  GrdPropertyPageLabelTemplate,
  GrdPropertySheet,
  GrdStepContent,
  GrdSteps,
  GrdTree,
  GrdTreeNodeTemplate,
} from '@gridify/studio';
import { AREAS, CARDS, COLUMNS, STEPS, type Task, type Team, TEAMS, TODO } from './release';

@Component({
  selector: 'app-root',
  imports: [
    GrdAppHeader,
    GrdAvatar,
    GrdBadge,
    GrdButton,
    GrdGroupBox,
    GrdKanban,
    GrdKanbanCardTemplate,
    GrdPropertyPage,
    GrdPropertyPageLabelTemplate,
    GrdPropertySheet,
    GrdStepContent,
    GrdSteps,
    GrdTree,
    GrdTreeNodeTemplate,
  ],
  template: `
    <grd-app-header
      productName="Release 4.2"
      subtitle="templates of your own"
      icon="grd:logo"
      preferences="theme density"
    />
    <main>
      <div class="page">
        <p>
          Four components of the library, each with a template of our own: the steps show what to
          do, the cards show their owner and size, the areas count their open tasks, and the tabs of
          the teams do too. Drag a card to Done, and watch the counts.
        </p>

        <div class="grid">
          <grd-group-box class="tasks" heading="Tasks" icon="grd:document">
            <grd-kanban
              class="board"
              [columns]="columns"
              [cards]="cards()"
              (cardMoved)="move($event)"
            >
              <!-- A card of our own: its title, the owner, and its size; a check when it is done. -->
              <ng-template
                [grdKanbanCard]="cards()"
                let-card
                let-column="column"
                let-lifted="lifted"
              >
                <div class="card" [class.lifted]="lifted">
                  <div class="title">
                    @if (column.id === 'done') {
                      <span class="check" aria-hidden="true">✓</span>
                    }
                    {{ card.title }}
                  </div>
                  <div class="meta">
                    <grd-avatar [name]="card.data?.owner" size="small" />
                    <span>{{ card.data?.owner }}</span>
                    <grd-badge
                      [count]="card.data?.points ?? 0"
                      [label]="card.data?.points + ' points'"
                    />
                  </div>
                </div>
              </ng-template>
            </grd-kanban>
          </grd-group-box>

          <grd-group-box class="steps" heading="Steps" icon="grd:clock">
            <grd-steps orientation="vertical" [steps]="steps" [(current)]="current">
              <!-- The content of the current step: it stands under its label, and moves with it. -->
              <ng-template grdStepContent let-step let-at="index">
                <p class="todo">{{ todo[at] }}</p>
                <grd-button
                  [label]="at < steps.length - 1 ? step.label + ' is done' : 'Ship it'"
                  variant="primary"
                  (pressed)="current.set(at + 1)"
                />
              </ng-template>
            </grd-steps>
          </grd-group-box>

          <grd-group-box heading="Areas" icon="grd:tool">
            <grd-tree [nodes]="areas" [(expanded)]="open" ariaLabel="Areas">
              <!-- A node of our own: its label, and its open tasks, counted from the cards. -->
              <ng-template [grdTreeNode]="areas" let-node let-row="row">
                <span [class.parent]="row.depth === 0">{{ node.label }}</span>
                @if (openTasks()[node.id]; as count) {
                  <span class="count">{{ count }} open</span>
                } @else if (row.depth > 0) {
                  <span class="ready">ready</span>
                }
              </ng-template>
            </grd-tree>
          </grd-group-box>

          <grd-group-box heading="Teams" icon="grd:users">
            <grd-property-sheet [(selected)]="team">
              @for (item of teams; track item.id) {
                <grd-property-page [name]="item.id" [label]="item.name">
                  <!-- The tab of our own: a dot in the color of the team, and its open tasks. -->
                  <ng-template grdPropertyPageLabel let-page>
                    <span class="dot" [style.background]="item.color"></span>
                    {{ page.label() }}
                    <span class="count">{{ teamTasks()[item.id] }}</span>
                  </ng-template>
                  <ul class="people">
                    @for (person of item.people; track person) {
                      <li><grd-avatar [name]="person" size="small" decorative /> {{ person }}</li>
                    }
                  </ul>
                </grd-property-page>
              }
            </grd-property-sheet>
          </grd-group-box>
        </div>
      </div>
    </main>
  `,
  styles: `
    /* The board across the page; under it the steps, and the areas over the teams. */
    .grid {
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      align-items: start;
      gap: 16px;
    }
    .tasks {
      grid-column: 1 / -1;
    }
    .steps {
      grid-row: span 2;
    }
    @media (max-width: 700px) {
      .grid {
        grid-template-columns: minmax(0, 1fr);
      }
      .steps {
        grid-row: auto;
      }
    }
    /* The board takes the height of its place: the page gives it one. */
    .board {
      display: block;
      height: 22em;
    }
    .card {
      display: grid;
      gap: 6px;
    }
    .card.lifted {
      opacity: 0.8;
    }
    .title {
      font-weight: 600;
    }
    .check {
      color: #059669;
    }
    .meta {
      display: flex;
      align-items: center;
      gap: 6px;
      font-size: 0.9em;
    }
    .meta grd-badge {
      margin-left: auto;
    }
    .todo {
      margin: 4px 0 8px;
    }
    .parent {
      font-weight: 600;
    }
    .count,
    .ready {
      margin-left: 8px;
      font-size: 0.85em;
      opacity: 0.75;
    }
    .ready {
      color: #059669;
      opacity: 1;
    }
    .dot {
      display: inline-block;
      width: 8px;
      height: 8px;
      margin-right: 6px;
      border-radius: 50%;
    }
    .people {
      display: grid;
      gap: 6px;
      margin: 0;
      padding: 0;
      list-style: none;
    }
    .people li {
      display: flex;
      align-items: center;
      gap: 8px;
    }
  `,
})
export class App {
  protected readonly steps = STEPS;
  protected readonly todo = TODO;
  protected readonly columns = COLUMNS;
  protected readonly areas = AREAS;
  protected readonly teams = TEAMS;

  /** The step of the release that is current: the second one, Build. */
  protected readonly current = signal(1);
  protected readonly cards = signal<GrdKanbanCard<Task>[]>(CARDS);
  protected readonly open = signal<ReadonlySet<string>>(new Set(['app', 'web']));
  protected readonly team = signal<string | null>('design');

  /** The cards that are not done yet. */
  private readonly unfinished = computed(() =>
    this.cards().filter((card) => card.column !== 'done'),
  );

  /** The open tasks of every area, by its id; a parent counts the tasks of its children. */
  protected readonly openTasks = computed(() => {
    const counts: Record<string, number> = {};
    for (const card of this.unfinished()) {
      const area = card.data?.area ?? '';
      const parent = AREAS.find((node) => node.children?.some((child) => child.id === area));
      for (const id of [area, parent?.id ?? '']) counts[id] = (counts[id] ?? 0) + 1;
    }
    return counts;
  });

  /** The open tasks of every team. */
  protected readonly teamTasks = computed(() => {
    const counts: Record<Team, number> = { design: 0, code: 0, test: 0 };
    for (const card of this.unfinished()) if (card.data) counts[card.data.team]++;
    return counts;
  });

  /** The board tells a move; the page moves the card in its list. */
  protected move(move: GrdKanbanMove<Task>): void {
    this.cards.set([...grdKanbanApplyMove(this.cards(), move)]);
  }
}
