import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { CollapsibleSection } from './collapsible-section';

@Component({
  imports: [CollapsibleSection],
  template: `<app-collapsible-section title="Notes"><p>Hello</p></app-collapsible-section>`,
})
class Host {}

describe('CollapsibleSection', () => {
  it('starts open and collapses and expands from the header', async () => {
    const fixture = TestBed.createComponent(Host);
    await fixture.whenStable();
    const el: HTMLElement = fixture.nativeElement;
    const toggle = el.querySelector<HTMLButtonElement>('button')!;
    const body = el.querySelector<HTMLElement>('.body')!;

    expect(toggle.getAttribute('aria-expanded')).toBe('true');
    expect(body.hidden).toBe(false);

    toggle.click();
    await fixture.whenStable();
    expect(toggle.getAttribute('aria-expanded')).toBe('false');
    expect(body.hidden).toBe(true);

    toggle.click();
    await fixture.whenStable();
    expect(body.hidden).toBe(false);
  });
});
