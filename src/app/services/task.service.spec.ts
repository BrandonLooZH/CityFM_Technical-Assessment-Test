import { TestBed } from '@angular/core/testing';
import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';
import { LoginServices, authInterceptor } from '../components/login/service/login-services.services';
import { mockBackendInterceptor } from './mock-backend.interceptor';
import { TaskService } from './task.service';

describe('TaskService with the mock backend', () => {
  async function signedIn() {
    localStorage.clear();
    TestBed.configureTestingModule({
      providers: [provideHttpClient(withInterceptors([authInterceptor, mockBackendInterceptor]))],
    });
    await firstValueFrom(
      TestBed.inject(LoginServices).login({ _username: 'admin', _password: 'Admin@123' }),
    );
    return TestBed.inject(TaskService);
  }

  it('returns a sample task by id', async () => {
    const service = await signedIn();
    expect((await firstValueFrom(service.getById(1))).name).toBe('Design Login Screen');
  });

  it('keeps a new task and an edit', async () => {
    const service = await signedIn();
    const first = await firstValueFrom(service.getById(1));
    const { id, ...copy } = first;
    const created = await firstValueFrom(service.create({ ...copy, name: 'Write README' }));
    await firstValueFrom(service.update({ ...created, status: 'Completed' }));

    const saved = await firstValueFrom(service.getById(created.id));
    expect(saved).toMatchObject({ id: 3, name: 'Write README', status: 'Completed' });
  });

  it('reports a missing task', async () => {
    const service = await signedIn();
    await expect(firstValueFrom(service.getById(99))).rejects.toMatchObject({ status: 404 });
  });

  it('deletes a task', async () => {
    const service = await signedIn();
    await firstValueFrom(service.remove(2));
    await expect(firstValueFrom(service.getById(2))).rejects.toMatchObject({ status: 404 });
  });
});
