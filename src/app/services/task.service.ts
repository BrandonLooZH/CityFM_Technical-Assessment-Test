import { HttpClient } from '@angular/common/http';
import { Injectable, inject, signal } from '@angular/core';
import { Observable, tap } from 'rxjs';
import { NewTask, Task } from './task.model';
import { environment } from './environment';

@Injectable({ providedIn: 'root' })
export class TaskService {
  private _Http = inject(HttpClient);
  private _Url = `${environment.apiUrl}/tasks`;

  private _Tasks = signal<Task[]>([]);
  private _Loading = signal(false);
  private _Error = signal('');

  readonly tasks = this._Tasks.asReadonly();
  readonly loading = this._Loading.asReadonly();
  readonly error = this._Error.asReadonly();

  load(): void {
    this._Loading.set(true);
    this._Error.set('');
    this._Http.get<Task[]>(this._Url).subscribe({
      next: (tasks) => {
        this._Tasks.set(tasks);
        this._Loading.set(false);
      },
      error: () => {
        this._Error.set("Couldn't load tasks. Try again.");
        this._Loading.set(false);
      },
    });
  }

  getById(id: number): Observable<Task> {
    return this._Http.get<Task>(`${this._Url}/${id}`);
  }

  create(task: NewTask): Observable<Task> {
    return this._Http
      .post<Task>(this._Url, task)
      .pipe(tap((created) => this._Tasks.update((list) => [...list, created])));
  }

  update(task: Task): Observable<Task> {
    return this._Http
      .put<Task>(`${this._Url}/${task.id}`, task)
      .pipe(
        tap((saved) =>
          this._Tasks.update((list) => list.map((t) => (t.id === saved.id ? saved : t))),
        ),
      );
  }

  remove(id: number): Observable<void> {
    return this._Http
      .delete<void>(`${this._Url}/${id}`)
      .pipe(tap(() => this._Tasks.update((list) => list.filter((t) => t.id !== id))));
  }
}
