import {
  Component,
  OnChanges,
  SimpleChanges,
  computed,
  input,
  output,
  signal,
  inject,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { SupplierService } from '../../core/services/supplier.service';
import { ProductService } from '../../core/services/product.service';
import { CreateOrderLine, CreateOrderRequest, Order } from '../../core/models/order.model';

@Component({
  selector: 'app-order-form-modal',
  standalone: true,
  imports: [CommonModule, FormsModule],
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
          <h2 class="text-lg font-semibold text-black">
            {{ mode() === 'create' ? 'Create Order' : 'Edit Order' }}
          </h2>
          <button
            (click)="close.emit()"
            class="text-notion-text-secondary hover:text-black text-sm transition-colors duration-150"
          >
            Close
          </button>
        </div>
        <div class="p-6 space-y-4">
          <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
            <label class="text-sm text-notion-text space-y-1">
              <span class="font-medium">Supplier</span>
              <select
                [(ngModel)]="supplierId"
                class="w-full px-3 py-2 border border-notion-border rounded-md text-sm focus:border-black focus:ring-1 focus:ring-black"
              >
                <option [ngValue]="null">Select supplier</option>
                @for (supplier of supplierService.suppliers(); track supplier.id) {
                  <option [ngValue]="supplier.id">{{ supplier.raisonSociale }}</option>
                }
              </select>
            </label>
            <label class="text-sm text-notion-text space-y-1">
              <span class="font-medium">Expected Delivery</span>
              <input
                type="date"
                [(ngModel)]="dateLivraisonPrevue"
                class="w-full px-3 py-2 border border-notion-border rounded-md text-sm focus:border-black focus:ring-1 focus:ring-black"
              />
            </label>
          </div>

          <div class="border border-notion-border rounded-md p-4 space-y-3">
            <div class="flex items-center justify-between">
              <h3 class="text-sm font-medium text-black">Order Lines</h3>
              <button
                type="button"
                (click)="addLine()"
                class="px-3 py-1.5 text-xs font-medium text-notion-text border border-notion-border rounded-md hover:bg-notion-bg-secondary transition-colors duration-150"
              >
                Add Line
              </button>
            </div>

            @for (line of lines(); track $index) {
              <div class="grid grid-cols-1 md:grid-cols-6 gap-3 items-center">
                <div class="md:col-span-3">
                  <select
                    [(ngModel)]="line.produitId"
                    class="w-full px-3 py-2 border border-notion-border rounded-md text-sm focus:border-black focus:ring-1 focus:ring-black"
                  >
                    <option [ngValue]="null">Select product</option>
                    @for (product of productService.products(); track product.id) {
                      <option [ngValue]="product.id">
                        {{ product.reference }} - {{ product.nom }}
                      </option>
                    }
                  </select>
                </div>
                <div class="md:col-span-1">
                  <input
                    type="number"
                    min="0.01"
                    step="0.01"
                    [(ngModel)]="line.quantite"
                    class="w-full px-3 py-2 border border-notion-border rounded-md text-sm focus:border-black focus:ring-1 focus:ring-black"
                    placeholder="Qty"
                  />
                </div>
                <div class="md:col-span-1">
                  <input
                    type="number"
                    min="0.01"
                    step="0.01"
                    [(ngModel)]="line.prixUnitaire"
                    class="w-full px-3 py-2 border border-notion-border rounded-md text-sm focus:border-black focus:ring-1 focus:ring-black"
                    placeholder="Price"
                  />
                </div>
                <div class="md:col-span-1 flex items-center gap-2 justify-end">
                  <span class="text-xs text-notion-text-secondary">
                    {{ (line.quantite || 0) * (line.prixUnitaire || 0) | number: '1.2-2' }}
                  </span>
                  <button
                    type="button"
                    (click)="removeLine($index)"
                    class="text-xs text-red-600 hover:text-red-700"
                  >
                    Remove
                  </button>
                </div>
              </div>
            }

            @if (lines().length === 0) {
              <div class="text-xs text-notion-text-tertiary">Add at least one line.</div>
            }
          </div>

          <div class="flex items-center justify-between text-sm text-notion-text">
            <span class="font-medium">Total</span>
            <span class="font-semibold text-black">{{ totalAmount() | number: '1.2-2' }}</span>
          </div>

          <div class="flex items-center justify-end gap-2">
            <button
              type="button"
              (click)="close.emit()"
              class="px-4 py-2 text-sm font-medium text-notion-text bg-white border border-notion-border rounded-md hover:bg-notion-bg-secondary transition-colors duration-150"
            >
              Cancel
            </button>
            <button
              type="button"
              (click)="submit()"
              class="px-4 py-2 text-sm font-medium text-white bg-black rounded-md hover:bg-gray-800 transition-colors duration-150"
            >
              {{ mode() === 'create' ? 'Create' : 'Save' }}
            </button>
          </div>
        </div>
      </div>
    </div>
  `,
})
export class OrderFormModalComponent implements OnChanges {
  mode = input.required<'create' | 'edit'>();
  order = input<Order | null>(null);
  close = output<void>();
  save = output<CreateOrderRequest>();

  supplierService = inject(SupplierService);
  productService = inject(ProductService);

  supplierId: number | null = null;
  dateLivraisonPrevue = '';
  lines = signal<CreateOrderLine[]>([]);

  totalAmount = computed(() =>
    this.lines().reduce((sum, line) => sum + (line.quantite || 0) * (line.prixUnitaire || 0), 0),
  );

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['order']) {
      const o = this.order();
      if (o) {
        this.supplierId = o.fournisseur?.id ?? null;
        this.dateLivraisonPrevue = o.dateLivraisonPrevue?.slice(0, 10) ?? '';
        this.lines.set(
          o.lignesCommande.map((line) => ({
            produitId: line.produit?.id ?? 0,
            quantite: line.quantite,
            prixUnitaire: line.prixUnitaire,
          })),
        );
      } else {
        this.supplierId = null;
        this.dateLivraisonPrevue = '';
        this.lines.set([]);
      }
    }
  }

  addLine(): void {
    this.lines.update((lines) => [...lines, { produitId: 0, quantite: 1, prixUnitaire: 1 }]);
  }

  removeLine(index: number): void {
    this.lines.update((lines) => lines.filter((_, i) => i !== index));
  }

  submit(): void {
    if (!this.supplierId || !this.dateLivraisonPrevue) {
      return;
    }
    const sanitizedLines = this.lines().filter(
      (line) => line.produitId && line.quantite > 0 && line.prixUnitaire > 0,
    );

    if (sanitizedLines.length === 0) {
      return;
    }

    this.save.emit({
      fournisseurId: this.supplierId,
      dateLivraisonPrevue: this.dateLivraisonPrevue,
      lignes: sanitizedLines,
    });
  }

  onBackdrop(event: MouseEvent): void {
    if (event.target === event.currentTarget) {
      this.close.emit();
    }
  }
}
