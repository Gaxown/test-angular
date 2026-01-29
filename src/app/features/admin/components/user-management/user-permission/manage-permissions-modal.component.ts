import { Component, input, output, inject, signal, computed, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { UserManagementService } from '../../../../../core/services/user-management.service';
import { ToastService } from '../../../../../core/services/toast.service';
import { User } from '../../../../../core/models/user.model';
import { Permission, ALL_PERMISSIONS } from '../../../../../core/models/index.model';
import { Loader } from '../../../../../shared/loader/loader';

@Component({
  selector: 'app-manage-permissions-modal',
  standalone: true,
  imports: [CommonModule, FormsModule, Loader],
  templateUrl: './manage-permissions-modal.component.html'
})
export class ManagePermissionsModalComponent implements OnInit {
  user = input.required<User>();
  close = output<void>();
  permissionsUpdated = output<void>();

  private userService = inject(UserManagementService);
  private toastService = inject(ToastService);

  // User's current permissions
  permissions = signal<Permission[]>([]);
  isLoading = signal(false);
  errorMessage = signal<string | null>(null);
  readonly allPermissions = ALL_PERMISSIONS;

  // Track which permissions are being added/removed
  updatingPermissions = signal<Set<string>>(new Set());

  // Selected permission from dropdown
  selectedPermissionName = signal<string>('');

  // Computed: available permissions (all minus user's current)
  availablePermissions = computed(() => {
    const userPermNames = new Set(this.permissions().map(p => p.name));
    return ALL_PERMISSIONS.filter(p => !userPermNames.has(p.name));
  });

  permissionSet = computed(() => new Set(this.permissions().map(p => p.name)));

  ngOnInit(): void {
    this.loadPermissions();
  }

  loadPermissions(): void {
    this.isLoading.set(true);
    this.errorMessage.set(null);

    this.userService
      .getUserPermissions(this.user().id)
      .subscribe({
        next: (perms) => {
          this.permissions.set(perms);
          this.isLoading.set(false);
        },
        error: (error) => {
          this.errorMessage.set(error.message || 'Failed to load permissions');
          this.isLoading.set(false);
        }
      });
  }

  addPermission(): void {
    const permName = this.selectedPermissionName();
    if (!permName) return;

    const permission = ALL_PERMISSIONS.find(p => p.name === permName);
    if (!permission) return;

    // Add to updating set
    const updating = new Set(this.updatingPermissions());
    updating.add(permission.name);
    this.updatingPermissions.set(updating);

    // Optimistic update - add to permissions list
    this.permissions.update(perms => [...perms, permission]);
    this.selectedPermissionName.set('');

    // Make API call
    this.userService.modifyPermission(
      this.user().id,
      permission.id,
      true
    ).subscribe({
      next: () => {
        this.removeFromUpdating(permission.name);
        this.toastService.success(`Permission "${permission.name}" added`);
        this.permissionsUpdated.emit();
      },
      error: (error) => {
        // Rollback on error
        this.permissions.update(perms => perms.filter(p => p.name !== permission.name));
        this.removeFromUpdating(permission.name);
        this.toastService.error(`Failed to add permission: ${error.message || 'Unknown error'}`);
      }
    });
  }

  togglePermission(permission: Permission): void {
    const hasIt = this.permissionSet().has(permission.name);
    if (hasIt) {
      this.removePermission(permission);
      return;
    }
    this.selectedPermissionName.set(permission.name);
    this.addPermission();
  }

  removePermission(permission: Permission): void {
    // Add to updating set
    const updating = new Set(this.updatingPermissions());
    updating.add(permission.name);
    this.updatingPermissions.set(updating);

    // Optimistic update - remove from permissions list
    const previousPermissions = this.permissions();
    this.permissions.update(perms => perms.filter(p => p.name !== permission.name));

    // Make API call
    this.userService.modifyPermission(
      this.user().id,
      permission.id,
      false
    ).subscribe({
      next: () => {
        this.removeFromUpdating(permission.name);
        this.toastService.success(`Permission "${permission.name}" removed`);
        this.permissionsUpdated.emit();
      },
      error: (error) => {
        // Rollback on error
        this.permissions.set(previousPermissions);
        this.removeFromUpdating(permission.name);
        this.toastService.error(`Failed to remove permission: ${error.message || 'Unknown error'}`);
      }
    });
  }

  private removeFromUpdating(permName: string): void {
    const updating = new Set(this.updatingPermissions());
    updating.delete(permName);
    this.updatingPermissions.set(updating);
  }

  isUpdating(permName: string): boolean {
    return this.updatingPermissions().has(permName);
  }

  onBackdropClick(event: MouseEvent): void {
    if (event.target === event.currentTarget) {
      this.close.emit();
    }
  }
}
