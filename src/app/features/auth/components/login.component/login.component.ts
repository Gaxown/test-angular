import { Component, inject, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { AuthService } from '../../../../core/services/auth-service';

@Component({
  selector: 'app-login.component',
  imports: [
    RouterLink,
    ReactiveFormsModule
  ],
  templateUrl: './login.component.html',
})
export class LoginComponent {

  authService = inject(AuthService);
  router = inject(Router);



  loginForm  = new FormGroup({
    username: new FormControl('', Validators.required),
    password: new FormControl('', Validators.required)
  })

  isLoading = signal(false);
  errorMessage = signal('');

  onSubmit(){

    if (this.loginForm.invalid){
      this.loginForm.markAllAsTouched();
      return;
    }

    this.isLoading.set(true);
    this.errorMessage.set('');

    this.authService.login({
      username: this.loginForm.value.username ?? '',
      password: this.loginForm.value.password ?? ''
    })
    .subscribe({
      next: () => {
        const dashboardRoute = '/profile';
        setTimeout(() => {
          this.router.navigate([dashboardRoute]).then(r => console.log(`navigated to ${dashboardRoute}`));
        }, 0);
      },
      error: error => {
        this.errorMessage.set("Invalid Credentials, Please try again.");
        console.error(error?.message);
      }
    })

  }

}
