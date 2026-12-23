import { Component, computed, inject, input, output, signal, viewChild } from '@angular/core';
import { Popup } from '../../../../components/popup/popup';
import { UI_CONFIG } from '../../../../config/ui-config';
import { Project } from '../../../../services/task.model';
import { ProjectService } from '../../../../services/project.service';
import { TaskService } from '../../../../services/task.service';
import { NotificationService } from '../../../../components/notification/Service/notification.service';

@Component({
  selector: 'app-project-delete-dialog',
  imports: [Popup],
  template: `
    <app-popup title="Delete project?" width="26rem" (closed)="closed.emit()">
      @if (_TaskCount()) {
        <p>
          <strong>{{ project().projectName }}</strong> still has {{ _TaskCount() }} task(s). Move
          or delete them first.
        </p>
      } @else {
        <p>
          This permanently deletes <strong>{{ project().projectName }}</strong>. This can't be undone.
        </p>
      }

      <div popup-footer class="dialog-actions">
        <button type="button" class="btn btn-secondary" (click)="_Popup().close()">Cancel</button>
        @if (!_TaskCount()) {
          <button type="button" class="btn btn-danger" [disabled]="_Deleting()" (click)="confirm()">
            {{ _Deleting() ? 'Deleting...' : 'Delete' }}
          </button>
        }
      </div>
    </app-popup>
  `,
})
export class ProjectDeleteDialog {
  project = input.required<Project>();
  closed = output<void>();

  protected _Popup = viewChild.required(Popup);
  private _Projects = inject(ProjectService);
  private _Tasks = inject(TaskService);
  private _Notify = inject(NotificationService);
  protected _Deleting = signal(false);
  protected _TaskCount = computed(
    () => this._Tasks.tasks().filter((t) => t.belongsTo === this.project().projectId).length,
  );

  protected confirm(): void {
    if (this._Deleting() || this._TaskCount()) return;
    this._Deleting.set(true);
    this._Projects.remove(this.project().projectId).subscribe({
      next: () => {
        this._Notify.success(UI_CONFIG.toasts.projectDeleted);
        this._Popup().close();
      },
      error: () => {
        this._Deleting.set(false);
        this._Notify.error(UI_CONFIG.toasts.projectSaveError, undefined, 6);
      },
    });
  }
}
