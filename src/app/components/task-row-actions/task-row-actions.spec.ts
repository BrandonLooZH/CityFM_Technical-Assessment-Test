import { TestBed } from '@angular/core/testing';
import { MOCK_DB } from '../../services/mock-db';
import { TaskDialogService } from '../../pages/tasks/dialogs/task-dialog.service';
import { TaskRowActions } from './task-row-actions';

describe('TaskRowActions', () => {
  async function setup(canDelete = true) {
    const fixture = TestBed.createComponent(TaskRowActions);
    fixture.componentRef.setInput('task', MOCK_DB.tasks[1]);
    fixture.componentRef.setInput('canDelete', canDelete);
    await fixture.whenStable();
    const el = fixture.nativeElement as HTMLElement;
    return { el, buttons: () => Array.from(el.querySelectorAll('button')).map((b) => b.textContent!.trim()) };
  }

  it('opens the right dialog for its task', async () => {
    const { el } = await setup();
    const dialogs = TestBed.inject(TaskDialogService);
    el.querySelectorAll('button')[1].click();
    expect(dialogs.mode()).toBe('edit');
    expect(dialogs.task()!.id).toBe(2);
  });

  it('can leave out Delete', async () => {
    expect((await setup(true)).buttons()).toEqual(['View', 'Edit', 'Delete']);
    expect((await setup(false)).buttons()).toEqual(['View', 'Edit']);
  });
});
