import { Component, OnInit, computed, effect, inject, signal } from '@angular/core';
import { CommonModule, DatePipe, DecimalPipe } from '@angular/common';
import { OrderService } from '../../core/services/order.service';
import { SupplierService } from '../../core/services/supplier.service';
import { ProductService } from '../../core/services/product.service';
import { Order, OrderStatus, CreateOrderLine, CreateOrderRequest } from '../../core/models/order.model';
import { PaginationComponent } from '../../shared/pagination/pagination.component';
import { Loader } from '../../shared/loader/loader';
import { ToastService } from '../../core/services/toast.service';
import { AuthorizationService } from '../../core/auth/authorization.service';
import { IfCanDirective } from '../../shared/directives/if-can.directive';
import { OrderFormModalComponent } from './order-form-modal.component';
import { OrderConfirmModalComponent } from './order-confirm-modal.component';
import { OrderViewModalComponent } from './order-view-modal.component';

@Component({
  selector: 'app-order-management',
  standalone: true,
  imports: [
    CommonModule,
    DatePipe,
    DecimalPipe,
    PaginationComponent,
    Loader,
    OrderFormModalComponent,
    OrderConfirmModalComponent,
    OrderViewModalComponent,
    IfCanDirective
  ],
  templateUrl: './order-management.component.html'
})
export class OrderManagementComponent implements OnInit {
  orderService = inject(OrderService);
  supplierService = inject(SupplierService);
  productService = inject(ProductService);
  toastService = inject(ToastService);
  authorization = inject(AuthorizationService);

  showFormModal = signal(false);
  formMode = signal<'create' | 'edit'>('create');
  selectedOrder = signal<Order | null>(null);

  showDeleteModal = signal(false);
  orderToDelete = signal<Order | null>(null);

  showViewModal = signal(false);
  orderToView = signal<Order | null>(null);

  pageSizeOptions = [5, 10, 15, 25, 50];

  canRead = computed(() => this.authorization.can('COMMANDE_READ'));
  canCreate = computed(() => this.authorization.can('COMMANDE_CREATE'));
  canCancel = computed(() => this.authorization.can('COMMANDE_CANCEL'));
  canValidate = computed(() => this.authorization.can('COMMANDE_VALIDATE'));
  canReceive = computed(() => this.authorization.can('COMMANDE_RECEIVE'));

  private loadedOnce = false;

  constructor() {
    effect(() => {
      if (this.canRead() && !this.loadedOnce) {
        this.loadedOnce = true;
        this.loadOrders();
      }
    });
  }

  ngOnInit(): void {}

  loadOrders(): void {
    this.orderService.loadOrders().subscribe();
  }

  openCreateModal(): void {
    this.formMode.set('create');
    this.selectedOrder.set(null);
    this.showFormModal.set(true);
    this.preloadFormData();
  }

  openEditModal(order: Order): void {
    if (order.statut !== 'EN_ATTENTE') {
      this.toastService.warning('Only pending orders can be edited');
      return;
    }
    this.formMode.set('edit');
    this.selectedOrder.set(order);
    this.showFormModal.set(true);
    this.preloadFormData();
  }

  closeFormModal(): void {
    this.showFormModal.set(false);
    this.selectedOrder.set(null);
  }

  viewOrder(order: Order): void {
    this.orderToView.set(order);
    this.showViewModal.set(true);
  }

  requestDelete(order: Order): void {
    this.orderToDelete.set(order);
    this.showDeleteModal.set(true);
  }

  cancelDelete(): void {
    this.showDeleteModal.set(false);
    this.orderToDelete.set(null);
  }

  confirmDelete(): void {
    const order = this.orderToDelete();
    if (!order?.id) return;

    this.cancelDelete();
    this.orderService.deleteOrder(order.id).subscribe({
      next: () => {
        this.toastService.success('Order cancelled successfully');
        const currentPage = this.orderService.currentPage();
        const totalOnPage = this.orderService.orders().length;
        const targetPage = totalOnPage <= 1 && currentPage > 0 ? currentPage - 1 : currentPage;
        this.orderService.loadOrders(targetPage, this.orderService.pageSize()).subscribe();
      },
      error: (error) => this.toastService.error(error?.error?.message || 'Failed to cancel order')
    });
  }

  validateOrder(order: Order): void {
    if (order.statut !== 'EN_ATTENTE') {
      this.toastService.warning('Only pending orders can be validated');
      return;
    }
    this.orderService.validateOrder(order.id).subscribe({
      next: () => this.toastService.success('Order validated successfully'),
      error: (error) => this.toastService.error(error?.error?.message || 'Failed to validate order')
    });
  }

  receiveOrder(order: Order): void {
    if (order.statut !== 'VALIDEE') {
      this.toastService.warning('Only validated orders can be received');
      return;
    }
    this.orderService.receiveOrder(order.id).subscribe({
      next: () => this.toastService.success('Order received successfully'),
      error: (error) => this.toastService.error(error?.error?.message || 'Failed to receive order')
    });
  }

  saveOrder(payload: CreateOrderRequest): void {
    if (this.formMode() === 'create') {
      this.orderService.createOrder(payload).subscribe({
        next: () => {
          this.toastService.success('Order created successfully');
          this.loadOrders();
          this.closeFormModal();
        },
        error: (error) => this.toastService.error(error?.error?.message || 'Failed to create order')
      });
      return;
    }

    const order = this.selectedOrder();
    if (!order?.id) return;

    this.orderService.updateOrder(order.id, payload).subscribe({
      next: () => {
        this.toastService.success('Order updated successfully');
        this.closeFormModal();
      },
      error: (error) => this.toastService.error(error?.error?.message || 'Failed to update order')
    });
  }

  changePageSize(event: Event): void {
    const select = event.target as HTMLSelectElement;
    this.orderService.setPageSize(+select.value);
  }

  badgeClass(status: OrderStatus): string {
    switch (status) {
      case 'VALIDEE':
        return 'border-[#3EC4A5] bg-[#A6E7D8] text-[#008767]';
      case 'LIVREE':
        return 'border-[#3B82F6] bg-[#BFDBFE] text-[#1D4ED8]';
      case 'ANNULEE':
        return 'border-[#EF4444] bg-[#FECACA] text-[#B91C1C]';
      default:
        return 'border-[#F59E0B] bg-[#FDE68A] text-[#B45309]';
    }
  }

  canEditOrder(order: Order): boolean {
    return order.statut === 'EN_ATTENTE' && this.canCreate();
  }

  canValidateOrder(order: Order): boolean {
    return order.statut === 'EN_ATTENTE' && this.canValidate();
  }

  canReceiveOrder(order: Order): boolean {
    return order.statut === 'VALIDEE' && this.canReceive();
  }

  canCancelOrder(order: Order): boolean {
    return order.statut !== 'LIVREE' && this.canCancel();
  }

  private preloadFormData(): void {
    this.supplierService.loadSuppliers(0, 100).subscribe();
    this.productService.loadProducts(0, 100).subscribe();
  }
}
