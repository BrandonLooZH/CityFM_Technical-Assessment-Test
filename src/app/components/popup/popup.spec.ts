import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Popup } from './popup';

@Component({
  imports: [Popup],
  template: `
    @if (shown) {
      <app-popup title="Hello" (closed)="shown = false; closedCount = closedCount + 1">
        <p>Body</p>
      </app-popup>
    }
  `,
})
class Host {
  shown = true;
  closedCount = 0;
}

describe('Popup', () => {
  async function setup() {
    const fixture = TestBed.createComponent(Host);
    await fixture.whenStable();
    return { fixture, el: fixture.nativeElement as HTMLElement };
  }

  it('opens with its title and content', async () => {
    const { el } = await setup();
    const dialog = el.querySelector('dialog')!;
    expect(dialog.hasAttribute('open')).toBe(true);
    expect(dialog.getAttribute('aria-labelledby')).toBe(el.querySelector('h2')!.id);
    expect(dialog.textContent).toContain('Body');
  });

  it('closes from the X button and tells its parent once', async () => {
    const { fixture, el } = await setup();
    el.querySelector<HTMLButtonElement>('.close-btn')!.click();
    await fixture.whenStable();
    expect(fixture.componentInstance.closedCount).toBe(1);
    expect(el.querySelector('dialog')).toBeNull();
  });

  it('closes when the backdrop is clicked, but not when the content is', async () => {
    const { fixture, el } = await setup();
    el.querySelector<HTMLElement>('.body')!.click();
    await fixture.whenStable();
    expect(fixture.componentInstance.closedCount).toBe(0);

    el.querySelector('dialog')!.click();
    await fixture.whenStable();
    expect(fixture.componentInstance.closedCount).toBe(1);
  });
});
