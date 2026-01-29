import { Component, inject, input, output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { UserManagementService } from '../../../../../core/services/user-management.service';
import { User } from '../../../../../core/models/user.model';
import { UserRole } from '../../../../../core/models/index.model';
import {Loader} from '../../../../../shared/loader/loader';

@Component({
  selector: 'app-user-list',
  standalone: true,
  imports: [CommonModule, Loader],
  templateUrl: './user-list.component.html'
})
export class UserListComponent {
  userService = inject(UserManagementService);


  users = input.required<User[]>();
  sortField = input<string>();
  sortDirection = input<'asc' | 'desc'>();
  roleOptions = input.required<{value: UserRole, label: string}[]>();

  sortChanged = output<string>();
  roleChanged = output<{user: User, role: UserRole}>();
  managePermissions = output<User>();

  onSortBy(field: string): void {
    this.sortChanged.emit(field);
  }

  onRoleChange(user: User, event: Event): void {
    const select = event.target as HTMLSelectElement;
    const role = select.value as UserRole;
    if (role) {
      this.roleChanged.emit({ user, role });
    }
  }

  onManagePermissions(user: User): void {
    this.managePermissions.emit(user);
  }

}
