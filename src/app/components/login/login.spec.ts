import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { Router, provideRouter } from '@angular/router';
import { Login } from './login';
import { environment } from '../../services/environment';

const LOGIN_URL = `${environment.apiUrl}/auth/login`;

describe('Login', () => {
  async function setup() {
    TestBed.configureTestingModule({
      providers: [provideRouter([]), provideHttpClient(), provideHttpClientTesting()],
    });
    const fixture = TestBed.createComponent(Login);
    await fixture.whenStable();
    const el: HTMLElement = fixture.nativeElement;
    const type = (id: string, value: string) => {
      const input = el.querySelector<HTMLInputElement>('#' + id)!;
      input.value = value;
      input.dispatchEvent(new Event('input'));
    };
    const submit = async () => {
      el.querySelector<HTMLButtonElement>('button[type=submit]')!.click();
      await fixture.whenStable();
    };
    return { fixture, el, type, submit, http: TestBed.inject(HttpTestingController) };
  }

  it('shows a message under each empty field and sends nothing', async () => {
    const { el, submit, http } = await setup();
    await submit();
    expect(el.textContent).toContain('Enter your username.');
    expect(el.textContent).toContain('Enter your password.');
    http.expectNone(LOGIN_URL);
  });

  it('disables the button while signing in', async () => {
    const { el, type, submit, http } = await setup();
    type('username', 'admin');
    type('password', 'Admin@123');
    await submit();
    expect(el.querySelector<HTMLButtonElement>('button[type=submit]')!.disabled).toBe(true);
    http.expectOne(LOGIN_URL);
  });

  it('goes to the dashboard on success', async () => {
    const { type, submit, http } = await setup();
    const navigate = vi.spyOn(TestBed.inject(Router), 'navigate').mockResolvedValue(true);
    type('username', 'admin');
    type('password', 'Admin@123');
    await submit();
    http.expectOne(LOGIN_URL).flush({ access_token: 'a.b.c', token_type: 'bearer' });
    expect(navigate).toHaveBeenCalledWith(['/dashboard']);
  });

  it('shows the server message, or a fallback when there is none', async () => {
    const { fixture, el, type, submit, http } = await setup();
    type('username', 'admin');
    type('password', 'wrong');
    await submit();
    http.expectOne('LOGIN_URL').flush(
      { error: 'Invalid username or password' },
      { status: 401, statusText: 'Unauthorized' },
    );
    await fixture.whenStable();
    expect(el.textContent).toContain('Invalid username or password');

    await submit();
    http.expectOne('LOGIN_URL').error(new ProgressEvent('error'));
    await fixture.whenStable();
    expect(el.textContent).toContain("Couldn't sign you in");
  });
});