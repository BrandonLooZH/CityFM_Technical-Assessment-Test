import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { Router, provideRouter } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { Component } from '@angular/core';
import { Navigation2 } from './navigation-2';

@Component({ template: '' })
class Blank {}

describe('Navigation2', () => {
  async function setup() {
    const payload = btoa(JSON.stringify({ sub: '1', name: 'Admin User', role: 'user' }));
    localStorage.setItem('access_token', `mock.${payload}.sig`);
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(),
        provideRouter([
          {
            path: '',
            component: Navigation2,
            children: [{ path: 'dashboard', component: Blank, data: { title: 'Dashboard' } }],
          },
          { path: 'login', component: Blank },
        ]),
      ],
    });
    const harness = await RouterTestingHarness.create('/dashboard');
    return harness.fixture.nativeElement as HTMLElement;
  }

  it('shows a link for each titled child route and the user name', async () => {
    const el = await setup();
    expect(el.querySelector('nav a')!.textContent).toContain('Dashboard');
    expect(el.textContent).toContain('Admin User');
  });

  it('clears the session and goes to login on logout', async () => {
    const el = await setup();
    const navigate = vi.spyOn(TestBed.inject(Router), 'navigate').mockResolvedValue(true);
    el.querySelector<HTMLButtonElement>('.main-nav__logout')!.click();
    expect(localStorage.getItem('access_token')).toBeNull();
    expect(navigate).toHaveBeenCalledWith(['/login']);
  });
});