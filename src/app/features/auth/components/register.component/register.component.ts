import { Component, inject, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { ReactiveFormsModule, FormGroup, FormControl, Validators } from '@angular/forms';
import { AuthService } from '../../../../core/services/auth-service';

@Component({
  selector: 'app-register.component',
  imports: [
    RouterLink,
    ReactiveFormsModule
  ],
  templateUrl: './register.component.html'
})
export class RegisterComponent {
  authService = inject(AuthService);
  router = inject(Router);

  registerForm = new FormGroup({
    username: new FormControl('', [Validators.required, Validators.minLength(3)]),
    email: new FormControl('', [Validators.required, Validators.email]),
    password: new FormControl('', [Validators.required, Validators.minLength(6)])
  });

  isLoading = signal(false);
  errorMessage = signal('');

  onSubmit() {
    if (this.registerForm.invalid) {
      this.registerForm.markAllAsTouched();
      return;
    }

    this.isLoading.set(true);
    this.errorMessage.set('');

    this.authService.register({
      username: this.registerForm.value.username ?? '',
      email: this.registerForm.value.email ?? '',
      password: this.registerForm.value.password ?? ''
    })
    .subscribe({
      next: (response) => {
        const message = response?.message
          ?? 'Your account has been created successfully, waiting for admin approval';
        const username = response?.data?.username
          ?? (response as any)?.username
          ?? this.registerForm.value.username
          ?? '';
        this.router.navigate(['/auth/pending-approval'], {
          state: {
            message,
            username
          }
        });
      },
      error: (error) => {
        this.errorMessage.set(error?.error?.message || "Registration failed. Please try again.");
        console.error(error);
        this.isLoading.set(false);
      },
      complete: () => this.isLoading.set(false)
    });
  }
}
