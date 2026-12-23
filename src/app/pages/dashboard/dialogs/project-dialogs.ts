import { Component, inject } from '@angular/core';
import { ProjectCreateDialog } from './create/project-create-dialog';
import { ProjectDeleteDialog } from './delete/project-delete-dialog';
import { ProjectEditDialog } from './edit/project-edit-dialog';
import { ProjectDialogService } from './project-dialog.service';
import { ProjectViewDialog } from './view/project-view-dialog';

/** Place once in the layout: shows whichever project dialog ProjectDialogService has open. */
@Component({
  selector: 'app-project-dialogs',
  imports: [ProjectCreateDialog, ProjectViewDialog, ProjectEditDialog, ProjectDeleteDialog],
  template: `
    @switch (_Dialogs.mode()) {
      @case ('create') {
        <app-project-create-dialog (closed)="_Dialogs.close()" />
      }
      @case ('view') {
        @if (_Dialogs.project(); as project) {
          <app-project-view-dialog
            [project]="project"
            (closed)="_Dialogs.close()"
            (editRequested)="_Dialogs.open('edit', project)"
            (deleteRequested)="_Dialogs.open('delete', project)"
          />
        }
      }
      @case ('edit') {
        @if (_Dialogs.project(); as project) {
          <app-project-edit-dialog [project]="project" (closed)="_Dialogs.close()" />
        }
      }
      @case ('delete') {
        @if (_Dialogs.project(); as project) {
          <app-project-delete-dialog [project]="project" (closed)="_Dialogs.close()" />
        }
      }
    }
  `,
})
export class ProjectDialogs {
  protected _Dialogs = inject(ProjectDialogService);
}
