import { Injectable, inject } from '@angular/core';
import { Observable, tap, catchError, throwError } from 'rxjs';
import { ApiService } from './api.service';
import { CreateSupplierRequest, Supplier, UpdateSupplierRequest } from '../models/supplier.model';
import {PaginatedResponse, PaginationStore} from './pagination.store';
import { HttpParams } from '@angular/common/http';

@Injectable({
  providedIn: 'root'
})
export class SupplierService {
  private readonly api = inject(ApiService);
  private readonly pagination = new PaginationStore<Supplier>();

  readonly suppliers = this.pagination.items;
  readonly currentPage = this.pagination.currentPage;
  readonly pageSize = this.pagination.pageSize;
  readonly totalPages = this.pagination.totalPages;
  readonly totalElements = this.pagination.totalElements;
  readonly isLoading = this.pagination.isLoading;
  readonly error = this.pagination.error;
  readonly hasNextPage = this.pagination.hasNextPage;
  readonly hasPreviousPage = this.pagination.hasPreviousPage;
  readonly pageInfo = this.pagination.pageInfo;
  readonly pagedSuppliers = this.pagination.items;

  loadSuppliers(page = 0, size = 5, sort?: string): Observable<PaginatedResponse<Supplier>> {
    this.pagination.setLoading();

    let params = new HttpParams()
      .set('page', page.toString())
      .set('size', size.toString());

    if (sort) {
      params = params.set('sort', sort);
    }

    return this.api.get<PaginatedResponse<Supplier>>('fournisseurs', params).pipe(
      tap(response => this.pagination.setData(response)),
      catchError(error => {
        this.pagination.setError('Failed to load suppliers. Please try again.');
        return throwError(() => error);
      })
    );
  }

  setPage(page: number): void {
    this.loadSuppliers(page, this.pageSize()).subscribe();
  }

  setPageSize(size: number): void {
    this.loadSuppliers(0, size).subscribe();
  }

  createSupplier(request: CreateSupplierRequest): Observable<Supplier> {
    return this.api.post<Supplier>('fournisseurs', request).pipe(
      catchError(error => throwError(() => error))
    );
  }

  updateSupplier(id: number, request: UpdateSupplierRequest): Observable<Supplier> {
    return this.api.put<Supplier>(`fournisseurs/${id}`, request).pipe(
      tap(updated => {
        this.pagination.updateItem(
          item => item.id === id,
          () => updated
        );
      }),
      catchError(error => throwError(() => error))
    );
  }

  deleteSupplier(id: number): Observable<unknown> {
    return this.api.delete(`fournisseurs/${id}`).pipe(
      catchError(error => throwError(() => error))
    );
  }
}
