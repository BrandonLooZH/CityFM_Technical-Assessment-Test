import { Routes } from '@angular/router';
import { Login } from './components/login/login';
import { Navigation2 } from './layouts/navigation-2/navigation-2';
import { authGuard } from './components/login/service/login-services.services';
import { Dashboard } from './pages/dashboard/dashboard';
import { Tasks } from './pages/tasks/tasks';

export const routes: Routes = [
  { path: '', redirectTo: 'login', pathMatch: 'full' },
  { path: 'login', component: Login },
  {
    path: '',
    component: Navigation2,
    canActivate: [authGuard],
    children: [
      { path: 'dashboard', component: Dashboard, data: { title: 'Dashboard' } },
      { path: 'tasks', component: Tasks, data: { title: 'Task' } },
    ],
  },
];
