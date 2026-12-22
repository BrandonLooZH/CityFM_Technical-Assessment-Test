import { Injectable, signal } from '@angular/core';
import { Task } from '../../../services/task.model';

export type DialogMode = 'create' | 'view' | 'edit' | 'delete';

/** Which task dialog is open. Any page can open one; the host in the layout shows it. */
@Injectable({ providedIn: 'root' })
export class TaskDialogService {
  private _Mode = signal<DialogMode | null>(null);
  private _Task = signal<Task | null>(null);

  readonly mode = this._Mode.asReadonly();
  readonly task = this._Task.asReadonly();

  open(mode: DialogMode, task: Task | null = null): void {
    this._Task.set(task);
    this._Mode.set(mode);
  }

  close(): void {
    this._Mode.set(null);
    this._Task.set(null);
  }
}
