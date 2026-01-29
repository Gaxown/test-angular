import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-forbidden',
  standalone: true,
  imports: [RouterLink],
  template: `
    <div class="min-h-screen flex items-center justify-center bg-white px-6">
      <div
        class="max-w-md w-full bg-white border border-notion-border rounded-lg shadow-notion p-8 text-center"
      >
        <div
          class="mx-auto w-12 h-12 flex items-center justify-center rounded-md bg-notion-bg-secondary text-black"
        >
          <span class="text-lg font-semibold">403</span>
        </div>
        <h1 class="mt-4 text-xl font-semibold text-black">Access denied</h1>
        <p class="mt-2 text-sm text-notion-text-secondary">
          You do not have permission to access this page.
        </p>
        <a
          routerLink="/profile"
          class="mt-6 inline-flex items-center justify-center px-4 py-2 text-sm font-medium text-white bg-black rounded-md hover:bg-gray-800 transition-colors duration-150"
        >
          Back to profile
        </a>
      </div>
    </div>
  `,
})
export class ForbiddenComponent {}
