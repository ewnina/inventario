import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from '../../../auth/auth.service';
import { IconComponent } from '../../../shared/icon/icon.component';
import { ToastComponent } from "@ui/index";

@Component({
  selector: 'app-login',
  imports: [IconComponent, ToastComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="fixed inset-0 z-200 flex items-center justify-center bg-linear-to-br from-gray-950 via-gray-900 to-slate-950 px-4">
      <div class="absolute inset-0 opacity-20">
        <div class="absolute left-10 top-16 h-56 w-56 rounded-full bg-blue-500 blur-3xl"></div>
        <div class="absolute bottom-16 right-10 h-64 w-64 rounded-full bg-cyan-500 blur-3xl"></div>
      </div>

      <section class="relative w-full max-w-md rounded-2xl border border-white/15 bg-white/10 p-8 text-center shadow-2xl backdrop-blur-xl sm:p-10" aria-labelledby="login-title">
        <div class="mb-6 flex justify-center">
          <div class="flex h-20 w-20 items-center justify-center rounded-2xl bg-blue-600 shadow-lg shadow-blue-600/30">
            <app-icon name="shield-check" size="xl" class="text-white" />
          </div>
        </div>

        <h1 id="login-title" class="text-3xl font-bold tracking-tight text-white">Assets Management Portal</h1>
        <p class="mt-2 text-sm leading-relaxed text-gray-400">Enterprise Management Portal</p>

        <div class="my-8 flex items-center gap-4">
          <div class="h-px flex-1 bg-white/10"></div>
          <span class="text-xs font-medium uppercase tracking-widest text-gray-500">Windows Authentication</span>
          <div class="h-px flex-1 bg-white/10"></div>
        </div>

        <div class="mb-8 rounded-xl border border-white/10 bg-white/5 p-4">
          <div class="flex items-start gap-3">
            <app-icon name="shield-check" size="sm" class="mt-0.5 shrink-0 text-blue-400" />
            <p class="text-left text-sm leading-relaxed text-gray-300">
              Click the button below to sign in with your corporate Windows account.
            </p>
          </div>
        </div>

        <button
          type="button"
          class="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-blue-600 px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-400 focus:ring-offset-2 focus:ring-offset-gray-950 disabled:cursor-not-allowed disabled:opacity-70"
          [disabled]="isChecking()"
          (click)="handleAutoLogin()">
          @if (isChecking()) {
            <span class="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" aria-hidden="true"></span>
          } @else {
            <app-icon name="arrow-right-on-rectangle" size="sm" />
          }
          <span>{{ isChecking() ? 'Authenticating...' : 'AutoLogin' }}</span>
        </button>

        @if (isChecking()) {
          <p class="mt-4 animate-pulse text-xs text-gray-500">Authenticating with dompvmwebp1:6001 ...</p>
        }

        <p class="mt-8 text-xs text-gray-600">Secured by Active Directory &amp; Integrated Windows Authentication</p>
      </section>
    </div>

    <app-toast-container />
  `
})
export class LoginComponent {
  private readonly authService = inject(AuthService);
  private readonly router = inject(Router);

  readonly isChecking = this.authService.isChecking$;

  constructor() {
    if (this.authService.isAuthenticated()) {
      void this.router.navigate(['/']);
    }
  }

  handleAutoLogin(): void {
    this.authService.autoLogin();
  }
}