import { TestBed } from '@angular/core/testing';
import { environment } from '../../../../services/environment';
import { MOCK_DB } from '../../../../services/mock-db';
import { NotificationService } from '../../../../components/notification/Service/notification.service';
import { http, loadProjects, optionTexts, provideTestHttp, submitForm, typeInto } from '../dialog-test-utils';
import { TaskEditDialog } from './task-edit-dialog';

describe('TaskEditDialog', () => {
  async function setup(task = MOCK_DB.tasks[0]) {
    TestBed.configureTestingModule({ providers: provideTestHttp() });
    loadProjects();
    const fixture = TestBed.createComponent(TaskEditDialog);
    fixture.componentRef.setInput('task', task);
    const closed = vi.fn();
    fixture.componentInstance.closed.subscribe(closed);
    await fixture.whenStable();
    return { fixture, el: fixture.nativeElement as HTMLElement, closed };
  }

  it('starts filled with the task', async () => {
    const { el } = await setup();
    const name = el.querySelector<HTMLInputElement>('input[type=text]')!;
    expect(name.value).toBe('Design Login Screen');
  });

  it('blocks saving an invalid task', async () => {
    const { fixture, el } = await setup();
    typeInto(el, 'Task Name', 'ab');
    submitForm(el, 'edit-task-form');
    fixture.detectChanges();
    expect(el.textContent).toContain('at least 3 characters');
    http().expectNone(`${environment.apiUrl}/tasks/1`);
  });

  it('saves the changes, keeps the rest of the task, and shows a toast', async () => {
    const { fixture, el, closed } = await setup();
    typeInto(el, 'Status', 'Completed');
    submitForm(el, 'edit-task-form');
    await fixture.whenStable();

    const request = http().expectOne(`${environment.apiUrl}/tasks/1`);
    expect(request.request.method).toBe('PUT');
    expect(request.request.body).toMatchObject({
      id: 1,
      belongsTo: 1,
      status: 'Completed',
      name: 'Design Login Screen',
      details: { createdDate: '2026-03-01' },
    });
    request.flush(request.request.body);

    expect(TestBed.inject(NotificationService).notifications().at(-1)!.message).toBe('Task updated successfully');
    expect(closed).toHaveBeenCalled();
  });

  it('offers the project participants and keeps the current person selected', async () => {
    const { el } = await setup();
    expect(optionTexts(el, 'Assigned To')).toEqual(['Select a person', 'Andrew', 'Biyonce', 'Cassandra']);
    expect(el.querySelector<HTMLSelectElement>('select[id$=assignedTo]')!.value).toBe('Andrew');
  });

  it('still shows someone who is no longer on the project', async () => {
    const { el } = await setup({ ...MOCK_DB.tasks[0], assignedTo: 'Former Member' });
    expect(optionTexts(el, 'Assigned To')).toContain('Former Member');
    expect(el.querySelector<HTMLSelectElement>('select[id$=assignedTo]')!.value).toBe('Former Member');
  });
});
