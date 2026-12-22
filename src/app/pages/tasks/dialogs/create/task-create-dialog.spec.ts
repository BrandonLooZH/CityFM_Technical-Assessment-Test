import { TestBed } from '@angular/core/testing';
import { environment } from '../../../../services/environment';
import { NotificationService } from '../../../../components/notification/Service/notification.service';
import { http, provideTestHttp, submitForm, typeInto } from '../dialog-test-utils';
import { TaskCreateDialog } from './task-create-dialog';

describe('TaskCreateDialog', () => {
  async function setup() {
    TestBed.configureTestingModule({ providers: provideTestHttp() });
    const fixture = TestBed.createComponent(TaskCreateDialog);
    const closed = vi.fn();
    fixture.componentInstance.closed.subscribe(closed);
    await fixture.whenStable();
    const el = fixture.nativeElement as HTMLElement;
    const next = async () => {
      submitForm(el, 'create-task-form');
      fixture.detectChanges();
      await fixture.whenStable();
    };
    return { fixture, el, next, closed, notes: TestBed.inject(NotificationService) };
  }

  it('will not leave step 1 with empty fields, and says why', async () => {
    const { el, next, notes } = await setup();
    await next();

    expect(el.textContent).toContain('Task Name is required.');
    expect(el.querySelector('[aria-current=step]')!.textContent).toContain('Task Information');
    expect(notes.notifications()[0]).toMatchObject({ message: 'Please fix validation errors', type: 'error' });
  });

  it('walks through the steps, shows a review, and creates the task', async () => {
    const { el, next, closed, notes } = await setup();

    typeInto(el, 'Task Name', 'Write README');
    typeInto(el, 'Description', 'Explain how to run it');
    typeInto(el, 'Due Date', '2026-12-24');
    await next();
    expect(el.querySelector('[aria-current=step]')!.textContent).toContain('Assignment Details');

    typeInto(el, 'Assigned To', 'Brandon');
    typeInto(el, 'Priority', 'High');
    await next();
    expect(el.querySelector('[aria-current=step]')!.textContent).toContain('Review');
    expect(el.querySelector('.review')!.textContent).toContain('Write README');
    expect(el.querySelector('.review')!.textContent).toContain('Brandon');

    await next();
    const request = http().expectOne(`${environment.apiUrl}/tasks`);
    expect(request.request.body).toMatchObject({
      name: 'Write README',
      assignedTo: 'Brandon',
      priority: 'High',
      status: 'To Do',
      details: { dueDate: '2026-12-24' },
    });
    request.flush({ ...request.request.body, id: 3 });

    expect(notes.notifications().at(-1)).toMatchObject({ message: 'Task created successfully', type: 'success' });
    expect(closed).toHaveBeenCalled();
  });

  it('stays open and shows an error toast when saving fails', async () => {
    const { el, next, closed, notes } = await setup();
    typeInto(el, 'Task Name', 'Write README');
    typeInto(el, 'Description', 'Explain how to run it');
    typeInto(el, 'Due Date', '2026-12-24');
    await next();
    typeInto(el, 'Assigned To', 'Brandon');
    await next();
    await next();

    http().expectOne(`${environment.apiUrl}/tasks`).flush('x', { status: 500, statusText: 'Error' });
    expect(notes.notifications().at(-1)).toMatchObject({ type: 'error' });
    expect(closed).not.toHaveBeenCalled();
  });
});
