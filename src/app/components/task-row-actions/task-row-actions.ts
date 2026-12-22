import { Component, inject, input } from '@angular/core';
import { TaskDialogService } from '../../pages/tasks/dialogs/task-dialog.service';
import { Task } from '../../services/task.model';

/** View / Edit (and optionally Delete) buttons for a task row */
@Component({
  selector: 'app-task-row-actions',
  template: `
    <span class="row-actions">
      <button type="button" class="btn btn-secondary btn-sm" (click)="_Dialogs.open('view', task())">View</button>
      <button type="button" class="btn btn-primary btn-sm" (click)="_Dialogs.open('edit', task())">Edit</button>
      @if (canDelete()) {
        <button type="button" class="btn btn-danger btn-sm" (click)="_Dialogs.open('delete', task())">Delete</button>
      }
    </span>
  `,
  styles: `
    .row-actions {
      display: inline-flex;
      gap: 0.5rem;
    }
  `,
})
export class TaskRowActions {
  task = input.required<Task>();
  canDelete = input(true);
  protected _Dialogs = inject(TaskDialogService);
}
