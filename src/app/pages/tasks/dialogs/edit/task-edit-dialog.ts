import { Component, Injector, OnInit, inject, input, output, signal, viewChild } from '@angular/core';
import { DynamicFields } from '../../../../components/dynamic-fields/dynamic-fields';
import { Popup } from '../../../../components/popup/popup';
import { UI_CONFIG } from '../../../../config/ui-config';
import { TASK_FORM_FIELDS, TaskForm, applyFormToTask, buildTaskForm } from '../../../../services/task-form.model';
import { Task } from '../../../../services/task.model';
import { taskFormOptions } from '../../../../services/task-form.options';
import { ProjectService } from '../../../../services/project.service';
import { TaskService } from '../../../../services/task.service';
import { NotificationService } from '../../../../components/notification/Service/notification.service';

@Component({
  selector: 'app-task-edit-dialog',
  imports: [Popup, DynamicFields],
  template: `
    <app-popup title="Edit task" width="34rem" (closed)="closed.emit()">
      <form id="edit-task-form" novalidate (submit)="$event.preventDefault(); save()">
        <app-dynamic-fields [form]="_Form" [fields]="_Fields" [options]="_Options()" />
      </form>

      <div popup-footer class="dialog-actions">
        <button type="button" class="btn btn-secondary" (click)="_Popup().close()">Cancel</button>
        <button type="submit" form="edit-task-form" class="btn btn-primary" [disabled]="_Saving()">
          {{ _Saving() ? 'Saving...' : 'Save changes' }}
        </button>
      </div>
    </app-popup>
  `,
})
export class TaskEditDialog implements OnInit {
  task = input.required<Task>();
  closed = output<void>();

  protected _Popup = viewChild.required(Popup);
  private _Tasks = inject(TaskService);
  private _Projects = inject(ProjectService);
  private _Notify = inject(NotificationService);

  protected readonly _Fields = TASK_FORM_FIELDS;
  protected _Saving = signal(false);
  private _Injector = inject(Injector);
  protected _Form!: TaskForm;
  protected _Options!: ReturnType<typeof taskFormOptions>;

  ngOnInit(): void {
    this._Form = buildTaskForm(this.task());
    this._Options = taskFormOptions(this._Form, this._Projects.projects, this._Injector);
  }

  protected save(): void {
    if (this._Saving()) return;
    if (this._Form.invalid) {
      this._Form.markAllAsTouched();
      this._Notify.error(UI_CONFIG.toasts.validationError, undefined, 6);
      return;
    }

    this._Saving.set(true);
    this._Tasks.update(applyFormToTask(this.task(), this._Form.getRawValue())).subscribe({
      next: () => {
        this._Notify.success(UI_CONFIG.toasts.taskUpdated);
        this._Popup().close();
      },
      error: () => {
        this._Saving.set(false);
        this._Notify.error(UI_CONFIG.toasts.saveError, undefined, 6);
      },
    });
  }
}
