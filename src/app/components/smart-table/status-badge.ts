import { Component, computed, input } from '@angular/core';
import { TaskStatus } from '../../services/task.model';

@Component({
  selector: 'app-status-badge',
  template: `<span class="badge" [class]="'badge ' + _Tone()">{{ status() }}</span>`,
  styles: `
    .badge {
      display: inline-block;
      padding: 0.125rem 0.75rem;
      font-size: 0.8125rem;
      font-weight: 600;
      white-space: nowrap;
      border-radius: 999px;
      border: 1px solid currentColor;
    }
    .todo {
      color: var(--color-text-secondary);
    }
    .progress {
      color: var(--color-warning);
    }
    .done {
      color: var(--color-success);
    }
  `,
})
export class StatusBadge {
  status = input.required<TaskStatus>();

  protected _Tone = computed(() => {
    switch (this.status()) {
      case 'Completed':
        return 'done';
      case 'In Progress':
        return 'progress';
      default:
        return 'todo';
    }
  });
}
