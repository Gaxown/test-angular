import { Injectable, inject } from '@angular/core';
import { HttpParams } from '@angular/common/http';
import { Observable, catchError, tap, throwError } from 'rxjs';
import { ApiService } from './api.service';
import { PaginationStore, PaginatedResponse } from './pagination.store';
import { CreateOrderRequest, Order, UpdateOrderRequest } from '../models/order.model';

interface OrderPageResponse {
  content: Order[];
  totalElements: number;
  totalPages: number;
  size: number;
  number: number;
  first: boolean;
  last: boolean;
}

@Injectable({
  providedIn: 'root'
})
export class OrderService {
  private readonly api = inject(ApiService);
  private readonly pagination = new PaginationStore<Order>();

  readonly orders = this.pagination.items;
  readonly currentPage = this.pagination.currentPage;
  readonly pageSize = this.pagination.pageSize;
  readonly totalPages = this.pagination.totalPages;
  readonly totalElements = this.pagination.totalElements;
  readonly isLoading = this.pagination.isLoading;
  readonly error = this.pagination.error;
  readonly hasNextPage = this.pagination.hasNextPage;
  readonly hasPreviousPage = this.pagination.hasPreviousPage;
  readonly pageInfo = this.pagination.pageInfo;

  loadOrders(
    page = 0,
    size = 5,
    sort = 'numeroCommande',
    direction: 'ASC' | 'DESC' = 'DESC'
  ): Observable<OrderPageResponse> {
    this.pagination.setLoading();

    let params = new HttpParams()
      .set('page', page.toString())
      .set('size', size.toString())
      .set('sort', sort)
      .set('direction', direction);

    return this.api.get<OrderPageResponse>('commandes', params).pipe(
      tap(response => this.pagination.setData(this.toPagination(response))),
      catchError(error => {
        this.pagination.setError('Failed to load orders. Please try again.');
        return throwError(() => error);
      })
    );
  }

  createOrder(request: CreateOrderRequest): Observable<Order> {
    return this.api.post<Order>('commandes', request).pipe(
      catchError(error => throwError(() => error))
    );
  }

  updateOrder(id: number, request: UpdateOrderRequest): Observable<Order> {
    return this.api.put<Order>(`commandes/${id}`, request).pipe(
      tap(updated => {
        this.pagination.updateItem(
          item => item.id === id,
          () => updated
        );
      }),
      catchError(error => throwError(() => error))
    );
  }

  deleteOrder(id: number): Observable<unknown> {
    return this.api.delete(`commandes/${id}`).pipe(
      catchError(error => throwError(() => error))
    );
  }

  validateOrder(id: number): Observable<Order> {
    return this.api.put<Order>(`commandes/${id}/valider`, {}).pipe(
      tap(updated => {
        this.pagination.updateItem(
          item => item.id === id,
          () => updated
        );
      }),
      catchError(error => throwError(() => error))
    );
  }

  receiveOrder(id: number): Observable<Order> {
    return this.api.put<Order>(`commandes/${id}/reception`, {}).pipe(
      tap(updated => {
        this.pagination.updateItem(
          item => item.id === id,
          () => updated
        );
      }),
      catchError(error => throwError(() => error))
    );
  }

  setPage(page: number): void {
    this.loadOrders(page, this.pageSize()).subscribe();
  }

  setPageSize(size: number): void {
    this.loadOrders(0, size).subscribe();
  }

  private toPagination(response: OrderPageResponse): PaginatedResponse<Order> {
    return {
      content: response.content,
      page: {
        totalPages: response.totalPages,
        totalElements: response.totalElements,
        size: response.size,
        number: response.number
      }
    };
  }
}
