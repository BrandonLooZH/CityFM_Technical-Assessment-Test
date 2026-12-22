import { Component, inject } from '@angular/core';
import { TaskCreateDialog } from './create/task-create-dialog';
import { TaskDeleteDialog } from './delete/task-delete-dialog';
import { TaskEditDialog } from './edit/task-edit-dialog';
import { TaskDialogService } from './task-dialog.service';
import { TaskViewDialog } from './view/task-view-dialog';

/** Place once in the layout: shows whichever task dialog TaskDialogService has open. */
@Component({
  selector: 'app-task-dialogs',
  imports: [TaskCreateDialog, TaskViewDialog, TaskEditDialog, TaskDeleteDialog],
  template: `
    @switch (_Dialogs.mode()) {
      @case ('create') {
        <app-task-create-dialog (closed)="_Dialogs.close()" />
      }
      @case ('view') {
        @if (_Dialogs.task(); as task) {
          <app-task-view-dialog
            [task]="task"
            (closed)="_Dialogs.close()"
            (editRequested)="_Dialogs.open('edit', task)"
          />
        }
      }
      @case ('edit') {
        @if (_Dialogs.task(); as task) {
          <app-task-edit-dialog [task]="task" (closed)="_Dialogs.close()" />
        }
      }
      @case ('delete') {
        @if (_Dialogs.task(); as task) {
          <app-task-delete-dialog [task]="task" (closed)="_Dialogs.close()" />
        }
      }
    }
  `,
})
export class TaskDialogs {
  protected _Dialogs = inject(TaskDialogService);
}
