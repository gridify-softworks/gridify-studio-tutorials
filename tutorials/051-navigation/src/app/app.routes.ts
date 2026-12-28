import { Routes } from '@angular/router';

export const routes: Routes = [
  // The address of the application alone shows the orders.
  { path: '', pathMatch: 'full', redirectTo: 'orders' },
  {
    // A route with a title and no component of its own: a level of the path, with pages under it.
    // The title is the name of the level in the path and the title of the tab of the browser.
    path: 'orders',
    title: 'Orders',
    children: [
      { path: '', loadComponent: () => import('./orders-page').then((m) => m.OrdersPage) },
      {
        path: ':id',
        // The title of an order is made from its number: Order 1042.
        title: (route) => `Order ${route.paramMap.get('id')}`,
        loadComponent: () => import('./order-page').then((m) => m.OrderPage),
      },
    ],
  },
  {
    path: 'settings',
    title: 'Settings',
    children: [
      { path: '', pathMatch: 'full', redirectTo: 'profile' },
      {
        path: 'profile',
        title: 'Profile',
        loadComponent: () => import('./settings-pages').then((m) => m.ProfilePage),
      },
      {
        path: 'delivery',
        title: 'Delivery',
        loadComponent: () => import('./settings-pages').then((m) => m.DeliveryPage),
      },
    ],
  },
  {
    path: 'help',
    title: 'Help',
    loadComponent: () => import('./help-page').then((m) => m.HelpPage),
  },
  // An address that names no page leads to the orders too.
  { path: '**', redirectTo: 'orders' },
];
