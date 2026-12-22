import { Component, OnInit, TemplateRef, computed, inject, viewChild } from '@angular/core';
import { Router } from '@angular/router';
import { MetricBlock } from '../../components/metric-block/metric-block/metric-block';
import {
  C_MetricBlockDetails,
  C_MetricBlockValue_Listed,
  C_MetricBlockValue_Summarized,
  E_MetricBlockType,
} from '../../components/metric-block/metric-block.models';
import { SmartTableDefault } from '../../components/smart-table/smart-table-default/smart-table-default';
import { C_DisplayField, C_SmartTableButton } from '../../components/smart-table/smart-table.model';
import { StatusBadge } from '../../components/smart-table/status-badge';
import { TaskRowActions } from '../../components/task-row-actions/task-row-actions';
import { ProjectService } from '../../services/project.service';
import { TaskService } from '../../services/task.service';

const STATUS_COLOR = {
  'To Do': 'var(--color-text-secondary)',
  'In Progress': 'var(--color-warning)',
  Completed: 'var(--color-success)',
} as const;

@Component({
  selector: 'app-dashboard',
  imports: [MetricBlock, SmartTableDefault, StatusBadge, TaskRowActions],
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.css',
})
export class Dashboard implements OnInit {
  protected _TaskService = inject(TaskService);
  private _Projects = inject(ProjectService);
  private _Router = inject(Router);

  private _StatusCell = viewChild.required<TemplateRef<unknown>>('statusCell');
  private _ActionsCell = viewChild.required<TemplateRef<unknown>>('actionsCell');

  protected readonly _Buttons = [
    new C_SmartTableButton('All tasks', () => this._Router.navigate(['/tasks'])),
  ];

  /** Today as YYYY-MM-DD, the same format as the task due dates */
  private _Today(): string {
    return new Date().toISOString().slice(0, 10);
  }

  private _Stats = computed(() => {
    const tasks = this._TaskService.tasks();
    const today = this._Today();
    return {
      total: tasks.length,
      todo: tasks.filter((t) => t.status === 'To Do').length,
      inProgress: tasks.filter((t) => t.status === 'In Progress').length,
      completed: tasks.filter((t) => t.status === 'Completed').length,
      overdue: tasks.filter((t) => t.status !== 'Completed' && t.details.dueDate < today).length,
    };
  });

  /** Open tasks, soonest due first. Overdue ones come first. */
  protected _NextDue = computed(() =>
    this._TaskService
      .tasks()
      .filter((t) => t.status !== 'Completed')
      .sort((a, b) => a.details.dueDate.localeCompare(b.details.dueDate))
      .map((t) => ({ ...t, projectName: this._Projects.nameOf(t.belongsTo) })),
  );

  protected _Blocks = computed(() => {
    const stats = this._Stats();
    const goToTasks = () => this._Router.navigate(['/tasks']);

    const count = (title: string, value: number, icon: string, color: string, onClick?: () => void) =>
      new C_MetricBlockDetails(
        {
          _Title: title,
          _Value: new C_MetricBlockValue_Summarized(String(value), { _DisplayTextSize: '2rem' }),
          _MetricBlockType: E_MetricBlockType.summarizedMetricBlock,
        },
        { _ColSpan: 2, _Icon: icon, _ShowIcon: true, _IconBackgroundColor: color, _OnClick: onClick },
      );

    const projects = this._Projects.projects().map((project) => {
      const tasks = this._TaskService.tasks().filter((t) => t.belongsTo === project.projectId);
      const done = tasks.filter((t) => t.status === 'Completed').length;
      const due = new Date(`${project.projectDetails.projectDueDate}T00:00`).toLocaleDateString(
        undefined,
        { day: 'numeric', month: 'short', year: 'numeric' },
      );
      return new C_MetricBlockValue_Listed(project.projectName, {
        _SubLabel: `${tasks.length} ${tasks.length === 1 ? 'task' : 'tasks'} · ${done} done · due ${due}`,
        _IconColor: STATUS_COLOR[project.projectStatus],
      });
    });

    return [
      count('Total tasks', stats.total, '#', 'var(--color-accent)', goToTasks),
      count('To Do', stats.todo, '○', 'var(--color-text-secondary)'),
      count('In Progress', stats.inProgress, '◐', 'var(--color-warning)'),
      count('Completed', stats.completed, '✓', 'var(--color-success)'),
      count('Overdue', stats.overdue, '!', 'var(--color-error)'),
      new C_MetricBlockDetails(
        {
          _Title: 'Projects',
          _Value: projects,
          _MetricBlockType: E_MetricBlockType.listedMetricBlock,
        },
        { _ColSpan: 4 },
      ),
    ];
  });

  protected _Columns = computed(() => [
    new C_DisplayField('Task Name', 'name'),
    new C_DisplayField('Project', 'projectName'),
    new C_DisplayField('Status', 'status', this._StatusCell()),
    new C_DisplayField('Due', 'details.dueDate'),
    new C_DisplayField('Action', '', this._ActionsCell()),
  ]);

  ngOnInit(): void {
    this._Projects.load();
    this._TaskService.load();
  }
}
