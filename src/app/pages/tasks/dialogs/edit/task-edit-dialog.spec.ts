import { TestBed } from '@angular/core/testing';
import { environment } from '../../../../services/environment';
import { MOCK_DB } from '../../../../services/mock-db';
import { NotificationService } from '../../../../components/notification/Service/notification.service';
import { http, provideTestHttp, submitForm, typeInto } from '../dialog-test-utils';
import { TaskEditDialog } from './task-edit-dialog';

describe('TaskEditDialog', () => {
  async function setup() {
    TestBed.configureTestingModule({ providers: provideTestHttp() });
    const fixture = TestBed.createComponent(TaskEditDialog);
    fixture.componentRef.setInput('task', MOCK_DB.tasks[0]);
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
      status: 'Completed',
      name: 'Design Login Screen',
      details: { createdDate: '2026-03-01' },
    });
    request.flush(request.request.body);

    expect(TestBed.inject(NotificationService).notifications().at(-1)!.message).toBe('Task updated successfully');
    expect(closed).toHaveBeenCalled();
  });
});
