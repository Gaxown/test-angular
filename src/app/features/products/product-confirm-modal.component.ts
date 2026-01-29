import { Component, input, output } from '@angular/core';

@Component({
  selector: 'app-product-confirm-modal',
  standalone: true,
  template: `
    <div
      class="fixed inset-0 bg-black/20 flex items-center justify-center z-50"
      (click)="onBackdrop($event)"
    >
      <div
        class="bg-white w-full max-w-md rounded-lg shadow-lg border border-notion-border overflow-hidden"
        (click)="$event.stopPropagation()"
      >
        <div class="px-6 py-4 border-b border-notion-border">
          <h2 class="text-lg font-semibold text-black">{{ title() }}</h2>
        </div>
        <div class="px-6 py-6 text-sm text-notion-text-secondary">
          {{ message() }}
        </div>
        <div
          class="px-6 py-4 border-t border-notion-border bg-notion-bg-secondary flex items-center justify-end gap-3"
        >
          <button
            type="button"
            (click)="cancel.emit()"
            class="px-4 py-2 text-sm font-medium text-notion-text bg-white border border-notion-border rounded-md hover:bg-notion-bg-secondary transition-colors duration-150"
          >
            {{ cancelLabel() }}
          </button>
          <button
            type="button"
            (click)="confirm.emit()"
            class="px-4 py-2 text-sm font-medium text-white bg-black rounded-md hover:bg-gray-800 transition-colors duration-150"
          >
            {{ confirmLabel() }}
          </button>
        </div>
      </div>
    </div>
  `,
})
export class ProductConfirmModalComponent {
  title = input('Confirm');
  message = input('Are you sure?');
  confirmLabel = input('Confirm');
  cancelLabel = input('Cancel');

  confirm = output<void>();
  cancel = output<void>();

  onBackdrop(event: MouseEvent): void {
    if (event.target === event.currentTarget) {
      this.cancel.emit();
    }
  }
}
