import { TestBed } from '@angular/core/testing';
import {
  C_MetricBlockDetails,
  C_MetricBlockValue_Listed,
  C_MetricBlockValue_Summarized,
  E_MetricBlockType,
} from '../metric-block.models';
import { MetricBlock } from './metric-block';

describe('MetricBlock', () => {
  async function setup(blocks: C_MetricBlockDetails[]) {
    const fixture = TestBed.createComponent(MetricBlock);
    fixture.componentRef.setInput('_MetricBlocks', blocks);
    await fixture.whenStable();
    return { fixture, el: fixture.nativeElement as HTMLElement };
  }

  const summary = (title: string, text: string, extra = {}) =>
    new C_MetricBlockDetails(
      {
        _Title: title,
        _Value: new C_MetricBlockValue_Summarized(text),
        _MetricBlockType: E_MetricBlockType.summarizedMetricBlock,
      },
      extra,
    );

  it('shows a title, its value and its icon', async () => {
    const { el } = await setup([summary('Completed', '4', { _Icon: '✓', _ShowIcon: true })]);
    expect(el.querySelector('.summarized-metric-block__title')!.textContent).toContain('Completed');
    expect(el.querySelector('.summarized-metric-block__value')!.textContent).toContain('4');
    expect(el.querySelector('.avatar')!.textContent).toContain('✓');
  });

  it('falls back to initials without an icon, and hides a block with no value', async () => {
    const { el } = await setup([summary('Total tasks', '2'), summary('Empty', '')]);
    expect(el.querySelectorAll('.metric-card')).toHaveLength(1);
    expect(el.querySelector('.avatar')!.textContent!.trim()).toBe('TT');
  });

  it('lists items with their sub labels', async () => {
    const list = new C_MetricBlockDetails({
      _Title: 'Projects',
      _Value: [new C_MetricBlockValue_Listed('Alpha', { _SubLabel: '2 tasks' })],
      _MetricBlockType: E_MetricBlockType.listedMetricBlock,
    });
    const { el } = await setup([list]);
    expect(el.querySelector('.metric-block-list__item-name')!.textContent).toContain('Alpha');
    expect(el.querySelector('.metric-block-list__item-content')!.textContent).toContain('2 tasks');
    expect(el.querySelector('.metric-block-list__badge')!.textContent).toContain('1');
  });

  it('a clickable card works with the mouse and the Enter key', async () => {
    const onClick = vi.fn();
    const { fixture, el } = await setup([summary('Total tasks', '2', { _OnClick: onClick })]);
    const card = el.querySelector<HTMLElement>('.metric-card')!;
    expect(card.getAttribute('role')).toBe('button');
    expect(card.tabIndex).toBe(0);

    card.click();
    card.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
    await fixture.whenStable();
    expect(onClick).toHaveBeenCalledTimes(2);
  });

  it('a card with no click handler is not a button', async () => {
    const { el } = await setup([summary('To Do', '1')]);
    expect(el.querySelector('.metric-card')!.hasAttribute('role')).toBe(false);
  });
});
