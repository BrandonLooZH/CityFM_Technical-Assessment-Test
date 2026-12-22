import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { environment } from '../../services/environment';
import { MOCK_DB } from '../../services/mock-db';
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
    const { el, loaded, click } = await setup();
    await loaded();
    await click('New Task');
    expect(el.querySelector('app-task-create-dialog dialog')).not.toBeNull();
  });

  it('opens view, edit and delete for the chosen row, and can switch from view to edit', async () => {
    const { el, loaded, click } = await setup();
    await loaded();

    await click('View');
    expect(el.querySelector('app-task-view-dialog h2')!.textContent).toContain('Design Login Screen');

    await click('Edit task', el.querySelector('app-task-view-dialog')!);
    expect(el.querySelector('app-task-view-dialog')).toBeNull();
    expect(el.querySelector('app-task-edit-dialog dialog')).not.toBeNull();

    el.querySelector<HTMLButtonElement>('app-task-edit-dialog .close-btn')!.click();
    await click('Delete');
    expect(el.querySelector('app-task-delete-dialog')!.textContent).toContain('Design Login Screen');
  });
});
