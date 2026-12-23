import { DatePipe } from '@angular/common';
import { Component, input, output } from '@angular/core';
import { CollapsibleSection } from '../../../../components/collapsible-section/collapsible-section';
import { Popup } from '../../../../components/popup/popup';
import { StatusBadge } from '../../../../components/smart-table/status-badge';
import { Project } from '../../../../services/task.model';

@Component({
  selector: 'app-project-view-dialog',
  imports: [DatePipe, Popup, CollapsibleSection, StatusBadge],
  template: `
    <app-popup [title]="project().projectName" width="40rem" (closed)="closed.emit()" #popup>
      <div class="summary">
        <app-status-badge [status]="project().projectStatus" />
        <span class="priority">{{ project().projectPriority }} priority</span>
      </div>

      <app-collapsible-section title="Project details">
        <dl class="facts">
          <dt>Description</dt>
          <dd>{{ project().projectDescription || 'No description yet.' }}</dd>
          <dt>Participants</dt>
          <dd>{{ project().projectParticipants.join(', ') }}</dd>
          <dt>Created</dt>
          <dd>{{ project().projectDetails.projectCreatedDate | date: 'mediumDate' }}</dd>
          <dt>Due</dt>
          <dd>{{ project().projectDetails.projectDueDate | date: 'mediumDate' }}</dd>
        </dl>
      </app-collapsible-section>

      <div popup-footer class="dialog-actions">
        <button type="button" class="btn btn-danger" (click)="deleteRequested.emit()">Delete</button>
        <button type="button" class="btn btn-secondary" (click)="popup.close()">Close</button>
        <button type="button" class="btn btn-primary" (click)="editRequested.emit()">Edit project</button>
      </div>
    </app-popup>
  `,
  styleUrl: '../../../tasks/dialogs/view/task-view-dialog.css',
})
export class ProjectViewDialog {
  project = input.required<Project>();
  closed = output<void>();
  editRequested = output<void>();
  deleteRequested = output<void>();
}
