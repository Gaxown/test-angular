import { Component, inject } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-pending-approval',
  standalone: true,
  imports: [RouterLink, CommonModule],
  templateUrl: './pending-approval.component.html',
})
export class PendingApprovalComponent {
  router = inject(Router);

  message = '';
  username = '';

}
