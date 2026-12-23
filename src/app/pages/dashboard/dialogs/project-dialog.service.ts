import { Injectable } from '@angular/core';
import { DialogState } from '../../../services/dialog-state';
import { Project } from '../../../services/task.model';

/** Which project dialog is open. */
@Injectable({ providedIn: 'root' })
export class ProjectDialogService extends DialogState<Project> {
  readonly project = this.item;
}
