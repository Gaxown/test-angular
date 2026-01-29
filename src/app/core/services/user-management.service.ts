import { Injectable, inject } from '@angular/core';
import { HttpParams } from '@angular/common/http';
import { Observable, tap, catchError, throwError } from 'rxjs';
import { ApiService } from './api.service';
import { User } from '../models/user.model';
import {
  AssignRoleRequest,
  ModifyPermissionRequest,
  Permission,
  Role,
  UserRole
} from '../models/index.model';
import {PaginatedResponse, PaginationStore} from './pagination.store';

@Injectable({
  providedIn: 'root'
})
export class UserManagementService {
  private readonly api = inject(ApiService);
  private readonly pagination = new PaginationStore<User>();

  readonly users = this.pagination.items;
  readonly currentPage = this.pagination.currentPage;
  readonly pageSize = this.pagination.pageSize;
  readonly totalPages = this.pagination.totalPages;
  readonly totalElements = this.pagination.totalElements;
  readonly isLoading = this.pagination.isLoading;
  readonly error = this.pagination.error;
  readonly hasNextPage = this.pagination.hasNextPage;
  readonly hasPreviousPage = this.pagination.hasPreviousPage;
  readonly pageInfo = this.pagination.pageInfo;

  private readonly roleMap: Role[] = [
    { id: 1, name: UserRole.ADMIN },
    { id: 2, name: UserRole.RESPONSABLE_ACHATS },
    { id: 3, name: UserRole.MAGASINIER },
    { id: 4, name: UserRole.CHEF_ATELIER }
  ];

  getRoleId(roleName: UserRole): number {
    return this.roleMap.find(r => r.name === roleName)?.id || 1;
  }

  getAllRoles(): Role[] {
    return this.roleMap;
  }

  getAllUsers(page = 0, size = 10, sort?: string): Observable<PaginatedResponse<User>> {
    this.pagination.setLoading();

    let params = new HttpParams()
      .set('page', page.toString())
      .set('size', size.toString());

    if (sort) {
      params = params.set('sort', sort);
    }

    return this.api.get<PaginatedResponse<User>>('admin/users', params)
      .pipe(
        tap(response => this.pagination.setData(response)),
        catchError(error => {
          this.pagination.setError('Failed to load users. Please try again.');
          return throwError(() => error);
        })
      );
  }


  assignRole(userId: number, roleId: number): Observable<unknown> {
    const request: AssignRoleRequest = { roleId };

    return this.api.put(`admin/users/${userId}/role`, request).pipe(
      tap(() => {
        const role = this.roleMap.find(r => r.id === roleId);
        this.pagination.updateItem(
          user => user.id === userId,
          user => ({ ...user, roleName: role?.name || user.roleName })
        );
      }),
      catchError(error => {
        console.error('Failed to assign role:', error);
        return throwError(() => error);
      })
    );
  }

  getUserPermissions(userId: number): Observable<Permission[]> {
    return this.api.get<Permission[]>(`admin/users/${userId}/permissions`).pipe(
      catchError(error => {
        console.error('Failed to load user permissions:', error);
        return throwError(() => error);
      })
    );
  }

  modifyPermission(userId: number, permissionId: number, granted: boolean): Observable<any> {
    const request: ModifyPermissionRequest = { permissionId, granted };
    return this.api.put(`admin/users/${userId}/permissions`, request).pipe(
      catchError(error => {
        console.error('Failed to modify permission:', error);
        return throwError(() => error);
      })
    );
  }
}
