import { FormControl, FormGroup, Validators } from '@angular/forms';
import { FormFieldSchema, TASK_PRIORITIES, TASK_STATUSES } from './task-form.model';
import { NewProject, Project, TaskPriority, TaskStatus } from './task.model';

export const PROJECT_FORM_FIELDS: readonly FormFieldSchema[] = [
  { name: 'name', label: 'Project Name', type: 'text', required: true, minLength: 3 },
  { name: 'description', label: 'Description', type: 'textarea', required: false },
  { name: 'participants', label: 'Participants (comma separated)', type: 'text', required: true },
  { name: 'dueDate', label: 'Due Date', type: 'date', required: true },
  { name: 'priority', label: 'Priority', type: 'select', required: true, options: TASK_PRIORITIES },
  { name: 'status', label: 'Status', type: 'select', required: true, options: TASK_STATUSES },
];

export function buildProjectForm(project?: Project) {
  const control = (value: string, ...validators: typeof Validators.required[]) =>
    new FormControl(value, { nonNullable: true, validators });
  return new FormGroup({
    name: control(project?.projectName ?? '', Validators.required, Validators.minLength(3)),
    description: control(project?.projectDescription ?? ''),
    participants: control(
      project?.projectParticipants.join(', ') ?? '',
      Validators.required,
      Validators.pattern(/.*[^,\s].*/),
    ),
    dueDate: control(project?.projectDetails.projectDueDate ?? '', Validators.required),
    priority: control(project?.projectPriority ?? 'Medium', Validators.required),
    status: control(project?.projectStatus ?? 'To Do', Validators.required),
  });
}

export type ProjectForm = ReturnType<typeof buildProjectForm>;

export function toNewProject(
  value: ReturnType<ProjectForm['getRawValue']>,
  createdDate: string,
): NewProject {
  const names = value.participants.split(',').map((n) => n.trim()).filter(Boolean);
  return {
    projectName: value.name.trim(),
    projectDescription: value.description.trim(),
    projectParticipants: [...new Set(names)],
    projectPriority: value.priority as TaskPriority,
    projectStatus: value.status as TaskStatus,
    projectDetails: { projectCreatedDate: createdDate, projectDueDate: value.dueDate },
  };
}
