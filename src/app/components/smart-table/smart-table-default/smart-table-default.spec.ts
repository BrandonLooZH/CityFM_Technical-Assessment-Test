import { TestBed } from '@angular/core/testing';
import { SmartTableDefault } from './smart-table-default';
import { C_DisplayField } from '../smart-table.model';

const ROWS = [
  { id: 1, name: 'Charlie', details: { dueDate: '2026-03-10' } },
  { id: 2, name: 'alpha', details: { dueDate: '2026-03-08' } },
  { id: 3, name: 'Bravo', details: { dueDate: '2026-03-09' } },
];

describe('SmartTableDefault', () => {
  async function setup(rows: unknown[] = ROWS) {
    const fixture = TestBed.createComponent(SmartTableDefault);
    fixture.componentRef.setInput('_FilteredBy', rows);
    fixture.componentRef.setInput('_DisplayData', [
      new C_DisplayField('Name', 'name'),
      new C_DisplayField('Due', 'details.dueDate'),
    ]);
    await fixture.whenStable();
    const el: HTMLElement = fixture.nativeElement;
    const names = () =>
      Array.from(el.querySelectorAll('tbody tr td:first-child')).map((td) => td.textContent!.trim());
    return { fixture, el, names };
  }

  it('shows every row', async () => {
    const { names } = await setup();
    expect(names()).toEqual(['Charlie', 'alpha', 'Bravo']);
  });

  it('sorts ascending, then descending, then back to the original order', async () => {
    const { fixture, el, names } = await setup();
    const sortButton = el.querySelector<HTMLButtonElement>('.sort-btn')!;

    sortButton.click();
    await fixture.whenStable();
    expect(names()).toEqual(['alpha', 'Bravo', 'Charlie']);

    sortButton.click();
    await fixture.whenStable();
    expect(names()).toEqual(['Charlie', 'Bravo', 'alpha']);

    sortButton.click();
    await fixture.whenStable();
    expect(names()).toEqual(['Charlie', 'alpha', 'Bravo']);
  });

  it('filters by text, ignoring case, and shows a message when nothing matches', async () => {
    const { fixture, el, names } = await setup();
    const filter = el.querySelector<HTMLInputElement>('.filter-input')!;

    filter.value = 'AL';
    filter.dispatchEvent(new Event('input'));
    await fixture.whenStable();
    expect(names()).toEqual(['alpha']);

    filter.value = 'zzz';
    filter.dispatchEvent(new Event('input'));
    await fixture.whenStable();
    expect(el.querySelector('.empty')!.textContent).toContain('No matching records');
  });

  it('filters on nested fields', async () => {
    const { fixture, el, names } = await setup();
    const dueFilter = el.querySelectorAll<HTMLInputElement>('.filter-input')[1];

    dueFilter.value = '03-09';
    dueFilter.dispatchEvent(new Event('input'));
    await fixture.whenStable();
    expect(names()).toEqual(['Bravo']);
  });

  it('pages the rows', async () => {
    const rows = Array.from({ length: 12 }, (_, i) => ({ id: i + 1, name: `Task ${i + 1}` }));
    const { fixture, el, names } = await setup(rows);

    expect(names()).toHaveLength(10);
    expect(el.querySelector('.pager-info')!.textContent).toContain('1–10 of 12');

    const next = Array.from(el.querySelectorAll<HTMLButtonElement>('.pager-buttons button')).at(-1)!;
    next.click();
    await fixture.whenStable();
    expect(names()).toHaveLength(2);
  });
});
