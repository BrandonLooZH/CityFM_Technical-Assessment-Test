import { Component, OnInit, TemplateRef, computed, inject, viewChild } from '@angular/core';
import { RouterLink } from '@angular/router';
import { SmartTableDefault } from '../../components/smart-table/smart-table-default/smart-table-default';
import { C_DisplayField } from '../../components/smart-table/smart-table.model';
import { StatusBadge } from '../../components/smart-table/status-badge'; 
import { TaskService } from '../../services/task.service';

@Component({
  selector: 'app-tasks',
  imports: [RouterLink, SmartTableDefault, StatusBadge],
  templateUrl: './tasks.html',
  styleUrl: './tasks.css',
})
export class Tasks implements OnInit {
  protected _TaskService = inject(TaskService);

  private _StatusCell = viewChild.required<TemplateRef<unknown>>('statusCell');
  private _ActionsCell = viewChild.required<TemplateRef<unknown>>('actionsCell');

  protected _Columns = computed(() => [
    new C_DisplayField('Task Name', 'name'),
    new C_DisplayField('Status', 'status', this._StatusCell()),
    new C_DisplayField('Assigned To', 'assignedTo'),
    new C_DisplayField('Priority', 'priority'),
    new C_DisplayField('Due', 'details.dueDate'),
    new C_DisplayField('Action', '', this._ActionsCell()),
  ]);

  ngOnInit(): void {
    this._TaskService.load();
  }
}
