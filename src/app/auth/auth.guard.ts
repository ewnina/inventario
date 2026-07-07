import { CanActivateFn, Router } from '@angular/router';
import { inject } from '@angular/core';
import { toObservable } from '@angular/core/rxjs-interop';
import { filter, map, take, Observable } from 'rxjs';
import { AuthService } from './auth.service';
import { ToastService } from '@ui/toast/toast.service';


export const authGuard: CanActivateFn = (route, state): Observable<boolean> => {
  const authService = inject(AuthService);
  const router = inject(Router);

  console.log('AuthGuard: Checking authentication for route', state.url);

  return toObservable(authService.isChecking$).pipe(
    filter((isChecking: boolean) => !isChecking),
    take(1),
    map((): boolean => {
      if (!authService.isAuthenticated()) {
        router.navigate(['/login']);
        return false;
      }
     

      const requiredRoles = route.data['roles'] as string[] | undefined;

         // Si la ruta no exige un rol específico, permitir paso (solo basta estar logueado)
      if (!requiredRoles || requiredRoles.length === 0) {
        return true;
      }

      // 4. Validar si el usuario tiene al menos uno de los roles permitidos
      const userRoles = authService.user$()?.roles || [];
      const hasRequiredRole = requiredRoles.some(role => userRoles.includes(role));

      if (hasRequiredRole) {
        return true; // Tiene permiso
      }

      // 5. Si está logueado pero NO tiene el rol, mostrar error y redirigir
      ToastService.error('Acceso Denegado', 'No tienes permisos para ver esta página.', 4000);
      router.navigate(['/']); // Lo mandamos al dashboard
      return false;
    })
  );
};