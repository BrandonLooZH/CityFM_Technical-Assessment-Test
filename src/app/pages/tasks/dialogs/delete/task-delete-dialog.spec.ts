import { TestBed } from '@angular/core/testing';
import { environment } from '../../../../services/environment';
import { MOCK_DB } from '../../../../services/mock-db';
import { NotificationService } from '../../../../components/notification/Service/notification.service';
import { http, provideTestHttp } from '../dialog-test-utils';
import { TaskDeleteDialog } from './task-delete-dialog';

describe('TaskDeleteDialog', () => {
  async function setup() {
    TestBed.configureTestingModule({ providers: provideTestHttp() });
    const fixture = TestBed.createComponent(TaskDeleteDialog);
    fixture.componentRef.setInput('task', MOCK_DB.tasks[1]);
    const closed = vi.fn();
    fixture.componentInstance.closed.subscribe(closed);
    await fixture.whenStable();
    return { fixture, el: fixture.nativeElement as HTMLElement, closed };
  }

  it('asks first and names the task', async () => {
    const { el } = await setup();
    expect(el.textContent).toContain('Implement Task Table');
    http().expectNone(`${environment.apiUrl}/tasks/2`);
  });

  it('deletes after confirming', async () => {
    const { el, closed } = await setup();
    el.querySelector<HTMLButtonElement>('.btn-danger')!.click();

    const request = http().expectOne(`${environment.apiUrl}/tasks/2`);
    expect(request.request.method).toBe('DELETE');
    request.flush(null);

    expect(TestBed.inject(NotificationService).notifications().at(-1)!.message).toBe('Task deleted');
    expect(closed).toHaveBeenCalled();
  });

  it('cancel closes without deleting', async () => {
    const { el, closed } = await setup();
    el.querySelector<HTMLButtonElement>('.btn-secondary')!.click();
    expect(closed).toHaveBeenCalled();
    http().expectNone(`${environment.apiUrl}/tasks/2`);
  });
});
