import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { environment } from '../../services/environment';
import { MOCK_DB } from '../../services/mock-db';
import { TaskDialogService } from './dialogs/task-dialog.service';
import { Tasks } from './tasks';

const TASKS_URL = `${environment.apiUrl}/tasks`;
const PROJECTS_URL = `${environment.apiUrl}/projects`;

describe('Tasks page', () => {
  async function setup() {
    TestBed.configureTestingModule({ providers: [provideHttpClient(), provideHttpClientTesting()] });
    const fixture = TestBed.createComponent(Tasks);
    await fixture.whenStable();
    const el = fixture.nativeElement as HTMLElement;
    const http = TestBed.inject(HttpTestingController);
    const loaded = async () => {
      http.expectOne(PROJECTS_URL).flush(MOCK_DB.projects);
      http.expectOne(TASKS_URL).flush(MOCK_DB.tasks);
      await fixture.whenStable();
    };
    const click = async (text: string, scope: ParentNode = el) => {
      Array.from(scope.querySelectorAll<HTMLButtonElement>('button')).find((b) => b.textContent!.trim() === text)!.click();
      await fixture.whenStable();
    };
    return { fixture, el, http, loaded, click };
  }

  it('shows a loading message, then the tasks', async () => {
    const { el, loaded } = await setup();
    expect(el.textContent).toContain('Loading tasks');
    await loaded();
    expect(el.textContent).toContain('Design Login Screen');
    expect(el.querySelector('tbody td[data-label=Project]')!.textContent).toContain('City FM Technical Assessment Test');
    expect(el.querySelector('app-status-badge')!.textContent).toContain('In Progress');
  });

  it('shows an error with a Retry button when loading fails', async () => {
    const { fixture, el, http } = await setup();
    http.expectOne(PROJECTS_URL).flush(MOCK_DB.projects);
    http.expectOne(TASKS_URL).flush('boom', { status: 500, statusText: 'Server Error' });
    await fixture.whenStable();
    expect(el.querySelector('[role=alert]')!.textContent).toContain("Couldn't load tasks");

    el.querySelector<HTMLButtonElement>('[role=alert] button')!.click();
    http.expectOne(TASKS_URL).flush(MOCK_DB.tasks);
    await fixture.whenStable();
    expect(el.textContent).toContain('Implement Task Table');
  });

  it('opens the create dialog from New Task', async () => {
    const { loaded, click } = await setup();
    await loaded();
    await click('New Task');
    expect(TestBed.inject(TaskDialogService).mode()).toBe('create');
  });

  it('opens view, edit and delete for the chosen row', async () => {
    const { loaded, click } = await setup();
    await loaded();
    const dialogs = TestBed.inject(TaskDialogService);

    await click('View');
    expect(dialogs.mode()).toBe('view');
    expect(dialogs.task()!.name).toBe('Design Login Screen');

    await click('Edit');
    expect(dialogs.mode()).toBe('edit');

    await click('Delete');
    expect(dialogs.mode()).toBe('delete');
  });
});
