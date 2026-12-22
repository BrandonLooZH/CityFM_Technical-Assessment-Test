import { DatePipe } from '@angular/common';
import { Component, computed, inject, input, output } from '@angular/core';
import { CollapsibleSection } from '../../../../components/collapsible-section/collapsible-section';
import { Popup } from '../../../../components/popup/popup';
import { StatusBadge } from '../../../../components/smart-table/status-badge';
import { Task } from '../../../../services/task.model';
import { ProjectService } from '../../../../services/project.service';

@Component({
  selector: 'app-task-view-dialog',
  imports: [DatePipe, Popup, CollapsibleSection, StatusBadge],
  templateUrl: './task-view-dialog.html',
  styleUrl: './task-view-dialog.css',
})
export class TaskViewDialog {
  private _Projects = inject(ProjectService);

  task = input.required<Task>();
  protected _ProjectName = computed(() => this._Projects.nameOf(this.task().belongsTo));
  closed = output<void>();
  editRequested = output<void>();
}
