import { Component, input, output, computed } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-pagination',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './pagination.component.html'
})
export class PaginationComponent {
  // Inputs
  currentPage = input.required<number>();
  pageSize = input.required<number>();
  totalPages = input.required<number>();
  totalElements = input.required<number>();
  hasNextPage = input.required<boolean>();
  hasPreviousPage = input.required<boolean>();

  // Outputs
  pageChange = output<number>();

  Math = Math;

  pageInfo = computed(() => {
    const current = this.currentPage();
    const total = this.totalPages();
    return `Page ${current + 1} of ${total}`;
  });

  getPageNumbers(): number[] {
    const total = this.totalPages();
    const current = this.currentPage();
    const pages: number[] = [];

    if (total <= 7) {
      for (let i = 0; i < total; i++) {
        pages.push(i);
      }
    } else {
      if (current < 3) {
        pages.push(0, 1, 2, 3, -1, total - 1);
      } else if (current > total - 4) {
        pages.push(0, -1, total - 4, total - 3, total - 2, total - 1);
      } else {
        pages.push(0, -1, current - 1, current, current + 1, -1, total - 1);
      }
    }

    return pages;
  }

  goToPage(page: number): void {
    if (page >= 0 && page < this.totalPages()) {
      this.pageChange.emit(page);
    }
  }

  nextPage(): void {
    if (this.hasNextPage()) {
      this.pageChange.emit(this.currentPage() + 1);
    }
  }

  previousPage(): void {
    if (this.hasPreviousPage()) {
      this.pageChange.emit(this.currentPage() - 1);
    }
  }
}
