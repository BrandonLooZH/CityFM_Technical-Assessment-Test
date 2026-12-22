import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { NotificationService } from '../components/notification/Service/notification.service';
import { environment } from './environment';
import { MOCK_DB } from './mock-db';
import { ProjectService } from './project.service';

describe('ProjectService', () => {
  function setup() {
    TestBed.configureTestingModule({ providers: [provideHttpClient(), provideHttpClientTesting()] });
    return { service: TestBed.inject(ProjectService), http: TestBed.inject(HttpTestingController) };
  }

  it('loads projects and looks up a name by id', () => {
    const { service, http } = setup();
    expect(service.nameOf(1)).toBe('—');

    service.load();
    http.expectOne(`${environment.apiUrl}/projects`).flush(MOCK_DB.projects);
    expect(service.nameOf(1)).toBe('City FM Technical Assessment Test');
    expect(service.nameOf(99)).toBe('—');
  });

  it('tells the user when projects cannot be loaded', () => {
    const { service, http } = setup();
    service.load();
    http.expectOne(`${environment.apiUrl}/projects`).flush('x', { status: 500, statusText: 'Error' });
    expect(TestBed.inject(NotificationService).notifications()[0]).toMatchObject({ type: 'error' });
  });
});
