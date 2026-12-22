import { Component, OnInit, TemplateRef, computed, inject, viewChild } from '@angular/core';
import { SmartTableDefault } from '../../components/smart-table/smart-table-default/smart-table-default';
import { C_DisplayField, C_SmartTableButton } from '../../components/smart-table/smart-table.model';
import { StatusBadge } from '../../components/smart-table/status-badge';
import { TaskRowActions } from '../../components/task-row-actions/task-row-actions';
import { ProjectService } from '../../services/project.service';
import { TaskService } from '../../services/task.service';
import { TaskDialogService } from './dialogs/task-dialog.service';

@Component({
  selector: 'app-tasks',
  imports: [SmartTableDefault, StatusBadge, TaskRowActions],
  templateUrl: './tasks.html',
  styleUrl: './tasks.css',
})
export class Tasks implements OnInit {
  protected _TaskService = inject(TaskService);
  private _Projects = inject(ProjectService);
  private _Dialogs = inject(TaskDialogService);

  private _StatusCell = viewChild.required<TemplateRef<unknown>>('statusCell');
  private _ActionsCell = viewChild.required<TemplateRef<unknown>>('actionsCell');

  protected readonly _Buttons = [
    new C_SmartTableButton('New Task', () => this._Dialogs.open('create')),
  ];

  // each row carries its project's name so the column can be sorted and filtered
  protected _Rows = computed(() =>
    this._TaskService
      .tasks()
      .map((t) => ({ ...t, projectName: this._Projects.nameOf(t.belongsTo) })),
  );

  protected _Columns = computed(() => [
    new C_DisplayField('Task Name', 'name'),
    new C_DisplayField('Project', 'projectName'),
    new C_DisplayField('Status', 'status', this._StatusCell()),
    new C_DisplayField('Assigned To', 'assignedTo'),
    new C_DisplayField('Priority', 'priority'),
    new C_DisplayField('Due', 'details.dueDate'),
    new C_DisplayField('Action', '', this._ActionsCell()),
  ]);

  ngOnInit(): void {
    this._Projects.load();
    this._TaskService.load();
  }
}
