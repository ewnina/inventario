import { Injectable, OnDestroy } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import {
  BehaviorSubject,
  Subject,
  fromEvent,
  interval,
  merge,
  timer,
  of,
} from 'rxjs';
import { switchMap, takeUntil, catchError, filter } from 'rxjs/operators';

// ⚠️ MODO DESARROLLO — tiempos cortos solo para validar el flujo.
// Antes de subir a producción, restaurar a los valores reales (comentados abajo).
const HEARTBEAT_INTERVAL_MS = 20 * 1000; // dev: 20s   | prod sugerido: 10-15 * 60 * 1000
const IDLE_WARNING_MS = 30 * 1000;       // dev: 30s   | prod sugerido: 7 * 60 * 60 * 1000
const IDLE_TIMEOUT_MS = 60 * 1000;       // dev: 60s   | prod sugerido: 8 * 60 * 60 * 1000
const IDLE_CHECK_INTERVAL_MS = 5 * 1000; // dev: 5s    | prod sugerido: 60 * 1000

// Si hubo una petición HTTP real (cualquiera, no solo el heartbeat) hace
// menos de este tiempo, nos saltamos el ping de heartbeat: ya sabemos que
// la sesión sigue viva porque una llamada real acaba de responder 2xx.
const SKIP_HEARTBEAT_IF_REQUEST_WITHIN_MS = HEARTBEAT_INTERVAL_MS;

// Endpoint relativo: pasa por el proxy de IIS (/api/* -> NestJS).
const SESSION_CHECK_URL = 'http://localhost:5000/api/auth/me';

@Injectable({ providedIn: 'root' })
export class SessionMonitorService implements OnDestroy {
  private destroy$ = new Subject<void>();

  private sessionValid$ = new BehaviorSubject<boolean>(true);
  private sessionAboutToExpire$ = new BehaviorSubject<boolean>(false);
  private secondsUntilExpire$ = new BehaviorSubject<number>(0);

  readonly isSessionValid$ = this.sessionValid$.asObservable();
  readonly isAboutToExpire$ = this.sessionAboutToExpire$.asObservable();
  readonly secondsLeft$ = this.secondsUntilExpire$.asObservable();

  private lastActivity = Date.now();
  private lastSuccessfulHttpCall = 0;
  private running = false;

  constructor(private http: HttpClient) {}

  /** Llamar una sola vez, típicamente en el AppComponent al iniciar sesión. */
  start(): void {
    if (this.running) return;
    this.running = true;
    this.watchHeartbeat();
    this.watchUserActivity();
    this.watchIdleTimeout();
  }

  stop(): void {
    if (!this.running) return;
    this.destroy$.next();
    this.destroy$.complete();
    this.destroy$ = new Subject<void>();
    this.running = false;
  }

  /** Resetea todo el estado y reinicia el monitor. Llamar tras login exitoso. */
  reset(): void {
    this.stop();
    this.sessionValid$.next(true);
    this.sessionAboutToExpire$.next(false);
    this.secondsUntilExpire$.next(0);
    this.lastActivity = Date.now();
    this.lastSuccessfulHttpCall = 0;
    this.start();
  }

  /** Permite marcar actividad manualmente (ej. al extender sesión desde el modal). */
  markActivity(): void {
    this.lastActivity = Date.now();
    this.lastSuccessfulHttpCall = Date.now();
    this.sessionAboutToExpire$.next(false);
  }

  /**
   * Llamar desde el interceptor HTTP global cada vez que una petición real
   * (no el heartbeat) responde exitosamente. Así el heartbeat puede saltarse
   * su propio ping si ya sabemos que el backend respondió hace poco.
   */
  notifySuccessfulHttpCall(): void {
    this.lastSuccessfulHttpCall = Date.now();
    // Una respuesta 2xx real confirma que la sesión sigue viva.
    this.sessionValid$.next(true);
  }

  /** Llamar desde el interceptor HTTP global si una petición real da 401. */
  notifyUnauthorized(): void {
    this.sessionValid$.next(false);
  }

  ngOnDestroy(): void {
    this.stop();
  }

