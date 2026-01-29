import { Component, OnChanges, SimpleChanges, computed, input, output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormGroup, FormControl, Validators } from '@angular/forms';
import { Product } from '../../core/models/product.model';

@Component({
  selector: 'app-product-form-modal',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  template: `
    <div
      class="fixed inset-0 bg-black/20 flex items-center justify-center z-50"
      (click)="onBackdrop($event)"
    >
      <div
        class="bg-white w-full max-w-2xl rounded-lg shadow-lg border border-notion-border overflow-hidden"
        (click)="$event.stopPropagation()"
      >
        <div class="px-6 py-4 border-b border-notion-border flex items-center justify-between">
          <h2 class="text-lg font-semibold text-black">
            {{ mode() === 'create' ? 'Add Product' : 'Edit Product' }}
          </h2>
          <button
            (click)="close.emit()"
            class="text-notion-text-secondary hover:text-black text-sm transition-colors duration-150"
          >
            Close
          </button>
        </div>
        <form [formGroup]="form" (ngSubmit)="onSubmit()" class="p-6 space-y-4">
          <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
            <label class="text-sm text-notion-text space-y-1">
              <span class="font-medium">Reference</span>
              <input
                type="text"
                formControlName="reference"
                [disabled]="mode() === 'edit'"
                class="w-full px-3 py-2 border border-notion-border rounded-md text-sm focus:border-black focus:ring-1 focus:ring-black"
              />
            </label>
            <label class="text-sm text-notion-text space-y-1">
              <span class="font-medium">Name</span>
              <input
                type="text"
                formControlName="nom"
                class="w-full px-3 py-2 border border-notion-border rounded-md text-sm focus:border-black focus:ring-1 focus:ring-black"
              />
            </label>
            <label class="text-sm text-notion-text space-y-1 md:col-span-2">
              <span class="font-medium">Description</span>
              <textarea
                formControlName="description"
                rows="3"
                class="w-full px-3 py-2 border border-notion-border rounded-md text-sm focus:border-black focus:ring-1 focus:ring-black"
              ></textarea>
            </label>
            <label class="text-sm text-notion-text space-y-1">
              <span class="font-medium">Stock</span>
              <input
                type="number"
                formControlName="stockActuel"
                class="w-full px-3 py-2 border border-notion-border rounded-md text-sm focus:border-black focus:ring-1 focus:ring-black"
              />
            </label>
            <label class="text-sm text-notion-text space-y-1">
              <span class="font-medium">Reorder Point</span>
              <input
                type="number"
                formControlName="pointCommande"
                class="w-full px-3 py-2 border border-notion-border rounded-md text-sm focus:border-black focus:ring-1 focus:ring-black"
              />
            </label>
            <label class="text-sm text-notion-text space-y-1">
              <span class="font-medium">Unit</span>
              <input
                type="text"
                formControlName="uniteMesure"
                class="w-full px-3 py-2 border border-notion-border rounded-md text-sm focus:border-black focus:ring-1 focus:ring-black"
              />
            </label>
            <label class="text-sm text-notion-text space-y-1">
              <span class="font-medium">Category</span>
              <input
                type="text"
                formControlName="categorie"
                class="w-full px-3 py-2 border border-notion-border rounded-md text-sm focus:border-black focus:ring-1 focus:ring-black"
              />
            </label>
          </div>
          <div class="flex items-center justify-end gap-2 pt-2">
            <button
              type="button"
              (click)="close.emit()"
              class="px-4 py-2 text-sm font-medium text-notion-text bg-white border border-notion-border rounded-md hover:bg-notion-bg-secondary transition-colors duration-150"
            >
              Cancel
            </button>
            <button
              type="submit"
              class="px-4 py-2 text-sm font-medium text-white bg-black rounded-md hover:bg-gray-800 transition-colors duration-150"
              [disabled]="form.invalid"
            >
              {{ mode() === 'create' ? 'Create' : 'Save' }}
            </button>
          </div>
        </form>
      </div>
    </div>
  `,
})
export class ProductFormModalComponent implements OnChanges {
  mode = input.required<'create' | 'edit'>();
  product = input<Product | null>(null);
  close = output<void>();
  save = output<Omit<Product, 'id' | 'dateCreation' | 'dateModification'>>();

  form = new FormGroup({
    reference: new FormControl('', [Validators.required, Validators.maxLength(50)]),
    nom: new FormControl('', [Validators.required]),
    description: new FormControl('', [Validators.required]),
    stockActuel: new FormControl(0, [Validators.required, Validators.min(0)]),
    pointCommande: new FormControl(0, [Validators.required, Validators.min(0)]),
    uniteMesure: new FormControl('', [Validators.required]),
    categorie: new FormControl('', [Validators.required]),
  });

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['product']) {
      const p = this.product();
      if (p) {
        this.form.patchValue({
          reference: p.reference,
          nom: p.nom,
          description: p.description,
          stockActuel: p.stockActuel,
          pointCommande: p.pointCommande,
          uniteMesure: p.uniteMesure,
          categorie: p.categorie,
        });
        if (this.mode() === 'edit') {
          this.form.get('reference')?.disable();
        } else {
          this.form.get('reference')?.enable();
        }
      } else {
        this.form.reset({
          reference: '',
          nom: '',
          description: '',
          stockActuel: 0,
          pointCommande: 0,
          uniteMesure: '',
          categorie: '',
        });
        this.form.get('reference')?.enable();
      }
    }
  }

  onSubmit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const value = this.form.getRawValue();
    this.save.emit({
      reference: value.reference || '',
      nom: value.nom || '',
      description: value.description || '',
      stockActuel: value.stockActuel ?? 0,
      pointCommande: value.pointCommande ?? 0,
      uniteMesure: value.uniteMesure || '',
      categorie: value.categorie || '',
    });
  }

  onBackdrop(event: MouseEvent): void {
    if (event.target === event.currentTarget) {
      this.close.emit();
    }
  }
}
