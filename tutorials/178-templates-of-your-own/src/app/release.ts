import type { GrdKanbanCard, GrdKanbanColumn, GrdStepItem, GrdTreeNode } from '@gridify/studio';

/** A team of the release. */
export type Team = 'design' | 'code' | 'test';

/** What the page keeps with a card: who does it, how big it is, and its area and team. */
export interface Task {
  owner: string;
  points: number;
  area: string;
  team: Team;
}

/** The steps of a release, from the plan to the shipping. */
export const STEPS: GrdStepItem[] = [
  { label: 'Plan', description: 'What goes into the release' },
  { label: 'Build', description: 'The tasks of the board' },
  { label: 'Test', description: 'Every area, on every phone' },
  { label: 'Ship', description: 'To the stores' },
];

/** What to do in each step: the content of the current step. */
export const TODO = [
  'Agree on the tasks with the teams, and put them on the board.',
  'Move every task to Done. A task in Doing has an owner who works on it.',
  'Test every area of the app; an area with open tasks is not ready.',
  'Send the app to the stores, and tell the customers what is new.',
];

export const COLUMNS: GrdKanbanColumn[] = [
  { id: 'todo', title: 'To do' },
  { id: 'doing', title: 'Doing', limit: 3 },
  { id: 'done', title: 'Done' },
];

/** The tasks of the release. The data of a card is our own: the template of the card shows it. */
export const CARDS: GrdKanbanCard<Task>[] = [
  {
    id: 't1',
    column: 'todo',
    title: 'New sign-in page',
    data: { owner: 'Eva Müller', points: 5, area: 'signin', team: 'design' },
  },
  {
    id: 't2',
    column: 'todo',
    title: 'Search by voice',
    data: { owner: 'Jan Novák', points: 8, area: 'search', team: 'code' },
  },
  {
    id: 't3',
    column: 'doing',
    title: 'Dark theme of the settings',
    data: { owner: 'Lea Svoboda', points: 3, area: 'settings', team: 'design' },
  },
  {
    id: 't4',
    column: 'doing',
    title: 'Faster search',
    data: { owner: 'Tom Berg', points: 5, area: 'search', team: 'code' },
  },
  {
    id: 't5',
    column: 'todo',
    title: 'Tests of the shop',
    data: { owner: 'Ana Silva', points: 3, area: 'shop', team: 'test' },
  },
  {
    id: 't6',
    column: 'done',
    title: 'New home page',
    data: { owner: 'Ken Ito', points: 2, area: 'home', team: 'design' },
  },
];

/** The areas of the product: the app and the web, with their parts. */
export const AREAS: GrdTreeNode[] = [
  {
    id: 'app',
    label: 'App',
    children: [
      { id: 'signin', label: 'Sign in' },
      { id: 'search', label: 'Search' },
      { id: 'settings', label: 'Settings' },
    ],
  },
  {
    id: 'web',
    label: 'Web',
    children: [
      { id: 'home', label: 'Home page' },
      { id: 'shop', label: 'Shop' },
    ],
  },
];

/** The teams, with their color and their people. */
export const TEAMS: { id: Team; name: string; color: string; people: string[] }[] = [
  {
    id: 'design',
    name: 'Design',
    color: '#d97706',
    people: ['Eva Müller', 'Lea Svoboda', 'Ken Ito'],
  },
  { id: 'code', name: 'Code', color: '#2563eb', people: ['Jan Novák', 'Tom Berg'] },
  { id: 'test', name: 'Test', color: '#059669', people: ['Ana Silva'] },
];
