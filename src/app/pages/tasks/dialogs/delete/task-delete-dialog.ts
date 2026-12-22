import { Component, inject, input, output, signal, viewChild } from '@angular/core';
import { Popup } from '../../../../components/popup/popup';
import { UI_CONFIG } from '../../../../config/ui-config';
import { Task } from '../../../../services/task.model';
import { TaskService } from '../../../../services/task.service';
import { NotificationService } from '../../../../components/notification/Service/notification.service';

@Component({
  selector: 'app-task-delete-dialog',
  imports: [Popup],
  template: `
    <app-popup title="Delete task?" width="26rem" (closed)="closed.emit()">
      <p>
        This permanently deletes <strong>{{ task().name }}</strong>. This can't be undone.
      </p>

      <div popup-footer class="dialog-actions">
        <button type="button" class="btn btn-secondary" (click)="_Popup().close()">Cancel</button>
        <button type="button" class="btn btn-danger" [disabled]="_Deleting()" (click)="confirm()">
          {{ _Deleting() ? 'Deleting...' : 'Delete' }}
        </button>
      </div>
    </app-popup>
  `,
})
export class TaskDeleteDialog {
  task = input.required<Task>();
  closed = output<void>();

  protected _Popup = viewChild.required(Popup);
  private _Tasks = inject(TaskService);
  private _Notify = inject(NotificationService);
  protected _Deleting = signal(false);

  protected confirm(): void {
    if (this._Deleting()) return;
    this._Deleting.set(true);
    this._Tasks.remove(this.task().id).subscribe({
      next: () => {
        this._Notify.success(UI_CONFIG.toasts.taskDeleted);
        this._Popup().close();
      },
      error: () => {
        this._Deleting.set(false);
        this._Notify.error(UI_CONFIG.toasts.saveError, undefined, 6);
      },
    });
  }
}
