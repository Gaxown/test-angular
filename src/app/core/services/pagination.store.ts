import { signal, computed } from '@angular/core';

export interface PaginatedResponse<T> {
  content: T[];
  page:{
    totalPages: number;
    totalElements: number;
    size: number;
    number: number;
  }
}

export interface PaginationState<T> {
  data: PaginatedResponse<T> | null;
  isLoading: boolean;
  error: string | null;
}

export class PaginationStore<T> {
  private state = signal<PaginationState<T>>({
    data: null,
    isLoading: false,
    error: null
  });

  readonly items = computed(() => this.state().data?.content ?? []);
  readonly currentPage = computed(() => this.state().data?.page.number ?? 0);
  readonly pageSize = computed(() => this.state().data?.page.size ?? 10);
  readonly totalPages = computed(() => this.state().data?.page.totalPages ?? 0);
  readonly totalElements = computed(() => this.state().data?.page.totalElements ?? 0);
  readonly isLoading = computed(() => this.state().isLoading);
  readonly error = computed(() => this.state().error);

  readonly hasNextPage = computed(() => {
    const data = this.state().data;
    return data ? data.page.number < data.page.totalPages - 1 : false;
  });

  readonly hasPreviousPage = computed(() => {
    const data = this.state().data;
    return data ? data.page.number > 0 : false;
  });

  readonly pageInfo = computed(() => {
    const data = this.state().data;
    return data ? `Page ${data.page.number + 1} of ${data.page.totalPages}` : 'No data';
  });

  setLoading(): void {
    this.state.update(state => ({ ...state, isLoading: true, error: null }));
  }

  setData(data: PaginatedResponse<T>): void {
    this.state.set({ data, isLoading: false, error: null });
  }

  setError(error: string): void {
    this.state.update(state => ({ ...state, isLoading: false, error }));
  }

  updateItem(predicate: (item: T) => boolean, updater: (item: T) => T): void {
    this.state.update(state => {
      if (!state.data) return state;
      return {
        ...state,
        data: {
          ...state.data,
          content: state.data.content.map(item => predicate(item) ? updater(item) : item)
        }
      };
    });
  }

  reset(): void {
    this.state.set({ data: null, isLoading: false, error: null });
  }
}
