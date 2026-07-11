import { HttpErrorResponse, HttpInterceptorFn, HttpRequest } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, throwError } from 'rxjs';


export const authInterceptor: HttpInterceptorFn = (req, next) => {
  // Only add withCredentials to requests to our API server
  //const isApiCall = req.url.includes(API_CONFIG.API_URL);
  const router = inject(Router);

  //if (isApiCall) {
    const cloned = req.clone({
      withCredentials: true
    });
    return next(cloned).pipe(
    catchError((error: HttpErrorResponse) => {
      handleError(error, router /*, notify */);
      return throwError(() => error);
    }),
  );

      
function handleError(
  error: HttpErrorResponse,
  router: Router,
  // notify: NotificationService,
) {
  // Error de red / sin conexión / servidor caído (status 0)
  if (error.status === 0) {
    console.error('Error de red o servidor no disponible', error);
    // notify.error('No se pudo conectar con el servidor. Verifica tu conexión.');
    return;
  }
 
  switch (error.status) {
    case 401:
      // Con Windows Auth vía IIS, un 401 normalmente indica que la
      // sesión/negociación NTLM expiró o el backend rechazó la identidad.
      console.warn('No autorizado (401)', error);
      // notify.error('Tu sesión expiró. Recargando...');
      // Forzar recarga suele re-disparar el handshake NTLM del navegador.
      // window.location.reload();
      break;
 
    case 403:
      console.warn('Acceso prohibido (403)', error);
      // notify.error('No tienes permisos para realizar esta acción.');
      router.navigate(['/forbidden']); // ajusta o quita según tu app
      break;
 
    case 404:
      console.warn('Recurso no encontrado (404)', error);
      // notify.error('El recurso solicitado no existe.');
      break;
 
    case 422:
      // Errores de validación (si tu NestJS los devuelve con este código)
      console.warn('Error de validación (422)', error);
      // notify.error(formatValidationErrors(error));
      break;
 
    case 500:
    case 502:
    case 503:
    case 504:
      console.error('Error interno del servidor', error);
      // notify.error('Ocurrió un error en el servidor. Intenta más tarde.');
      break;
 
    default:
      console.error(`Error HTTP no manejado (${error.status})`, error);
      // notify.error('Ocurrió un error inesperado.');
  }
}
}