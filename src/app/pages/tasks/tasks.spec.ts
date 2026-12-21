import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideRouter } from '@angular/router';
import { environment } from '../../services/environment';
import { MOCK_DB } from '../../services/mockdb';
import { Tasks } from './tasks';

const TASKS_URL = `${environment.apiUrl}/tasks`;

describe('Tasks page', () => {
  async function setup() {
    TestBed.configureTestingModule({
      providers: [provideRouter([]), provideHttpClient(), provideHttpClientTesting()],
    });
    const fixture = TestBed.createComponent(Tasks);
    await fixture.whenStable();
    return { fixture, el: fixture.nativeElement as HTMLElement, http: TestBed.inject(HttpTestingController) };
  }

  it('shows a loading message, then the tasks with View and Edit links', async () => {
    const { fixture, el, http } = await setup();
    expect(el.textContent).toContain('Loading tasks');

    http.expectOne(TASKS_URL).flush(MOCK_DB.tasks);
    await fixture.whenStable();

    expect(el.textContent).toContain('Design Login Screen');
    expect(el.querySelector('app-status-badge')!.textContent).toContain('In Progress');
    const links = Array.from(el.querySelectorAll('tbody a')).map((a) => a.getAttribute('href'));
    expect(links).toContain('/tasks/1');
    expect(links).toContain('/tasks/1/edit');
  });

  it('shows an error with a Retry button when loading fails', async () => {
    const { fixture, el, http } = await setup();
    http.expectOne(TASKS_URL).flush('boom', { status: 500, statusText: 'Server Error' });
    await fixture.whenStable();
    expect(el.querySelector('[role=alert]')!.textContent).toContain("Couldn't load tasks");

    el.querySelector<HTMLButtonElement>('[role=alert] button')!.click();
    http.expectOne(TASKS_URL).flush(MOCK_DB.tasks);
    await fixture.whenStable();
    expect(el.textContent).toContain('Implement Task Table');
  });
});
