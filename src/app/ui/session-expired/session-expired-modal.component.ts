import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { combineLatest, map } from 'rxjs';
import { SessionMonitorService } from '@services/session-monitor.service';
import { AuthService } from '../../auth/auth.service';
import { Router } from '@angular/router';

@Component({
  selector: 'app-session-expired-modal',
  standalone: true,
  imports: [CommonModule],
  template: `
    @if (vm$ | async; as vm) {
      <!-- Modal de advertencia: sesión a punto de expirar -->
      <div class="modal-overlay" *ngIf="vm.showWarning && !vm.showExpired">
        <div class="modal-box">
          <h2>Tu sesión está por expirar</h2>
          <p>
            Por seguridad, tu sesión se cerrará automáticamente por
            inactividad en {{ vm.secondsLeft }} segundo{{ vm.secondsLeft === 1 ? '' : 's' }}.
          </p>
          <div class="modal-actions">
            <button class="btn-primary" (click)="extendSession()">
              Continuar sesión
            </button>
          </div>
        </div>
      </div>

      <!-- Modal de sesión expirada: bloquea toda interacción -->
      <div class="modal-overlay" *ngIf="vm.showExpired">
        <div class="modal-box">
          <h2>Sesión expirada</h2>
          <p>
            Tu sesión ha expirado o no se pudo validar. Por favor, vuelve a
            iniciar sesión para continuar.
          </p>
          <div class="modal-actions">
            <button class="btn-primary" (click)="reload()">
              Volver a iniciar sesión
            </button>
          </div>
        </div>
      </div>
    }
  `,
  styles: [`
    .modal-overlay {
      position: fixed;
      inset: 0;
      background: rgba(0, 0, 0, 0.5);
      display: flex;
      align-items: center;
      justify-content: center;
      z-index: 9999;
    }

    .modal-box {
      background: #fff;
      border-radius: 8px;
      padding: 24px 28px;
      max-width: 400px;
      width: 90%;
      box-shadow: 0 10px 30px rgba(0, 0, 0, 0.2);
      text-align: center;
      font-family: system-ui, sans-serif;
    }

    .modal-box h2 {
      margin: 0 0 12px;
      font-size: 1.1rem;
      color: #1a1a1a;
    }

    .modal-box p {
      margin: 0 0 20px;
      color: #444;
      font-size: 0.95rem;
      line-height: 1.4;
    }

    .modal-actions {
      display: flex;
      justify-content: center;
    }

    .btn-primary {
      background: #2563eb;
      color: #fff;
      border: none;
      padding: 10px 20px;
      border-radius: 6px;
      font-size: 0.95rem;
      cursor: pointer;
    }

    .btn-primary:hover {
      background: #1d4ed8;
    }
  `],
})
export class SessionExpiredModalComponent {
  sessionMonitor = inject(SessionMonitorService);
  authService = inject(AuthService);
  router = inject(Router);
  // Un solo observable combinado -> un solo subscribe vía async pipe,
  // Angular garantiza el re-render cada vez que emite.
  readonly vm$ = combineLatest([
    this.sessionMonitor.isAboutToExpire$,
    this.sessionMonitor.isSessionValid$,
    this.sessionMonitor.secondsLeft$,
  ]).pipe(
    map(([aboutToExpire, sessionValid, secondsLeft]) => ({
      showWarning: aboutToExpire,
      showExpired: !sessionValid,
      secondsLeft,


  

    })),
  );

  constructor(

    private http: HttpClient,
  ) {
    
  }

  /** El usuario confirma que sigue activo: se hace un ping real al backend. */
  extendSession(): void {
    this.http.post('http://localhost:5000/api/auth/extend',{}).subscribe({
      next: () => {
        this.sessionMonitor.markActivity();
      },
      error: (err: HttpErrorResponse) => {
        // Si falla aquí, la sesión ya expiró de verdad en el servidor
        // El vm$ reaccionará solo cuando isSessionValid$ cambie a false
        // (ya sea por este error o por el heartbeat del servicio)
        if (err.status === 401) {
          this.authService.autoLogin();
        }
      },
    });
  }

  /** Fuerza recarga para re-negociar Windows Auth (NTLM/Negotiate). */
  reload(): void {
    window.location.reload();
  }
}