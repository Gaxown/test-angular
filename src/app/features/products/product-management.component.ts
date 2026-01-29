import { Component, OnInit, computed, effect, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ProductService } from '../../core/services/product.service';
import { Product } from '../../core/models/product.model';
import { PaginationComponent } from '../../shared/pagination/pagination.component';
import { Loader } from '../../shared/loader/loader';
import { ToastService } from '../../core/services/toast.service';
import { AuthorizationService } from '../../core/auth/authorization.service';
import { IfCanDirective } from '../../shared/directives/if-can.directive';
import { ProductFormModalComponent } from './product-form-modal.component';
import { ProductConfirmModalComponent } from './product-confirm-modal.component';
import { ProductViewModalComponent } from './product-view-modal.component';

@Component({
  selector: 'app-product-management',
  standalone: true,
  imports: [
    CommonModule,
    PaginationComponent,
    Loader,
    ProductFormModalComponent,
    ProductConfirmModalComponent,
    ProductViewModalComponent,
    IfCanDirective
  ],
  templateUrl: './product-management.component.html'
})
export class ProductManagementComponent implements OnInit {
  productService = inject(ProductService);
  toastService = inject(ToastService);
  authorization = inject(AuthorizationService);

  showFormModal = signal(false);
  formMode = signal<'create' | 'edit'>('create');
  selectedProduct = signal<Product | null>(null);

  showDeleteModal = signal(false);
  productToDelete = signal<Product | null>(null);

  showViewModal = signal(false);
  productToView = signal<Product | null>(null);

  pageSizeOptions = [5, 10, 15, 25, 50];

  canRead = computed(() => this.authorization.can('PRODUIT_READ'));
  canWrite = computed(() => this.authorization.can('PRODUIT_CREATE'));

  private loadedOnce = false;

  private readonly loadEffect = effect(() => {
    if (this.canRead() && !this.loadedOnce) {
      this.loadedOnce = true;
      this.loadProducts();
    }
  });

  ngOnInit(): void {
    // no-op: effect runs immediately in injection context
  }

  loadProducts(): void {
    this.productService.loadProducts().subscribe();
  }

  openCreateModal(): void {
    this.formMode.set('create');
    this.selectedProduct.set(null);
    this.showFormModal.set(true);
  }

  openEditModal(product: Product): void {
    this.formMode.set('edit');
    this.selectedProduct.set(product);
    this.showFormModal.set(true);
  }

  closeFormModal(): void {
    this.showFormModal.set(false);
    this.selectedProduct.set(null);
  }

  saveProduct(payload: Omit<Product, 'id' | 'dateCreation' | 'dateModification'>): void {
    if (this.formMode() === 'create') {
      this.productService.createProduct(payload).subscribe({
        next: () => {
          this.toastService.success('Product created successfully');
          this.loadProducts();
          this.closeFormModal();
        },
        error: (error) => {
          this.toastService.error(error?.error?.message || 'Failed to create product');
        }
      });
      return;
    }

    const product = this.selectedProduct();
    if (!product?.id) return;

    const updatePayload = { ...payload } as Partial<Product>;
    delete updatePayload.reference;

    this.productService.updateProduct(product.id, updatePayload).subscribe({
      next: () => {
        this.toastService.success('Product updated successfully');
        this.closeFormModal();
      },
      error: (error) => this.toastService.error(error?.error?.message || 'Failed to update product')
    });
  }

  viewProduct(product: Product): void {
    this.productToView.set(product);
    this.showViewModal.set(true);
  }

  requestDelete(product: Product): void {
    this.productToDelete.set(product);
    this.showDeleteModal.set(true);
  }

  cancelDelete(): void {
    this.showDeleteModal.set(false);
    this.productToDelete.set(null);
  }

  confirmDelete(): void {
    const product = this.productToDelete();
    if (!product?.id) return;

    this.cancelDelete();
    this.productService.deleteProduct(product.id).subscribe({
      next: () => {
        this.toastService.success('Product deleted successfully');
        const currentPage = this.productService.currentPage();
        const totalOnPage = this.productService.products().length;
        const targetPage = totalOnPage <= 1 && currentPage > 0 ? currentPage - 1 : currentPage;
        this.productService.loadProducts(targetPage, this.productService.pageSize()).subscribe();
      },
      error: (error) => this.toastService.error(error?.error?.message || 'Failed to delete product')
    });
  }

  changePageSize(event: Event): void {
    const select = event.target as HTMLSelectElement;
    this.productService.setPageSize(+select.value);
  }

  formatDate(value?: string): string {
    if (!value) return '-';
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return value;
    return date.toLocaleDateString();
  }
}
