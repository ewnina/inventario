import { signal, computed, inject } from '@angular/core';
import { Injectable } from '@angular/core';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Router } from '@angular/router';
import { ToastService } from '../ui/toast/toast.service';
import { API_CONFIG } from '../config/api.config';
import { authInterceptor } from './auth.interceptor';

export interface UserInfo {
  id: string;
  username: string;
  displayName: string;
  roles: string[];
}

@Injectable({ providedIn: 'root' })
export class AuthService {
  private http = inject(HttpClient);
  private router = inject(Router);
  

  private user = signal<UserInfo | null>(null);
  private isChecking = signal(false);

  user$ = this.user.asReadonly();
  isChecking$ = this.isChecking.asReadonly();
  isAuthenticated = computed(() => !!this.user());

  constructor() {
    this.checkSession();
  }

  /**
   * On app init, try GET /auth/me.
   * If the cookie is still valid, the user is logged in silently.
   * If 401, the cookie expired or doesn't exist.
   */
   private checkSession(): void {
    this.isChecking.set(true);
    this.http.get<UserInfo>(API_CONFIG.auth.me, {
      
    }).subscribe({
      next: (user) => {
        this.user.set(user);
        this.isChecking.set(false); // Guard wakes up and sees user is valid
      },
      error: () => {
        this.user.set(null);
        this.isChecking.set(false); // Guard wakes up and sees user is null, redirects to /login
      }
    });
  }

  /**
   * POST /auth/login triggers Windows Authentication (NTLM/Kerberos).
   * The server validates credentials and sets an httpOnly cookie.
   * Then we call GET /auth/me to fetch the user info from that cookie.
   */
  autoLogin(): void {
    this.http.post(API_CONFIG.auth.login, null, {
      withCredentials: true
    }).subscribe({
      next: () => {
        // Login succeeded, cookie is set. Now fetch user info.
        this.fetchUserInfo();
      },
      error: (err: HttpErrorResponse) => {
        let message = 'Windows authentication failed.';
        if (err.status === 401) {
          message = 'Your Windows account is not authorized. Contact IT support.';
        } else if (err.status === 0) {
          message = 'Cannot reach the server at dompvmwebp1:6001. Check your network or VPN.';
        } else if (err.status === 500) {
          message = 'Backend internal server error'
        }

       
        ToastService.error('Authentication Failed', message, 10000);
        this.isChecking.set(false);
      }
    });
  }

  /**
   * GET /auth/me reads the httpOnly cookie and returns user data.
   */
  private fetchUserInfo(): void {
    this.http.get<UserInfo>(API_CONFIG.auth.me, {
      withCredentials: true
    }).subscribe({
      next: (userData) => {
        this.user.set(userData);
        ToastService.success('Welcome', `Logged in as ${userData.displayName}`);
        this.router.navigate(['/']);
        this.isChecking.set(false);
      },
      error: () => {
        ToastService.error('Error', 'Login succeeded but could not fetch user info.', 8000);
        this.user.set(null);
        this.isChecking.set(false);
      }
    });
  }

  /**
   * Logout: clear local state. 
   * Optionally call a backend logout endpoint to clear the cookie.
   */
 logout(): void {


  this.http
    .post(API_CONFIG.auth.logout,{})
    .subscribe({
      next: () => {

        this.user.set(null);

        ToastService.success(
          'Logout',
          'Session closed successfully'
        );

        this.router.navigate(['/login']);
      },

      error: () => {

        // Aunque falle el backend,
        // limpiamos el estado local

        this.user.set(null);

        this.router.navigate(['/login']);

        ToastService.warning(
          'Logout',
          'Local session cleared'
        );
      }
    });
}
  getUserName(): string {
    return this.user()?.username || 'User';
  }

  getUserRole(): string {
    return this.user()?.roles.join(', ') || '';
  }
}