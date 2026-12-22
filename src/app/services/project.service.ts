import { HttpClient } from '@angular/common/http';
import { Injectable, inject, signal } from '@angular/core';
import { NotificationService } from '../components/notification/Service/notification.service';
import { Project } from './task.model';
import { environment } from './environment';

@Injectable({ providedIn: 'root' })
export class ProjectService {
  private _Http = inject(HttpClient);
  private _Notify = inject(NotificationService);
  private _Url = `${environment.apiUrl}/projects`;

  private _Projects = signal<Project[]>([]);
  readonly projects = this._Projects.asReadonly();

  load(): void {
    this._Http.get<Project[]>(this._Url).subscribe({
      next: (projects) => this._Projects.set(projects),
      error: () => this._Notify.error("Couldn't load projects.", undefined, 6),
    });
  }

  nameOf(projectId: number): string {
    return this._Projects().find((p) => p.projectId === projectId)?.projectName ?? '—';
  }
}
