import { Component, inject } from '@angular/core';
import {
  ActivatedRoute,
  Router,
  RouterLink,
  RouterLinkActive,
  RouterOutlet,
} from '@angular/router';
import { LoginServices } from '../../components/login/service/login-services.services';
import { TaskDialogs } from '../../pages/tasks/dialogs/task-dialogs';
import { ProjectDialogs } from '../../pages/dashboard/dialogs/project-dialogs';

@Component({
  selector: 'app-navigation-2',
  imports: [RouterOutlet, RouterLink, RouterLinkActive, TaskDialogs, ProjectDialogs],
  templateUrl: './navigation-2.html',
  styleUrl: './navigation-2.css',
})
export class Navigation2 {
  private _Router = inject(Router);
  private _LoginServices = inject(LoginServices);

  protected readonly _BrandTitle = 'Task Portal';

  /** Child routes of this layout that have data.title become nav links */
  protected readonly _Links = (inject(ActivatedRoute).routeConfig?.children ?? [])
    .filter((route) => !!route.data?.['title'])
    .map((route) => ({ path: `/${route.path}`, title: route.data!['title'] as string }));

  protected readonly _UserName = this._LoginServices.payload?.name ?? 'User';
  protected readonly _UserInitial = this._UserName.charAt(0).toUpperCase();

  protected logout(): void {
    this._LoginServices.logout();
    this._Router.navigate(['/login']);
  }
}
