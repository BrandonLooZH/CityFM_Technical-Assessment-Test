import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { environment } from '../../../services/environment';
import { MOCK_DB } from '../../../services/mock-db';
import { Project } from '../../../services/task.model';
import { ProjectService } from '../../../services/project.service';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';

export function provideTestHttp() {
  return [provideHttpClient(), provideHttpClientTesting()];
}

export function http() {
  return TestBed.inject(HttpTestingController);
}

export function loadProjects(projects: Project[] = MOCK_DB.projects) {
  TestBed.inject(ProjectService).load();
  http().expectOne(`${environment.apiUrl}/projects`).flush(projects);
}

export function optionTexts(el: HTMLElement, label: string): string[] {
  const labelEl = Array.from(el.querySelectorAll('label')).find((l) => l.textContent!.includes(label))!;
  const select = el.querySelector<HTMLSelectElement>('#' + labelEl.getAttribute('for'))!;
  return Array.from(select.options).map((o) => o.textContent!.trim());
}

export function typeInto(el: HTMLElement, label: string, value: string) {
  const labelEl = Array.from(el.querySelectorAll('label')).find((l) => l.textContent!.includes(label))!;
  const control = el.querySelector<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>(
    '#' + labelEl.getAttribute('for'),
  )!;
  control.value = value;
  control.dispatchEvent(new Event(control instanceof HTMLSelectElement ? 'change' : 'input'));
}

export function submitForm(el: HTMLElement, id: string) {
  el.querySelector<HTMLFormElement>('#' + id)!.dispatchEvent(new Event('submit', { cancelable: true }));
}