  /**
   * Ping periódico al backend — pero solo si:
   * 1. La pestaña está visible.
   * 2. El usuario tuvo actividad reciente (no tiene sentido gastar llamadas
   *    si nadie está mirando la pantalla).
   * 3. No hubo ya una petición HTTP real exitosa hace poco (ahorra el ping
   *    redundante si la app ya confirmó que la sesión vive por otro medio).
   */
  private watchHeartbeat(): void {
    interval(HEARTBEAT_INTERVAL_MS)
      .pipe(
        filter(() => document.visibilityState === 'visible'),
        filter(() => Date.now() - this.lastActivity < IDLE_WARNING_MS),
        filter(
          () =>
            Date.now() - this.lastSuccessfulHttpCall >=
            SKIP_HEARTBEAT_IF_REQUEST_WITHIN_MS,
        ),
        switchMap(() =>
          this.http.get(SESSION_CHECK_URL).pipe(
            catchError(() => {
              this.sessionValid$.next(false);
              return of(null);
            }),
          ),
        ),
        takeUntil(this.destroy$),
      )
      .subscribe((result) => {
        if (result) {
          this.lastSuccessfulHttpCall = Date.now();
          this.sessionValid$.next(true);
        }
      });

    // Verifica apenas el usuario vuelve a la pestaña, solo si pasó tiempo
    // suficiente desde la última confirmación (evita doble-ping al cambiar
    // rápido entre pestañas).
    fromEvent(document, 'visibilitychange')
      .pipe(
        filter(() => document.visibilityState === 'visible'),
        filter(
          () =>
            Date.now() - this.lastSuccessfulHttpCall >=
            SKIP_HEARTBEAT_IF_REQUEST_WITHIN_MS,
        ),
        switchMap(() =>
          this.http.get(SESSION_CHECK_URL).pipe(
            catchError(() => {
              this.sessionValid$.next(false);
              return of(null);
            }),
          ),
        ),
        takeUntil(this.destroy$),
      )
      .subscribe((result) => {
        if (result) {
          this.lastSuccessfulHttpCall = Date.now();
        }
      });
  }

  /**
   * Registra actividad real del usuario (mouse, teclado, touch) para
   * calcular el tiempo de inactividad.
   *
   * IMPORTANTE: mientras el warning ya está visible, NO lo cancelamos aquí
   * con actividad pasiva (mover el mouse, por ejemplo) — si lo hiciéramos,
   * el propio movimiento necesario para llegar al botón "Continuar sesión"
   * cerraría el modal antes de que el usuario pueda hacer clic. El warning
   * solo se cancela con una acción explícita: ver markActivity().
   */
  private watchUserActivity(): void {
    merge(
      fromEvent(document, 'mousemove'),
      fromEvent(document, 'keydown'),
      fromEvent(document, 'click'),
      fromEvent(document, 'touchstart'),
    )
      .pipe(takeUntil(this.destroy$))
      .subscribe(() => {
        if (!this.sessionAboutToExpire$.value) {
          // Solo actualizamos lastActivity mientras el warning no se ha
          // disparado todavía. Una vez visible, congelamos lastActivity
          // para que el conteo hacia IDLE_TIMEOUT_MS siga corriendo real,
          // y solo una extensión explícita lo reinicie.
          this.lastActivity = Date.now();
        }
      });
  }

  /** Avisa antes de que expire por inactividad (independiente del backend). */
  private watchIdleTimeout(): void {
    timer(0, IDLE_CHECK_INTERVAL_MS)
      .pipe(takeUntil(this.destroy$))
      .subscribe(() => {
        const idleTime = Date.now() - this.lastActivity;
        const remainingMs = Math.max(IDLE_TIMEOUT_MS - idleTime, 0);

        this.secondsUntilExpire$.next(Math.ceil(remainingMs / 1000));

        if (idleTime >= IDLE_TIMEOUT_MS) {
          this.sessionValid$.next(false);
        } else if (idleTime >= IDLE_WARNING_MS) {
          this.sessionAboutToExpire$.next(true);
        }
      });
  }
}