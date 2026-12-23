import { Component, inject, output, signal, viewChild } from '@angular/core';
import { DynamicFields } from '../../../../components/dynamic-fields/dynamic-fields';
import { Popup } from '../../../../components/popup/popup';
import { UI_CONFIG } from '../../../../config/ui-config';
import { PROJECT_FORM_FIELDS, buildProjectForm, toNewProject } from '../../../../services/project-form.model';
import { ProjectService } from '../../../../services/project.service';
import { NotificationService } from '../../../../components/notification/Service/notification.service';

@Component({
  selector: 'app-project-create-dialog',
  imports: [Popup, DynamicFields],
  template: `
    <app-popup title="New project" width="34rem" (closed)="closed.emit()">
      <form id="create-project-form" novalidate (submit)="$event.preventDefault(); save()">
        <app-dynamic-fields [form]="_Form" [fields]="_Fields" />
      </form>

      <div popup-footer class="dialog-actions">
        <button type="button" class="btn btn-secondary" (click)="_Popup().close()">Cancel</button>
        <button type="submit" form="create-project-form" class="btn btn-primary" [disabled]="_Saving()">
          {{ _Saving() ? 'Saving...' : 'Create project' }}
        </button>
      </div>
    </app-popup>
  `,
})
export class ProjectCreateDialog {
  closed = output<void>();

  protected _Popup = viewChild.required(Popup);
  private _Projects = inject(ProjectService);
  private _Notify = inject(NotificationService);

  protected readonly _Fields = PROJECT_FORM_FIELDS;
  protected _Saving = signal(false);
  protected readonly _Form = buildProjectForm();

  protected save(): void {
    if (this._Saving()) return;
    if (this._Form.invalid) {
      this._Form.markAllAsTouched();
      this._Notify.error(UI_CONFIG.toasts.validationError, undefined, 6);
      return;
    }

    this._Saving.set(true);
    const today = new Date().toISOString().slice(0, 10);
    this._Projects.create(toNewProject(this._Form.getRawValue(), today)).subscribe({
      next: () => {
        this._Notify.success(UI_CONFIG.toasts.projectCreated);
        this._Popup().close();
      },
      error: () => {
        this._Saving.set(false);
        this._Notify.error(UI_CONFIG.toasts.projectSaveError, undefined, 6);
      },
    });
  }
}
