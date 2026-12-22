import { TestBed } from '@angular/core/testing';
import { NotificationService } from './Service/notification.service';
import { NotificationComponent } from './notification';

describe('NotificationComponent', () => {
  async function setup() {
    const fixture = TestBed.createComponent(NotificationComponent);
    await fixture.whenStable();
    return {
      fixture,
      el: fixture.nativeElement as HTMLElement,
      service: TestBed.inject(NotificationService),
    };
  }

  it('shows nothing when there are no notifications', async () => {
    const { el } = await setup();
    expect(el.querySelector('.notification')).toBeNull();
  });

  it('shows each notification in the container for its position', async () => {
    const { fixture, el, service } = await setup();
    service.success('Saved', 'Done', 0);
    service.error('Failed', undefined, 0, 'bottom-left');
    await fixture.whenStable();

    expect(el.querySelector('.top-right .notification.success')!.textContent).toContain('Saved');
    expect(el.querySelector('.top-right .notification-title')!.textContent).toContain('Done');
    expect(el.querySelector('.bottom-left .notification.error')!.textContent).toContain('Failed');
  });

  it('removes a notification when its close button is clicked', async () => {
    const { fixture, el, service } = await setup();
    service.info('FYI', undefined, 0);
    await fixture.whenStable();

    el.querySelector<HTMLButtonElement>('.notification-close')!.click();
    await fixture.whenStable();
    expect(service.notifications()).toEqual([]);
    expect(el.querySelector('.notification')).toBeNull();
  });
});
