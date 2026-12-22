import { TestBed } from '@angular/core/testing';
import { TASK_FORM_FIELDS, buildTaskForm } from '../../services/task-form.model';
import { DynamicFields } from './dynamic-fields';

describe('DynamicFields', () => {
  async function setup() {
    const fixture = TestBed.createComponent(DynamicFields);
    const form = buildTaskForm();
    fixture.componentRef.setInput('form', form);
    fixture.componentRef.setInput('fields', TASK_FORM_FIELDS.filter((f) => f.step === 0));
    await fixture.whenStable();
    return { fixture, form, el: fixture.nativeElement as HTMLElement };
  }

  it('renders a labelled control for each field', async () => {
    const { el } = await setup();
    expect(Array.from(el.querySelectorAll('label')).map((l) => l.textContent!.trim())).toEqual([
      'Task Name',
      'Description',
      'Due Date',
      'Notes',
    ]);
    expect(el.querySelector('label')!.getAttribute('for')).toBe(el.querySelector('input')!.id);
  });

  it('shows no error until a field is touched, then a required message', async () => {
    const { fixture, form, el } = await setup();
    expect(el.querySelector('.field-error')).toBeNull();

    form.controls.name.markAsTouched();
    await fixture.whenStable();
    fixture.detectChanges();
    expect(el.querySelector('.field-error')!.textContent).toContain('Task Name is required.');
  });

  it('shows the minimum length message', async () => {
    const { fixture, form, el } = await setup();
    form.controls.name.setValue('ab');
    form.controls.name.markAsTouched();
    fixture.detectChanges();
    expect(el.querySelector('.field-error')!.textContent).toContain('at least 3 characters');
  });
});
