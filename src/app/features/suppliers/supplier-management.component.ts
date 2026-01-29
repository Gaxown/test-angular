import { Component, computed, effect, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SupplierService } from '../../core/services/supplier.service';
import { Supplier } from '../../core/models/supplier.model';
import { PaginationComponent } from '../../shared/pagination/pagination.component';
import { Loader } from '../../shared/loader/loader';
import { SupplierFormModalComponent } from './supplier-form-modal/supplier-form-modal.component';
import { ConfirmModalComponent } from './confirm-modal/confirm-modal.component';
import { ToastService } from '../../core/services/toast.service';
import { AuthorizationService } from '../../core/auth/authorization.service';
import { IfCanDirective } from '../../shared/directives/if-can.directive';
import { SupplierViewModalComponent } from './supplier-view-modal/supplier-view-modal.component';

@Component({
  selector: 'app-supplier-management',
  standalone: true,
  imports: [
    CommonModule,
    PaginationComponent,
    Loader,
    SupplierFormModalComponent,
    ConfirmModalComponent,
    SupplierViewModalComponent,
    IfCanDirective
  ],
  templateUrl: './supplier-management.component.html'
})
export class SupplierManagementComponent {
  supplierService = inject(SupplierService);
  toastService = inject(ToastService);
  authorization = inject(AuthorizationService);

  showFormModal = signal(false);
  formMode = signal<'create' | 'edit'>('create');
  selectedSupplier = signal<Supplier | null>(null);

  showDeleteModal = signal(false);
  supplierToDelete = signal<Supplier | null>(null);

  showViewModal = signal(false);
  supplierToView = signal<Supplier | null>(null);

  pageSizeOptions = [5, 10, 15, 25, 50];

  canRead = computed(() => this.authorization.can('FOURNISSEUR_READ'));

  private loadedOnce = false;

  constructor() {
    effect(() => {
      if (this.canRead() && !this.loadedOnce) {
        this.loadedOnce = true;
        this.loadSuppliers();
      }
    });
  }

  loadSuppliers(): void {
    this.supplierService.loadSuppliers().subscribe();
  }

  openCreateModal(): void {
    this.formMode.set('create');
    this.selectedSupplier.set(null);
    this.showFormModal.set(true);
  }

  openEditModal(supplier: Supplier): void {
    this.formMode.set('edit');
    this.selectedSupplier.set(supplier);
    this.showFormModal.set(true);
  }

  closeFormModal(): void {
    this.showFormModal.set(false);
    this.selectedSupplier.set(null);
  }

  saveSupplier(payload: Omit<Supplier, 'id' | 'dateCreation' | 'dateModification'>): void {
    if (this.formMode() === 'create') {
      this.supplierService.createSupplier(payload).subscribe({
        next: () => {
          this.toastService.success('Supplier created successfully');
          this.loadSuppliers();
          this.closeFormModal();
        },
        error: () => this.toastService.error('Failed to create supplier')
      });
      return;
    }

    const supplier = this.selectedSupplier();
    if (!supplier?.id) return;

    this.supplierService.updateSupplier(supplier.id, payload).subscribe({
      next: () => {
        this.toastService.success('Supplier updated successfully');
        this.closeFormModal();
      },
      error: () => this.toastService.error('Failed to update supplier')
    });
  }

  requestDelete(supplier: Supplier): void {
    this.supplierToDelete.set(supplier);
    this.showDeleteModal.set(true);
  }

  viewSupplier(supplier: Supplier): void {
    this.supplierToView.set(supplier);
    this.showViewModal.set(true);
  }

  cancelDelete(): void {
    this.showDeleteModal.set(false);
    this.supplierToDelete.set(null);
  }

  confirmDelete(): void {
    const supplier = this.supplierToDelete();
    if (!supplier?.id) return;

    this.cancelDelete();
    this.supplierService.deleteSupplier(supplier.id).subscribe({
      next: () => {
        this.toastService.success('Supplier deleted successfully');
        const currentPage = this.supplierService.currentPage();
        const totalOnPage = this.supplierService.pagedSuppliers().length;
        const targetPage = totalOnPage <= 1 && currentPage > 0 ? currentPage - 1 : currentPage;
        this.supplierService.loadSuppliers(targetPage, this.supplierService.pageSize()).subscribe();
      },
      error: () => this.toastService.error('Failed to delete supplier')
    });
  }

  changePageSize(event: Event): void {
    const select = event.target as HTMLSelectElement;
    this.supplierService.setPageSize(+select.value);
  }

  formatDate(value?: string): string {
    if (!value) return '-';
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return value;
    return date.toLocaleDateString();
  }
}
