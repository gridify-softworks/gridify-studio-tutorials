import { bootstrapApplication } from '@angular/platform-browser';
import { appConfig } from './app/app.config';
import { App } from './app/app';
import { ClockElement } from './app/clock-element';

// The custom element is defined before the application starts: a clock saved with the layout
// comes back as soon as the engine shows its tab.
customElements.define('tutorial-clock', ClockElement);

bootstrapApplication(App, appConfig).catch((err) => console.error(err));
