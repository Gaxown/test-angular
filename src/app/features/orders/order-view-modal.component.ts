import { Component, input, output } from '@angular/core';
import { CommonModule, DatePipe, DecimalPipe } from '@angular/common';
import { Order } from '../../core/models/order.model';

@Component({
  selector: 'app-order-view-modal',
  standalone: true,
  imports: [CommonModule, DatePipe, DecimalPipe],
  template: `
    <div
      class="fixed inset-0 bg-black/20 flex items-center justify-center z-50"
      (click)="onBackdrop($event)"
    >
      <div
        class="bg-white w-full max-w-3xl rounded-lg shadow-lg border border-notion-border overflow-hidden"
        (click)="$event.stopPropagation()"
      >
        <div class="px-6 py-4 border-b border-notion-border flex items-center justify-between">
          <h2 class="text-lg font-semibold text-black">Order details</h2>
          <button
            (click)="close.emit()"
            class="text-notion-text-secondary hover:text-black text-sm transition-colors duration-150"
          >
            Close
          </button>
        </div>
        <div class="p-6 space-y-4 text-sm text-notion-text-secondary">
          <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <span class="font-medium text-black">Order No:</span> {{ order()?.numeroCommande }}
            </div>
            <div><span class="font-medium text-black">Status:</span> {{ order()?.statut }}</div>
            <div>
              <span class="font-medium text-black">Supplier:</span>
              {{ order()?.fournisseur?.raisonSociale }}
            </div>
            <div>
              <span class="font-medium text-black">Order date:</span>
              {{ order()?.dateCommande | date: 'shortDate' }}
            </div>
            <div>
              <span class="font-medium text-black">Expected delivery:</span>
              {{ order()?.dateLivraisonPrevue | date: 'shortDate' }}
            </div>
            <div>
              <span class="font-medium text-black">Delivery effective:</span>
              {{ order()?.dateLivraisonEffective | date: 'shortDate' }}
            </div>
          </div>

          <div class="border border-notion-border rounded-md overflow-hidden">
            <div class="px-4 py-2 bg-notion-bg-secondary font-medium text-black">Lines</div>
            <div class="divide-y divide-notion-border">
              @for (line of order()?.lignesCommande ?? []; track line.id) {
                <div class="px-4 py-3 grid grid-cols-1 md:grid-cols-4 gap-2">
                  <div class="text-black">
                    {{ line.produit.reference }} - {{ line.produit.nom }}
                  </div>
                  <div>Qty: {{ line.quantite }}</div>
                  <div>Unit: {{ line.prixUnitaire | number: '1.2-2' }}</div>
                  <div>Total: {{ line.montantLigneTotal | number: '1.2-2' }}</div>
                </div>
              }
            </div>
          </div>

          <div class="flex justify-end text-base font-semibold text-black">
            Total: {{ order()?.montantTotal | number: '1.2-2' }}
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
export class OrderViewModalComponent {
  order = input.required<Order | null>();
  close = output<void>();

  onBackdrop(event: MouseEvent): void {
    if (event.target === event.currentTarget) {
      this.close.emit();
    }
  }
}
