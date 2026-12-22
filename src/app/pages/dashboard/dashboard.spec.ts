import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { Router, provideRouter } from '@angular/router';
import { environment } from '../../services/environment';
import { MOCK_DB } from '../../services/mock-db';
import { TaskDialogService } from '../tasks/dialogs/task-dialog.service';
import { Dashboard } from './dashboard';

const TASKS_URL = `${environment.apiUrl}/tasks`;
const PROJECTS_URL = `${environment.apiUrl}/projects`;

describe('Dashboard', () => {
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ['Date'] });
    vi.setSystemTime(new Date('2026-03-11T09:00:00Z')); // the day after task 1's due date (2026-03-10)
  });
  afterEach(() => vi.useRealTimers());

  async function setup() {
    TestBed.configureTestingModule({
      providers: [provideRouter([]), provideHttpClient(), provideHttpClientTesting()],
    });
    const fixture = TestBed.createComponent(Dashboard);
    await fixture.whenStable();
    const el = fixture.nativeElement as HTMLElement;
    const http = TestBed.inject(HttpTestingController);
    const loaded = async () => {
      http.expectOne(PROJECTS_URL).flush(MOCK_DB.projects);
      http.expectOne(TASKS_URL).flush(MOCK_DB.tasks);
      await fixture.whenStable();
    };
    const metric = (title: string) => {
      const card = Array.from(el.querySelectorAll('.summarized-metric-block')).find((c) =>
        c.querySelector('.summarized-metric-block__title')!.textContent!.includes(title),
      )!;
      return card.querySelector('.summarized-metric-block__value')!.textContent!.trim();
    };
    return { fixture, el, http, loaded, metric };
  }

  it('shows a loading message, then the task counts', async () => {
    const { el, loaded, metric } = await setup();
    expect(el.textContent).toContain('Loading dashboard');
    await loaded();

    expect(metric('Total tasks')).toBe('2');
    expect(metric('To Do')).toBe('0');
    expect(metric('In Progress')).toBe('1');
    expect(metric('Completed')).toBe('1');
    expect(metric('Overdue')).toBe('1');
  });

  it('summarises each project', async () => {
    const { el, loaded } = await setup();
    await loaded();
    const item = el.querySelector('.metric-block-list__item')!;
    expect(item.textContent).toContain('City FM Technical Assessment Test');
    expect(item.textContent).toContain('2 tasks · 1 done');
  });

  it('lists only open tasks in the due-soon table, with View and Edit but no Delete', async () => {
    const { el, loaded } = await setup();
    await loaded();
    const rows = el.querySelectorAll('app-smart-table-default tbody tr');
    expect(rows).toHaveLength(1);
    expect(rows[0].textContent).toContain('Design Login Screen');
    const buttons = Array.from(rows[0].querySelectorAll('button')).map((b) => b.textContent!.trim());
    expect(buttons).toEqual(['View', 'Edit']);
  });

  it('opens the same popups as the tasks page', async () => {
    const { el, loaded } = await setup();
    await loaded();
    el.querySelector<HTMLButtonElement>('app-smart-table-default tbody button')!.click();
    expect(TestBed.inject(TaskDialogService).mode()).toBe('view');
  });

  it('the total card and All tasks button go to the tasks page', async () => {
    const { fixture, el, loaded } = await setup();
    await loaded();
    const navigate = vi.spyOn(TestBed.inject(Router), 'navigate').mockResolvedValue(true);

    el.querySelector<HTMLElement>('.is-clickable')!.click();
    Array.from(el.querySelectorAll('app-smart-table-default .topbar button'))
      .find((b) => b.textContent!.includes('All tasks'))!
      .dispatchEvent(new Event('click'));
    await fixture.whenStable();
    expect(navigate).toHaveBeenCalledTimes(2);
    expect(navigate).toHaveBeenCalledWith(['/tasks']);
  });

  it('shows an error with Retry when tasks cannot be loaded', async () => {
    const { fixture, el, http } = await setup();
    http.expectOne(PROJECTS_URL).flush(MOCK_DB.projects);
    http.expectOne(TASKS_URL).flush('x', { status: 500, statusText: 'Error' });
    await fixture.whenStable();
    expect(el.querySelector('[role=alert]')!.textContent).toContain("Couldn't load tasks");

    el.querySelector<HTMLButtonElement>('[role=alert] button')!.click();
    http.expectOne(TASKS_URL).flush(MOCK_DB.tasks);
    await fixture.whenStable();
    expect(el.querySelector('app-metric-block')).not.toBeNull();
  });
});
