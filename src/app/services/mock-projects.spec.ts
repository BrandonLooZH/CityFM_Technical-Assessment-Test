import { TestBed } from '@angular/core/testing';
import { HttpClient, provideHttpClient, withInterceptors } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';
import { LoginServices, authInterceptor } from '../components/login/service/login-services.services';
import { environment } from './environment';
import { mockBackendInterceptor } from './mock-backend.interceptor';

describe('mock projects endpoint', () => {
  async function signedIn() {
    localStorage.clear();
    TestBed.configureTestingModule({
      providers: [provideHttpClient(withInterceptors([authInterceptor, mockBackendInterceptor]))],
    });
    await firstValueFrom(
      TestBed.inject(LoginServices).login({ _username: 'admin', _password: 'Admin@123' }),
    );
    return TestBed.inject(HttpClient);
  }

  it('lists projects for a signed-in user', async () => {
    const http = await signedIn();
    const projects = await firstValueFrom(http.get<{ projectName: string }[]>(`${environment.apiUrl}/projects`));
    expect(projects[0].projectName).toBe('City FM Technical Assessment Test');
  });

  it('rejects a request with no sign-in', async () => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(withInterceptors([mockBackendInterceptor]))],
    });
    await expect(
      firstValueFrom(TestBed.inject(HttpClient).get(`${environment.apiUrl}/projects`)),
    ).rejects.toMatchObject({ status: 401 });
  });
});
