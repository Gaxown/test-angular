import { inject } from '@angular/core';
import { Router, type CanActivateFn } from '@angular/router';
import { map } from 'rxjs';
import { AuthService } from '../services/auth-service';
import { AuthorizationService } from '../auth/authorization.service';

type PermissionGuardOptions = {
  mode?: 'all' | 'any';
  redirectTo?: string;
};

export const permissionGuard = (
  required: string[],
  options: PermissionGuardOptions = {}
): CanActivateFn => {
  const mode = options.mode ?? 'all';
  const redirectTo = options.redirectTo ?? '/forbidden';

  return () => {
    const authService = inject(AuthService);
    const authorization = inject(AuthorizationService);
    const router = inject(Router);

    return authService.ensureAuthenticated().pipe(
      map(isAuthed => {
        if (!isAuthed) {
          return router.createUrlTree(['/auth/login']);
        }

        const allowed =
          mode === 'all'
            ? authorization.canAll(required)
            : authorization.canAny(required);

        return allowed ? true : router.createUrlTree([redirectTo]);
      })
    );
  };
};
