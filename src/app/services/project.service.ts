import { HttpClient } from '@angular/common/http';
import { Injectable, inject, signal } from '@angular/core';
import { NotificationService } from '../components/notification/Service/notification.service';
import { Observable, tap } from 'rxjs';
import { NewProject, Project } from './task.model';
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

  create(project: NewProject): Observable<Project> {
    return this._Http
      .post<Project>(this._Url, project)
      .pipe(tap((created) => this._Projects.update((list) => [...list, created])));
  }

  update(project: Project): Observable<Project> {
    return this._Http
      .put<Project>(`${this._Url}/${project.projectId}`, project)
      .pipe(
        tap((saved) =>
          this._Projects.update((list) =>
            list.map((p) => (p.projectId === saved.projectId ? saved : p)),
          ),
        ),
      );
  }

  remove(id: number): Observable<void> {
    return this._Http
      .delete<void>(`${this._Url}/${id}`)
      .pipe(tap(() => this._Projects.update((list) => list.filter((p) => p.projectId !== id))));
  }

  nameOf(projectId: number): string {
    return this._Projects().find((p) => p.projectId === projectId)?.projectName ?? '—';
  }
}
