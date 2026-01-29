import { Component, input, output } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-confirm-modal',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './confirm-modal.component.html'
})
export class ConfirmModalComponent {
  title = input('Confirm Action');
  message = input('Are you sure you want to continue?');
  confirmLabel = input('Confirm');
  cancelLabel = input('Cancel');

  confirm = output<void>();
  cancel = output<void>();

  onBackdropClick(event: MouseEvent): void {
    if (event.target === event.currentTarget) {
      this.cancel.emit();
    }
  }
}
