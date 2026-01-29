import {inject, Injectable, signal} from '@angular/core';
import {ApiService} from './api.service';
import {catchError, map, of, tap, throwError, finalize} from 'rxjs';
import {
  LoginRequest,
  LoginResponse,
  RegisterRequest,
  RegisterResponse
} from '../models/auth.models';
import {User} from '../models/user.model';


@Injectable({
  providedIn: 'root',
})
export class AuthService {

  private readonly api = inject(ApiService);

  isAuthenticated = signal(false);
  currentUser = signal<User | null>(null);
  private authChecked = signal(false);

  constructor() {
    this.initializeAuthState();
  }

  private initializeAuthState() {
    this.fetchCurrentUser()
    .subscribe({
      error: (er) => {
        console.log(er);
      }
    });
  }

  private setAuthenticated(user: User) {
    this.isAuthenticated.set(true);
    this.currentUser.set(user);
    this.authChecked.set(true);
  }

  private setUnauthenticated() {
    this.isAuthenticated.set(false);
    this.currentUser.set(null);
    this.authChecked.set(true);
  }

  private clearSession() {
    this.isAuthenticated.set(false);
    this.currentUser.set(null);
    this.authChecked.set(true);
  }

  login(request: LoginRequest){
    return this.api
      .post<LoginResponse>("auth/login", request)
      .pipe(
        tap(user => {
          this.setAuthenticated(user);
          if (!user.permissions || user.permissions.length === 0) {
            this.fetchCurrentUser().subscribe();
          }
        }),
        catchError(error => {
          this.setUnauthenticated();
          throw error;
        })
      );
  }

  register(request: RegisterRequest) {
    return this.api
      .post<RegisterResponse>("auth/register", request)
      .pipe(
        catchError(error => {
          throw error;
        })
      );
  }

  logout() {
    return this.api.post<void>("auth/logout", {})
    .pipe(
      catchError(() => of(void 0)),
      finalize(() => this.clearSession())
    );
  }

  fetchCurrentUser() {
    return this.api.get<User>("auth/me")
    .pipe(
      tap(user => this.setAuthenticated(user)),
      catchError(error => {
        if (error?.status === 401) {
          this.setUnauthenticated();
          return of(null);
        }
        return throwError(() => error);
      })
    );
  }

  ensureAuthenticated() {
    if (this.isAuthenticated()) {
      return of(true);
    }
    if (this.authChecked()) {
      return of(false);
    }
    return this.fetchCurrentUser().pipe(
      map(user => !!user),
      catchError(() => of(false))
    );
  }

}
