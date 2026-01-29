import { inject } from '@angular/core';
import { Router, type CanActivateFn } from '@angular/router';
import { map } from 'rxjs';
import { AuthService } from '../services/auth-service';
import {UserRole} from '../models/index.model';


export const authGuard: CanActivateFn = (route, state) => {
  const authService = inject(AuthService);
  const router = inject(Router);

  return authService.ensureAuthenticated().pipe(
    map(isAuthed => isAuthed ? true : router.createUrlTree(['/auth/login']))
  );
};

export const roleGuard = (allowedRoles: UserRole[]): CanActivateFn => {
  return (route, state) => {
    const authService = inject(AuthService);
    const router = inject(Router);

    return authService.ensureAuthenticated().pipe(
      map(isAuthed => {
        if (!isAuthed) {
          return router.createUrlTree(['/auth/login']);
        }
        const currentUser = authService.currentUser();
        if (!currentUser || !allowedRoles.includes(currentUser.roleName)) {
          return router.createUrlTree(['/forbidden']);
        }
        return true;
      })
    );
  };
};
