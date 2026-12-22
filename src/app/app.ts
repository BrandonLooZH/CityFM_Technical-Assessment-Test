import { Component, signal } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { Notification } from './components/notification/Service/notification.service';
import { NotificationComponent } from './components/notification/notification';

@Component({
  imports: [RouterOutlet, NotificationComponent],
  selector: 'app-root',
  styleUrl: './app.css',
  templateUrl: './app.html',
})
export class App {
  protected readonly title = signal('CityFM Technical Test');
}
