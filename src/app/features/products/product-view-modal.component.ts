import { Component, input, output } from '@angular/core';
import { Product } from '../../core/models/product.model';

@Component({
  selector: 'app-product-view-modal',
  standalone: true,
  template: `
    <div
      class="fixed inset-0 bg-black/20 flex items-center justify-center z-50"
      (click)="onBackdrop($event)"
    >
      <div
        class="bg-white w-full max-w-lg rounded-lg shadow-lg border border-notion-border overflow-hidden"
        (click)="$event.stopPropagation()"
      >
        <div class="px-6 py-4 border-b border-notion-border flex items-center justify-between">
          <h2 class="text-lg font-semibold text-black">Product details</h2>
          <button
            (click)="close.emit()"
            class="text-notion-text-secondary hover:text-black text-sm transition-colors duration-150"
          >
            Close
          </button>
        </div>
        <div class="p-6 space-y-3 text-sm text-notion-text-secondary">
          <div class="grid grid-cols-2 gap-4">
            <div>
              <span class="font-medium text-black">Reference:</span>
              {{ product()?.reference || '-' }}
            </div>
            <div><span class="font-medium text-black">Name:</span> {{ product()?.nom || '-' }}</div>
            <div class="col-span-2">
              <span class="font-medium text-black">Description:</span>
              {{ product()?.description || '-' }}
            </div>
            <div>
              <span class="font-medium text-black">Category:</span>
              {{ product()?.categorie || '-' }}
            </div>
            <div>
              <span class="font-medium text-black">Unit:</span> {{ product()?.uniteMesure || '-' }}
            </div>
            <div>
              <span class="font-medium text-black">Stock:</span> {{ product()?.stockActuel ?? '-' }}
            </div>
            <div>
              <span class="font-medium text-black">Reorder Point:</span>
              {{ product()?.pointCommande ?? '-' }}
            </div>
            <div>
              <span class="font-medium text-black">Created:</span>
              {{ product()?.dateCreation || '-' }}
            </div>
            <div>
              <span class="font-medium text-black">Updated:</span>
              {{ product()?.dateModification || '-' }}
            </div>
          </div>
        </div>
        <div class="px-6 py-4 border-t border-notion-border bg-notion-bg-secondary text-right">
          <button
            (click)="close.emit()"
            class="px-4 py-2 text-sm font-medium text-white bg-black rounded-md hover:bg-gray-800 transition-colors duration-150"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  `,
})
export class ProductViewModalComponent {
  product = input.required<Product | null>();
  close = output<void>();

  onBackdrop(event: MouseEvent): void {
    if (event.target === event.currentTarget) {
      this.close.emit();
    }
  }
}
