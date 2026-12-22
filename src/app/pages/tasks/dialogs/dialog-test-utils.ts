import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';

export function provideTestHttp() {
  return [provideHttpClient(), provideHttpClientTesting()];
}

export function http() {
  return TestBed.inject(HttpTestingController);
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
