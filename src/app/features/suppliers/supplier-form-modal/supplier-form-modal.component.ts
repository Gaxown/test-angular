import { Component, input, output, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { CreateSupplierRequest, Supplier } from '../../../core/models/supplier.model';

@Component({
  selector: 'app-supplier-form-modal',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './supplier-form-modal.component.html'
})
export class SupplierFormModalComponent implements OnInit {
  supplier = input<Supplier | null>(null);
  mode = input<'create' | 'edit'>('create');
  close = output<void>();
  save = output<CreateSupplierRequest>();

  form = new FormGroup({
    raisonSociale: new FormControl('', Validators.required),
    adresse: new FormControl('', Validators.required),
    ville: new FormControl('', Validators.required),
    personneContact: new FormControl('', Validators.required),
    email: new FormControl('', [Validators.required, Validators.email]),
    telephone: new FormControl('', Validators.required),
    ice: new FormControl('', [Validators.required, Validators.pattern(/^\d{15}$/)])
  });

  ngOnInit(): void {
    const existing = this.supplier();
    if (existing) {
      this.form.patchValue({
        raisonSociale: existing.raisonSociale,
        adresse: existing.adresse,
        ville: existing.ville,
        personneContact: existing.personneContact,
        email: existing.email,
        telephone: existing.telephone,
        ice: existing.ice
      });
    }
  }

  submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    this.save.emit(this.form.getRawValue() as CreateSupplierRequest);
  }

  onBackdropClick(event: MouseEvent): void {
    if (event.target === event.currentTarget) {
      this.close.emit();
    }
  }
}
