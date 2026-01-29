import { Injectable, inject, signal } from '@angular/core';
import { Observable, tap, catchError, throwError } from 'rxjs';
import { ApiService } from './api.service';
import { StatisticsResponseDTO } from '../models/statistics.model';

@Injectable({
  providedIn: 'root'
})
export class StatisticsService {
  private readonly api = inject(ApiService);

  readonly statistics = signal<StatisticsResponseDTO | null>(null);
  readonly isLoading = signal(false);
  readonly error = signal<string | null>(null);

  loadStatistics(): Observable<StatisticsResponseDTO> {
    this.isLoading.set(true);
    this.error.set(null);

    return this.api.get<StatisticsResponseDTO>('statistics').pipe(
      tap(data => {
        this.statistics.set(data);
        this.isLoading.set(false);
      }),
      catchError(error => {
        this.error.set('Failed to load statistics');
        this.isLoading.set(false);
        return throwError(() => error);
      })
    );
  }
}
