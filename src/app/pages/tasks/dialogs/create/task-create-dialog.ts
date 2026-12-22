import { Component, Injector, computed, inject, output, signal, viewChild } from '@angular/core';
import { DynamicFields } from '../../../../components/dynamic-fields/dynamic-fields';
import { Popup } from '../../../../components/popup/popup';
import { UI_CONFIG } from '../../../../config/ui-config';
import { TASK_FORM_FIELDS, buildTaskForm, toNewTask } from '../../../../services/task-form.model';
import { taskFormOptions } from '../../../../services/task-form.options';
import { ProjectService } from '../../../../services/project.service';
import { TaskService } from '../../../../services/task.service';
import { NotificationService } from '../../../../components/notification/Service/notification.service';

@Component({
  selector: 'app-task-create-dialog',
  imports: [Popup, DynamicFields],
  templateUrl: './task-create-dialog.html',
  styleUrl: './task-create-dialog.css',
})
export class TaskCreateDialog {
  closed = output<void>();

  private _Popup = viewChild.required(Popup);
  private _Tasks = inject(TaskService);
  private _Projects = inject(ProjectService);
  private _Notify = inject(NotificationService);

  protected readonly _Steps = UI_CONFIG.steps;
  protected readonly _Form = buildTaskForm();
  protected _Step = signal(0);
  protected _Saving = signal(false);

  protected readonly _Options = taskFormOptions(this._Form, this._Projects.projects, inject(Injector));

  protected _IsReview = computed(() => this._Step() === this._Steps.length - 1);
  protected _StepFields = computed(() => TASK_FORM_FIELDS.filter((f) => f.step === this._Step()));

  protected review(): { label: string; value: string }[] {
    const value = this._Form.getRawValue();
    return TASK_FORM_FIELDS.map((f) => {
      const shown = this._Options()[f.name]?.find((o) => o.value === value[f.name])?.label;
      return { label: f.label, value: shown ?? (value[f.name] || '—') };
    });
  }

  /** Enter or the main button: go to the next step, or submit on the last one */
  protected advance(): void {
    if (this._IsReview()) {
      this.submit();
      return;
    }
    const fields = this._StepFields();
    fields.forEach((f) => this._Form.controls[f.name].markAsTouched());
    if (fields.some((f) => this._Form.controls[f.name].invalid)) {
      this._Notify.error(UI_CONFIG.toasts.validationError, undefined, 6);
      return;
    }
    this._Step.update((s) => s + 1);
  }

  protected back(): void {
    this._Step.update((s) => Math.max(0, s - 1));
  }

  private submit(): void {
    if (this._Saving()) return;
    if (this._Form.invalid) {
      this._Form.markAllAsTouched();
      this._Notify.error(UI_CONFIG.toasts.validationError, undefined, 6);
      this._Step.set(0);
      return;
    }

    this._Saving.set(true);
    const today = new Date().toISOString().slice(0, 10);
    this._Tasks.create(toNewTask(this._Form.getRawValue(), today)).subscribe({
      next: () => {
        this._Notify.success(UI_CONFIG.toasts.taskCreated);
        this._Popup().close();
      },
      error: () => {
        this._Saving.set(false);
        this._Notify.error(UI_CONFIG.toasts.saveError, undefined, 6);
      },
    });
  }
}
