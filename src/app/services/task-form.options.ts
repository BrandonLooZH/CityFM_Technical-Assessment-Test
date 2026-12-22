import { DestroyRef, Injector, Signal, computed } from '@angular/core';
import { takeUntilDestroyed, toSignal } from '@angular/core/rxjs-interop';
import { SelectOption, TaskForm } from './task-form.model';
import { Project } from './task.model';

/**
 * Choices for the data-driven selects: every project, and the participants of the chosen project
 * for "Assigned To". Picking another project clears an assignee who isn't on it.
 */
export function taskFormOptions(
  form: TaskForm,
  projects: Signal<Project[]>,
  injector: Injector,
): Signal<Record<string, SelectOption[]>> {
  const { belongsTo, assignedTo } = form.controls;
  const projectId = toSignal(belongsTo.valueChanges, { initialValue: belongsTo.value, injector });
  const assignee = toSignal(assignedTo.valueChanges, { initialValue: assignedTo.value, injector });

  const participants = computed(
    () => projects().find((p) => String(p.projectId) === projectId())?.projectParticipants ?? [],
  );

  belongsTo.valueChanges
    .pipe(takeUntilDestroyed(injector.get(DestroyRef)))
    .subscribe(() => {
      if (!participants().includes(assignedTo.value)) assignedTo.setValue('');
    });

  return computed(() => {
    const people = [...participants()];
    // an assignee saved before the project's list changed stays visible instead of vanishing
    if (assignee() && !people.includes(assignee())) people.push(assignee());

    return {
      belongsTo: projects().map((p) => ({ value: String(p.projectId), label: p.projectName })),
      assignedTo: people.map((name) => ({ value: name, label: name })),
    };
  });
}
