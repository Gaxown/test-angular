import { Injectable, inject } from '@angular/core';
import { AuthService } from '../services/auth-service';
import { normalizePermissions } from './permissions.util';

@Injectable({
  providedIn: 'root'
})
export class AuthorizationService {
  private readonly authService = inject(AuthService);

  permissions(): Set<string> {
    const user = this.authService.currentUser();
    return normalizePermissions(user?.permissions ?? user?.authorities);
  }

  can(permission: string): boolean {
    return this.permissions().has(permission);
  }

  canAll(perms: string[]): boolean {
    if (!perms || perms.length === 0) return true;
    const current = this.permissions();
    return perms.every(perm => current.has(perm));
  }

  canAny(perms: string[]): boolean {
    if (!perms || perms.length === 0) return true;
    const current = this.permissions();
    return perms.some(perm => current.has(perm));
  }
}
