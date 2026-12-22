import { TestBed } from '@angular/core/testing';
import { NotificationService } from './notification.service';

describe('NotificationService', () => {
  afterEach(() => vi.useRealTimers());

  it('adds a notification and removes it after its duration', () => {
    vi.useFakeTimers();
    const service = TestBed.inject(NotificationService);

    service.success('Saved');
    expect(service.notifications()).toMatchObject([{ type: 'success', message: 'Saved', position: 'top-right' }]);

    vi.advanceTimersByTime(3000);
    expect(service.notifications()).toEqual([]);
  });

  it('keeps a notification with no duration until it is removed', () => {
    vi.useFakeTimers();
    const service = TestBed.inject(NotificationService);

    const id = service.error('Failed', 'Oops', 0);
    vi.advanceTimersByTime(60_000);
    expect(service.notifications()).toHaveLength(1);

    service.remove(id);
    expect(service.notifications()).toEqual([]);
  });
});
