import { TestBed } from '@angular/core/testing';
import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';
import {
  LoginServices,
  authInterceptor,
} from '../components/login/service/login-services.services';
import { mockBackendInterceptor } from './mock-backend.interceptor';

describe('mock login', () => {
  function setup() {
    localStorage.clear();
    TestBed.configureTestingModule({
      providers: [provideHttpClient(withInterceptors([authInterceptor, mockBackendInterceptor]))],
    });
    return TestBed.inject(LoginServices);
  }

  it('signs in the sample user', async () => {
    const service = setup();
    await firstValueFrom(service.login({ _username: 'admin', _password: 'Admin@123' }));
    expect(service.isLoggedIn).toBe(true);
    expect(service.payload?.name).toBe('Admin User');
  });

  it('rejects a wrong password', async () => {
    const service = setup();
    await expect(
      firstValueFrom(service.login({ _username: 'admin', _password: 'nope' })),
    ).rejects.toMatchObject({ status: 401 });
    expect(service.isLoggedIn).toBe(false);
  });
});
