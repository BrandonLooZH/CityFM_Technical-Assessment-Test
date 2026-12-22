import { DatePipe } from '@angular/common';
import { Component, input, output } from '@angular/core';
// import { CollapsibleSection } from '../../../components/collapsible-section/collapsible-section';
import { Popup } from '../../../../components/popup/popup';
import { StatusBadge } from '../../../../components/smart-table/status-badge';
import { Task } from '../../../../services/task.model';

@Component({
  selector: 'app-task-view-dialog',
  // imports: [DatePipe, Popup, CollapsibleSection, StatusBadge],
  imports: [DatePipe, Popup, StatusBadge],
  templateUrl: './task-view-dialog.html',
  styleUrl: './task-view-dialog.css',
})
export class TaskViewDialog {
  task = input.required<Task>();
  closed = output<void>();
  editRequested = output<void>();
}
