import { HttpErrorResponse, HttpInterceptorFn, HttpResponse } from '@angular/common/http';
import { delay, of, throwError } from 'rxjs';
import { MOCK_DB } from './mockdb';

/** Stands in for the real API. Remove it from app.config.ts once a backend exists. */
export const mockBackendInterceptor: HttpInterceptorFn = (req, next) => {
  if (!req.url.endsWith('/auth/login')) return next(req);

  const { username, password } = req.body as { username: string; password: string };
  const user = MOCK_DB.auth.users.find(
    (u) => u.username === username && u.password === password,
  );

  if (!user) {
    return throwError(
      () =>
        new HttpErrorResponse({
          status: 401,
          error: { error: MOCK_DB.uiConfig.toasts.loginError },
        }),
    );
  }

  const payload = {
    sub: '1',
    name: user.displayName,
    role: 'user',
    exp: Math.floor(Date.now() / 1000) + 3600,
  };

  return of(
    new HttpResponse({
      body: { access_token: `mock.${btoa(JSON.stringify(payload))}.sig`, token_type: 'bearer' },
    }),
  ).pipe(delay(400));
};