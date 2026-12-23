import { FormControl, FormGroup, ValidatorFn, Validators } from '@angular/forms';
import { NewTask, Task, TaskPriority, TaskStatus } from './task.model';

export const TASK_STATUSES: readonly TaskStatus[] = ['To Do', 'In Progress', 'Completed'];
export const TASK_PRIORITIES: readonly TaskPriority[] = ['Low', 'Medium', 'High'];

export interface TaskFormValue {
  belongsTo: string;
  name: string;
  description: string;
  dueDate: string;
  notes: string;
  assignedTo: string;
  priority: string;
  status: string;
}

export interface SelectOption {
  value: string;
  label: string;
}

export interface FormFieldSchema<K extends string = string> {
  name: K;
  label: string;
  type: 'text' | 'textarea' | 'select' | 'date';
  required: boolean;
  minLength?: number;
  /** Fixed choices. Fields whose choices come from data (like projects) get them passed in instead. */
  options?: readonly string[];
  /** First, unselectable entry of a select that starts empty */
  placeholder?: string;
  /** Wizard step the field belongs to (0 = Task Information, 1 = Assignment Details) */
  step?: number;
}

/** Same shape as the sample `formSchema`, extended with the fields needed to edit a task. */
export const TASK_FORM_FIELDS: readonly FormFieldSchema<keyof TaskFormValue>[] = [
  { name: 'name', label: 'Task Name', type: 'text', required: true, minLength: 3, step: 0 },
  { name: 'description', label: 'Description', type: 'textarea', required: true, minLength: 5, step: 0 },
  { name: 'dueDate', label: 'Due Date', type: 'date', required: true, step: 0 },
  { name: 'notes', label: 'Notes', type: 'textarea', required: false, step: 0 },
  {
    name: 'belongsTo',
    label: 'Belongs To Project',
    type: 'select',
    required: true,
    placeholder: 'Select a project',
    step: 1,
  },
  {
    name: 'assignedTo',
    label: 'Assigned To',
    type: 'select',
    required: true,
    placeholder: 'Select a person',
    step: 1,
  },
  { name: 'priority', label: 'Priority', type: 'select', required: true, options: TASK_PRIORITIES, step: 1 },
  { name: 'status', label: 'Status', type: 'select', required: true, options: TASK_STATUSES, step: 1 },
];

export type TaskForm = FormGroup<Record<keyof TaskFormValue, FormControl<string>>>;

export function buildTaskForm(task?: Task): TaskForm {
  const initial: TaskFormValue = task
    ? {
        belongsTo: String(task.belongsTo),
        name: task.name,
        description: task.description,
        dueDate: task.details.dueDate,
        notes: task.details.notes,
        assignedTo: task.assignedTo,
        priority: task.priority,
        status: task.status,
      }
    : {
        belongsTo: '',
        name: '',
        description: '',
        dueDate: '',
        notes: '',
        assignedTo: '',
        priority: 'Medium',
        status: 'To Do',
      };

  const controls = {} as Record<keyof TaskFormValue, FormControl<string>>;
  for (const field of TASK_FORM_FIELDS) {
    const validators: ValidatorFn[] = [];
    if (field.required) validators.push(Validators.required);
    if (field.minLength) validators.push(Validators.minLength(field.minLength));
    controls[field.name] = new FormControl(initial[field.name], { nonNullable: true, validators });
  }
  return new FormGroup(controls);
}

export function toNewTask(value: TaskFormValue, createdDate: string): NewTask {
  return {
    belongsTo: Number(value.belongsTo),
    name: value.name.trim(),
    description: value.description.trim(),
    assignedTo: value.assignedTo.trim(),
    priority: value.priority as TaskPriority,
    status: value.status as TaskStatus,
    imageUrl: 'task-placeholder.svg',
    details: { createdDate, dueDate: value.dueDate, notes: value.notes.trim() },
  };
}

export function applyFormToTask(task: Task, value: TaskFormValue): Task {
  const { details, ...rest } = toNewTask(value, task.details.createdDate);
  return { ...task, ...rest, imageUrl: task.imageUrl, details };
}
