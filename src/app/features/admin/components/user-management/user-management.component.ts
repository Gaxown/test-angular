import { Component, inject, signal, OnInit, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { UserManagementService } from '../../../../core/services/user-management.service';
import { UserListComponent } from './user-list/user-list.component';
import { ManagePermissionsModalComponent } from './user-permission/manage-permissions-modal.component';
import { PaginationComponent } from '../../../../shared/pagination/pagination.component';
import { ToastService } from '../../../../core/services/toast.service';
import { User } from '../../../../core/models/user.model';
import { UserRole } from '../../../../core/models/index.model';

@Component({
  selector: 'app-user-management',
  standalone: true,
  imports: [
    CommonModule,
    UserListComponent,
    ManagePermissionsModalComponent,
    PaginationComponent
  ],
  templateUrl: './user-management.component.html'
})
export class UserManagementComponent implements OnInit {
  userService = inject(UserManagementService);
  route = inject(ActivatedRoute);
  router = inject(Router);
  toastService = inject(ToastService);

  sortField = signal<string>('id');
  sortDirection = signal<'asc' | 'desc'>('asc');
  selectedUser = signal<User | null>(null);
  showPermissionsModal = signal(false);
  selectedRole = signal<string>('');

  pageSizeOptions = [5, 10, 15, 25, 50];

  roleOptions = [
    { value: UserRole.ADMIN, label: 'Admin' },
    { value: UserRole.RESPONSABLE_ACHATS, label: 'Purchase Manager' },
    { value: UserRole.MAGASINIER, label: 'Warehouse Manager' },
    { value: UserRole.CHEF_ATELIER, label: 'Workshop Manager' }
  ];


  filteredUsers = computed(() => {
    const allUsers = this.userService.users();
    const role = this.selectedRole();

    if (!role) {
      return allUsers;
    }

    return allUsers.filter(user => user.roleName === role);
  });

  ngOnInit(): void {
    this.route.queryParams.subscribe(params => {
      const page = params['page'] ? +params['page'] : 0;
      const size = params['size'] ? +params['size'] : 10;
      const sort = params['sort'] || 'id,asc';
      const role = params['role'] || '';

      const [field, direction] = sort.split(',');
      this.sortField.set(field);
      this.sortDirection.set(direction as 'asc' | 'desc');
      this.selectedRole.set(role);

      this.loadUsers(page, size, sort);
    });
  }

  loadUsers(page = 0, size = 10, sort?: string): void {
    const sortParam = sort || `${this.sortField()},${this.sortDirection()}`;
    this.userService.getAllUsers(page, size, sortParam).subscribe();
  }

  sortBy(field: string): void {
    if (this.sortField() === field) {
      this.sortDirection.set(this.sortDirection() === 'asc' ? 'desc' : 'asc');
    } else {
      this.sortField.set(field);
      this.sortDirection.set('asc');
    }
    this.updateUrl(0);
  }

  updateUrl(page: number): void {
    const queryParams: any = {
      page,
      size: this.userService.pageSize(),
      sort: `${this.sortField()},${this.sortDirection()}`
    };

    // Only add role param if a role is selected
    if (this.selectedRole()) {
      queryParams.role = this.selectedRole();
    }

    this.router.navigate([], {
      relativeTo: this.route,
      queryParams,
      queryParamsHandling: 'merge'
    });
  }

  refreshUsers(): void {
    this.updateUrl(this.userService.currentPage());
  }

  nextPage(): void {
    if (this.userService.hasNextPage()) {
      this.updateUrl(this.userService.currentPage() + 1);
    }
  }

  previousPage(): void {
    if (this.userService.hasPreviousPage()) {
      this.updateUrl(this.userService.currentPage() - 1);
    }
  }

  goToPage(page: number): void {
    if (page >= 0 && page < this.userService.totalPages()) {
      this.updateUrl(page);
    }
  }

  changePageSize(event: Event): void {
    const select = event.target as HTMLSelectElement;
    const newSize = +select.value;

    const queryParams: any = {
      page: 0,
      size: newSize,
      sort: `${this.sortField()},${this.sortDirection()}`
    };

    if (this.selectedRole()) {
      queryParams.role = this.selectedRole();
    }

    this.router.navigate([], {
      relativeTo: this.route,
      queryParams,
      queryParamsHandling: 'merge'
    });
  }

  changeRoleFilter(event: Event): void {
    const select = event.target as HTMLSelectElement;
    const newRole = select.value;
    this.selectedRole.set(newRole);

    const queryParams: any = {
      page: this.userService.currentPage(),
      size: this.userService.pageSize(),
      sort: `${this.sortField()},${this.sortDirection()}`
    };

    if (newRole) {
      queryParams.role = newRole;
    } else {
      // Remove role param when "All Roles" is selected
      queryParams.role = null;
    }

    this.router.navigate([], {
      relativeTo: this.route,
      queryParams,
      queryParamsHandling: 'merge'
    });
  }

  onRoleChanged(event: {user: User, role: UserRole}): void {
    const roleId = this.userService.getRoleId(event.role);
    this.userService.assignRole(event.user.id, roleId).subscribe({
      next: () => {
        this.toastService.success('Role assigned successfully');
        this.refreshUsers();
      },
      error: () => {
        this.toastService.error('Failed to assign role');
      }
    });
  }

  openPermissionsModal(user: User): void {
    this.selectedUser.set(user);
    this.showPermissionsModal.set(true);
  }

  closePermissionsModal(): void {
    this.showPermissionsModal.set(false);
    this.selectedUser.set(null);
  }

  onPermissionsUpdated(): void {
    this.closePermissionsModal();
    this.toastService.success('Permissions updated successfully');
  }

  getPageNumbers(): number[] {
    const total = this.userService.totalPages();
    const current = this.userService.currentPage();
    const pages: number[] = [];

    if (total <= 7) {
      for (let i = 0; i < total; i++) {
        pages.push(i);
      }
    } else {
      if (current < 3) {
        pages.push(0, 1, 2, 3, -1, total - 1);
      } else if (current > total - 4) {
        pages.push(0, -1, total - 4, total - 3, total - 2, total - 1);
      } else {
        pages.push(0, -1, current - 1, current, current + 1, -1, total - 1);
      }
    }

    return pages;
  }
}
