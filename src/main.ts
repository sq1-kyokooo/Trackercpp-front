import { bootstrapApplication } from '@angular/platform-browser';
import { appConfig } from './app/App_Shell/app.config';
import { AppShellComponent } from './app/App_Shell/app-shell.component';

bootstrapApplication(AppShellComponent, appConfig).catch((eBootstrap) => console.error(eBootstrap));
