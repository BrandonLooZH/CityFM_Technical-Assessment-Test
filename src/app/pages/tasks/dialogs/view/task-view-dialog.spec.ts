import { TestBed } from '@angular/core/testing';
import { MOCK_DB } from '../../../../services/mock-db';
import { loadProjects, provideTestHttp } from '../dialog-test-utils';
import { TaskViewDialog } from './task-view-dialog';

describe('TaskViewDialog', () => {
  async function setup() {
    TestBed.configureTestingModule({ providers: provideTestHttp() });
    loadProjects();
    const fixture = TestBed.createComponent(TaskViewDialog);
    fixture.componentRef.setInput('task', MOCK_DB.tasks[0]);
    const edit = vi.fn();
    fixture.componentInstance.editRequested.subscribe(edit);
    await fixture.whenStable();
    return { fixture, el: fixture.nativeElement as HTMLElement, edit };
  }

  it('shows the task, its image and its notes', async () => {
    const { el } = await setup();
    expect(el.querySelector('h2')!.textContent).toContain('Design Login Screen');
    expect(el.querySelector('img')!.getAttribute('alt')).toContain('Design Login Screen');
    expect(el.textContent).toContain('Ensure mobile-first design');
    expect(el.textContent).toContain('Mar 10, 2026');
    expect(el.textContent).toContain('City FM Technical Assessment Test');
  });

  it('collapses a section from its header', async () => {
    const { fixture, el } = await setup();
    const toggle = Array.from(el.querySelectorAll<HTMLButtonElement>('button[aria-expanded]')).find((b) =>
      b.textContent!.includes('Additional notes'),
    )!;
    toggle.click();
    await fixture.whenStable();
    expect(toggle.getAttribute('aria-expanded')).toBe('false');
  });

  it('asks to switch to editing', async () => {
    const { el, edit } = await setup();
    el.querySelector<HTMLButtonElement>('.btn-primary')!.click();
    expect(edit).toHaveBeenCalled();
  });
});
