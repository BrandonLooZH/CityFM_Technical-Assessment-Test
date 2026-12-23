import { Injectable } from '@angular/core';
import { DialogState } from '../../../services/dialog-state';
import { Task } from '../../../services/task.model';

export type { DialogMode } from '../../../services/dialog-state';

/** Which task dialog is open. Any page can open one; the host in the layout shows it. */
@Injectable({ providedIn: 'root' })
export class TaskDialogService extends DialogState<Task> {
  readonly task = this.item;
}
