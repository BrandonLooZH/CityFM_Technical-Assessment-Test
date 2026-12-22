import { TestBed } from '@angular/core/testing';
import { MOCK_DB } from '../../../../services/mock-db';
import { environment } from '../../../../services/environment';
import { NotificationService } from '../../../../components/notification/Service/notification.service';
import { http, loadProjects, optionTexts, provideTestHttp, submitForm, typeInto } from '../dialog-test-utils';
import { TaskCreateDialog } from './task-create-dialog';

describe('TaskCreateDialog', () => {
  async function setup(projects = MOCK_DB.projects) {
    TestBed.configureTestingModule({ providers: provideTestHttp() });
    loadProjects(projects);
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
    const { fixture, el, next, closed, notes } = await setup();

    typeInto(el, 'Task Name', 'Write README');
    typeInto(el, 'Description', 'Explain how to run it');
    typeInto(el, 'Due Date', '2026-12-24');
    await next();
    expect(el.querySelector('[aria-current=step]')!.textContent).toContain('Assignment Details');

    typeInto(el, 'Belongs To Project', '1');
    fixture.detectChanges(); // the person list appears once a project is chosen
    typeInto(el, 'Assigned To', 'Andrew');
    typeInto(el, 'Priority', 'High');
    await next();
    expect(el.querySelector('[aria-current=step]')!.textContent).toContain('Review');
    expect(el.querySelector('.review')!.textContent).toContain('Write README');
    expect(el.querySelector('.review')!.textContent).toContain('Andrew');
    expect(el.querySelector('.review')!.textContent).toContain('City FM Technical Assessment Test');

    await next();
    const request = http().expectOne(`${environment.apiUrl}/tasks`);
    expect(request.request.body).toMatchObject({
      name: 'Write README',
      belongsTo: 1,
      assignedTo: 'Andrew',
      priority: 'High',
      status: 'To Do',
      details: { dueDate: '2026-12-24' },
    });
    request.flush({ ...request.request.body, id: 3 });

    expect(notes.notifications().at(-1)).toMatchObject({ message: 'Task created successfully', type: 'success' });
    expect(closed).toHaveBeenCalled();
  });

  it('stays open and shows an error toast when saving fails', async () => {
    const { fixture, el, next, closed, notes } = await setup();
    typeInto(el, 'Task Name', 'Write README');
    typeInto(el, 'Description', 'Explain how to run it');
    typeInto(el, 'Due Date', '2026-12-24');
    await next();
    typeInto(el, 'Belongs To Project', '1');
    fixture.detectChanges(); // the person list appears once a project is chosen
    typeInto(el, 'Assigned To', 'Andrew');
    await next();
    await next();

    http().expectOne(`${environment.apiUrl}/tasks`).flush('x', { status: 500, statusText: 'Error' });
    expect(notes.notifications().at(-1)).toMatchObject({ type: 'error' });
    expect(closed).not.toHaveBeenCalled();
  });

  it('will not leave step 2 without a project', async () => {
    const { el, next } = await setup();
    typeInto(el, 'Task Name', 'Write README');
    typeInto(el, 'Description', 'Explain how to run it');
    typeInto(el, 'Due Date', '2026-12-24');
    await next();
    typeInto(el, 'Assigned To', 'Andrew');
    await next();

    expect(el.textContent).toContain('Belongs To Project is required.');
    expect(el.querySelector('[aria-current=step]')!.textContent).toContain('Assignment Details');
  });

  describe('Assigned To', () => {
    const other = {
      ...MOCK_DB.projects[0],
      projectId: 2,
      projectName: 'Other project',
      projectParticipants: ['Zed'],
    };

    async function onAssignmentStep(projects = [MOCK_DB.projects[0], other]) {
      const ctx = await setup(projects);
      typeInto(ctx.el, 'Task Name', 'Write README');
      typeInto(ctx.el, 'Description', 'Explain how to run it');
      typeInto(ctx.el, 'Due Date', '2026-12-24');
      await ctx.next();
      return ctx;
    }

    it('has no people until a project is chosen, then lists that project\'s participants', async () => {
      const { fixture, el } = await onAssignmentStep();
      expect(optionTexts(el, 'Assigned To')).toEqual(['Select a person']);

      typeInto(el, 'Belongs To Project', '1');
      fixture.detectChanges();
      expect(optionTexts(el, 'Assigned To')).toEqual(['Select a person', 'Andrew', 'Biyonce', 'Cassandra']);
    });

    it('clears the person when the project changes to one they are not on', async () => {
      const { fixture, el } = await onAssignmentStep();
      typeInto(el, 'Belongs To Project', '1');
      fixture.detectChanges();
      typeInto(el, 'Assigned To', 'Biyonce');
      expect(el.querySelector<HTMLSelectElement>('select[id$=assignedTo]')!.value).toBe('Biyonce');

      typeInto(el, 'Belongs To Project', '2');
      fixture.detectChanges();
      expect(el.querySelector<HTMLSelectElement>('select[id$=assignedTo]')!.value).toBe('');
      expect(optionTexts(el, 'Assigned To')).toEqual(['Select a person', 'Zed']);
    });
  });
});
