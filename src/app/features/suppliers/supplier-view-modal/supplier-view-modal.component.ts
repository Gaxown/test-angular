import { Component, input, output } from '@angular/core';
import { Supplier } from '../../../core/models/supplier.model';

@Component({
  selector: 'app-supplier-view-modal',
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
          <h2 class="text-lg font-semibold text-black">Supplier details</h2>
          <button
            (click)="close.emit()"
            class="text-notion-text-secondary hover:text-black text-sm transition-colors duration-150"
          >
            Close
          </button>
        </div>
        <div class="p-6 space-y-3">
          <div class="grid grid-cols-2 gap-4 text-sm text-notion-text-secondary">
            <div>
              <span class="font-medium text-black">Company:</span>
              {{ supplier()?.raisonSociale || '-' }}
            </div>
            <div>
              <span class="font-medium text-black">City:</span> {{ supplier()?.ville || '-' }}
            </div>
            <div>
              <span class="font-medium text-black">Contact:</span>
              {{ supplier()?.personneContact || '-' }}
            </div>
            <div>
              <span class="font-medium text-black">Email:</span> {{ supplier()?.email || '-' }}
            </div>
            <div>
              <span class="font-medium text-black">Phone:</span> {{ supplier()?.telephone || '-' }}
            </div>
            <div><span class="font-medium text-black">ICE:</span> {{ supplier()?.ice || '-' }}</div>
            <div>
              <span class="font-medium text-black">Address:</span> {{ supplier()?.adresse || '-' }}
            </div>
            <div>
              <span class="font-medium text-black">Created:</span>
              {{ supplier()?.dateCreation || '-' }}
            </div>
            <div>
              <span class="font-medium text-black">Updated:</span>
              {{ supplier()?.dateModification || '-' }}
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
export class SupplierViewModalComponent {
  supplier = input.required<Supplier | null>();
  close = output<void>();

  onBackdrop(event: MouseEvent) {
    if (event.target === event.currentTarget) {
      this.close.emit();
    }
  }
}
