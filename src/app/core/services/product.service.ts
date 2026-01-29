import { Injectable, inject } from '@angular/core';
import { HttpParams } from '@angular/common/http';
import { Observable, catchError, tap, throwError } from 'rxjs';
import { ApiService } from './api.service';
import { PaginationStore, PaginatedResponse } from './pagination.store';
import { CreateProductRequest, Product, UpdateProductRequest } from '../models/product.model';

interface ProductPageResponse {
  content: Product[];
  totalPages: number;
  totalElements: number;
  size: number;
  number: number;
}

@Injectable({
  providedIn: 'root'
})
export class ProductService {
  private readonly api = inject(ApiService);
  private readonly pagination = new PaginationStore<Product>();

  readonly products = this.pagination.items;
  readonly currentPage = this.pagination.currentPage;
  readonly pageSize = this.pagination.pageSize;
  readonly totalPages = this.pagination.totalPages;
  readonly totalElements = this.pagination.totalElements;
  readonly isLoading = this.pagination.isLoading;
  readonly error = this.pagination.error;
  readonly hasNextPage = this.pagination.hasNextPage;
  readonly hasPreviousPage = this.pagination.hasPreviousPage;
  readonly pageInfo = this.pagination.pageInfo;

  loadProducts(page = 0, size = 5, sort = 'nom,desc'): Observable<PaginatedResponse<Product>> {
    this.pagination.setLoading();

    let params = new HttpParams()
      .set('page', page.toString())
      .set('size', size.toString());

    if (sort) {
      params = params.append('sort', sort);
    }

    return this.api.get<PaginatedResponse<Product>>('produits', params).pipe(
      tap(response => {
        console.log(response);
        this.pagination.setData(response)
      }),
      catchError(error => {
        this.pagination.setError('Failed to load products. Please try again.');
        return throwError(() => error);
      })
    );
  }

  createProduct(request: CreateProductRequest): Observable<Product> {
    return this.api.post<Product>('produits', request).pipe(
      catchError(error => throwError(() => error))
    );
  }

  updateProduct(id: number, request: UpdateProductRequest): Observable<Product> {
    return this.api.put<Product>(`produits/${id}`, request).pipe(
      tap(updated => {
        this.pagination.updateItem(
          item => item.id === id,
          () => updated
        );
      }),
      catchError(error => throwError(() => error))
    );
  }

  deleteProduct(id: number): Observable<unknown> {
    return this.api.delete(`produits/${id}`).pipe(
      catchError(error => throwError(() => error))
    );
  }

  setPage(page: number): void {
    this.loadProducts(page, this.pageSize()).subscribe();
  }

  setPageSize(size: number): void {
    this.loadProducts(0, size).subscribe();
  }

  private toPagination(response: ProductPageResponse): PaginatedResponse<Product> {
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
