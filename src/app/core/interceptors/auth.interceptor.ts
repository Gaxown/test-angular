import { HttpBackend, HttpClient, HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { catchError, from, switchMap, throwError, firstValueFrom } from 'rxjs';
import { Router } from '@angular/router';

const AUTH_ENDPOINTS = [
  'auth/login',
  'auth/register',
  'auth/logout'
];
const REFRESH_ENDPOINT = 'auth/refresh';
const BASE_URL = 'http://localhost:8081/api/v1';

let refreshPromise: Promise<void> | null = null;

export const authInterceptor: HttpInterceptorFn = (request, next) => {
  const router = inject(Router);
  const backend = inject(HttpBackend);
  const rawHttp = new HttpClient(backend);

  const req = request.clone({ withCredentials: true });

  const isAuthEndpoint = AUTH_ENDPOINTS.some(endpoint => req.url.includes(endpoint));
  const isRefreshEndpoint = req.url.includes(REFRESH_ENDPOINT);

  return next(req).pipe(
    catchError((error: HttpErrorResponse) => {
      if (error.status !== 401 || isAuthEndpoint || isRefreshEndpoint) {
        console.warn("Interceptor error:")
        return throwError(() => error);
      }
      return from(refreshSession(rawHttp)).pipe(
        switchMap(() => next(req)),
        catchError(refreshError => {
          if (refreshError?.status === 401) {
            router.navigate(['/auth/login']);
          }
          return throwError(() => refreshError);
        })
      );
    })
  );
};

function refreshSession(http: HttpClient): Promise<void> {
  if (refreshPromise) {
    return refreshPromise;
  }
  refreshPromise = firstValueFrom(
    http.post<void>(`${BASE_URL}/${REFRESH_ENDPOINT}`, {}, { withCredentials: true })
  )
    .catch(err => {
      throw err;
    })
    .finally(() => {
      refreshPromise = null;
    }) as Promise<void>;

  return refreshPromise;
}
