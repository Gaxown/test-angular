import { Component, inject } from '@angular/core';
import { AuthService } from '../../core/services/auth-service';

@Component({
  selector: 'app-profile',
  standalone: true,
  template: `
    <div class="min-h-screen bg-white px-6 py-10">
      <div class="mx-auto max-w-6xl">
        <div class="mb-8">
          <h1 class="text-2xl font-semibold text-black">Profile</h1>
          <p class="text-notion-text-secondary mt-2">Manage your account details</p>
        </div>

        <div class="grid gap-6 lg:grid-cols-[320px_1fr]">
          <div class="bg-white border border-notion-border rounded-lg shadow-notion p-6">
            <div class="flex flex-col items-center text-center">
              <div class="relative">
                <div
                  class="h-32 w-32 rounded-lg bg-notion-bg-secondary text-black flex items-center justify-center text-4xl font-semibold border border-notion-border"
                >
                  {{ initials(user()?.username) }}
                </div>
                <span
                  class="absolute -bottom-2 right-2 inline-flex items-center rounded-md bg-black px-2 py-0.5 text-xs font-medium text-white"
                >
                  {{ user()?.enabled ? 'Active' : 'Disabled' }}
                </span>
              </div>
              <h2 class="mt-4 text-lg font-semibold text-black">
                {{ user()?.username || 'User' }}
              </h2>
              <p class="text-sm text-notion-text-secondary mt-1">{{ user()?.email || '-' }}</p>
              <div class="mt-4 flex items-center gap-2 text-sm text-notion-text-secondary">
                <span
                  class="inline-flex items-center rounded-md bg-notion-bg-secondary border border-notion-border px-2.5 py-1 text-xs font-medium text-notion-text"
                >
                  {{ user()?.roleName || 'UNASSIGNED' }}
                </span>
              </div>
            </div>
            <div class="mt-6 border-t border-notion-border pt-5 text-sm text-notion-text-secondary">
              <div class="flex items-center justify-between">
                <span>Member since</span>
                <span class="font-medium text-black">Jan 2026</span>
              </div>
              <div class="mt-2 flex items-center justify-between">
                <span>Department</span>
                <span class="font-medium text-black">Operations</span>
              </div>
              <div class="mt-2 flex items-center justify-between">
                <span>Location</span>
                <span class="font-medium text-black">Casablanca</span>
              </div>
            </div>
          </div>

          <div class="bg-white border border-notion-border rounded-lg shadow-notion p-6">
            <div class="mb-6">
              <h2 class="text-lg font-semibold text-black">Profile</h2>
              <p class="text-sm text-notion-text-secondary mt-1">User Information</p>
            </div>

            <div class="grid gap-5 md:grid-cols-2">
              <div>
                <label class="text-xs font-medium uppercase tracking-wide text-notion-text-tertiary"
                  >Username</label
                >
                <div
                  class="mt-2 rounded-md border border-notion-border bg-notion-bg-secondary px-4 py-3 text-sm text-black"
                >
                  {{ user()?.username || '-' }}
                </div>
              </div>
              <div>
                <label class="text-xs font-medium uppercase tracking-wide text-notion-text-tertiary"
                  >Email</label
                >
                <div
                  class="mt-2 rounded-md border border-notion-border bg-notion-bg-secondary px-4 py-3 text-sm text-black"
                >
                  {{ user()?.email || '-' }}
                </div>
              </div>
              <div>
                <label class="text-xs font-medium uppercase tracking-wide text-notion-text-tertiary"
                  >Role</label
                >
                <div
                  class="mt-2 rounded-md border border-notion-border bg-notion-bg-secondary px-4 py-3 text-sm text-black"
                >
                  {{ user()?.roleName || 'UNASSIGNED' }}
                </div>
              </div>
              <div>
                <label class="text-xs font-medium uppercase tracking-wide text-notion-text-tertiary"
                  >Status</label
                >
                <div
                  class="mt-2 rounded-md border border-notion-border bg-notion-bg-secondary px-4 py-3 text-sm text-black"
                >
                  {{ user()?.enabled ? 'Active' : 'Disabled' }}
                </div>
              </div>
            </div>

            <div class="mt-8 grid gap-4 md:grid-cols-2">
              <div class="rounded-md border border-notion-border bg-notion-bg-secondary p-4">
                <p class="text-xs font-medium uppercase tracking-wide text-notion-text-tertiary">
                  Account Notes
                </p>
                <p class="mt-2 text-sm text-notion-text-secondary">
                  Keep your contact details up to date to receive important system alerts.
                </p>
              </div>
              <div class="rounded-md border border-notion-border bg-notion-bg-secondary p-4">
                <p class="text-xs font-medium uppercase tracking-wide text-notion-text-tertiary">
                  Security Tip
                </p>
                <p class="mt-2 text-sm text-notion-text-secondary">
                  Use a strong password and review access permissions regularly.
                </p>
              </div>
            </div>

            <div class="mt-8 flex items-center gap-3">
              <button
                class="px-4 py-2 text-sm font-medium text-white bg-black rounded-md hover:bg-gray-800 transition-colors duration-150"
              >
                Save Now
              </button>
              <button
                class="px-4 py-2 text-sm font-medium text-notion-text bg-white border border-notion-border rounded-md hover:bg-notion-bg-secondary transition-colors duration-150"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  `,
})
export class ProfileComponent {
  private readonly authService = inject(AuthService);

  user = this.authService.currentUser;

  initials(name?: string | null): string {
    if (!name) return 'U';
    const trimmed = name.trim();
    return trimmed ? trimmed[0].toUpperCase() : 'U';
  }
}
