import { Component, computed, inject } from '@angular/core';
import {
  NotificationService,
  Notification,
  NotificationPosition,
  NotificationType,
} from './Service/notification.service';

const ICON_TEXT: Record<NotificationType, string> = {
  success: '✓',
  error: '!',
  warning: '!',
  info: 'i',
};

@Component({
  selector: 'app-notification',
  templateUrl: './notification.html',
  styleUrl: './notification.css',
})
export class NotificationComponent {
  _NotificationService = inject(NotificationService);

  _Positions: NotificationPosition[] = [
    'top-right',
    'top-center',
    'top-left',
    'bottom-right',
    'bottom-center',
    'bottom-left',
    'right-center',
    'left-center',
  ];

  // group notifications by position, once per notifications() change
  _GroupedByPosition = computed<Record<NotificationPosition, Notification[]>>(() => {
    const all = this._NotificationService.notifications();
    const grouped = {} as Record<NotificationPosition, Notification[]>;
    for (const position of this._Positions) {
      grouped[position] = all.filter((n) => n.position === position);
    }
    return grouped;
  });

  getIcon(type: NotificationType): string {
    return ICON_TEXT[type] ?? ICON_TEXT.info;
  }

  remove(id: number) {
    this._NotificationService.remove(id);
  }
}
