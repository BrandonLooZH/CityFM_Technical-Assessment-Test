import { TestBed } from '@angular/core/testing';
import { MOCK_DB } from '../../../services/mock-db';
import { loadProjects, provideTestHttp } from './dialog-test-utils';
import { TaskDialogService } from './task-dialog.service';
import { TaskDialogs } from './task-dialogs';

describe('TaskDialogs host', () => {
  async function setup() {
    TestBed.configureTestingModule({ providers: provideTestHttp() });
    loadProjects();
    const fixture = TestBed.createComponent(TaskDialogs);
    await fixture.whenStable();
    return { fixture, el: fixture.nativeElement as HTMLElement, dialogs: TestBed.inject(TaskDialogService) };
  }

  it('shows nothing until a dialog is opened', async () => {
    const { el } = await setup();
    expect(el.querySelector('dialog')).toBeNull();
  });

  it('shows the dialog that was asked for, and nothing after it closes', async () => {
    const { fixture, el, dialogs } = await setup();

    dialogs.open('create');
    await fixture.whenStable();
    expect(el.querySelector('app-task-create-dialog dialog')).not.toBeNull();

    dialogs.open('view', MOCK_DB.tasks[0]);
    await fixture.whenStable();
    expect(el.querySelector('app-task-create-dialog')).toBeNull();
    expect(el.querySelector('app-task-view-dialog h2')!.textContent).toContain('Design Login Screen');

    dialogs.close();
    await fixture.whenStable();
    expect(el.querySelector('dialog')).toBeNull();
  });

  it('switches from view to edit', async () => {
    const { fixture, el, dialogs } = await setup();
    dialogs.open('view', MOCK_DB.tasks[0]);
    await fixture.whenStable();

    el.querySelector<HTMLButtonElement>('app-task-view-dialog .btn-primary')!.click();
    await fixture.whenStable();
    expect(dialogs.mode()).toBe('edit');
    expect(el.querySelector('app-task-edit-dialog dialog')).not.toBeNull();
  });
});
