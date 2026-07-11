# Prompt: App Angular 21 + Tailwind + Layout AdminLTE + NestJS API

Actúa como un arquitecto de software senior especializado en Angular y seguridad de aplicaciones web.

Quiero que crees el andamiaje (scaffolding) inicial de una aplicación frontend con las siguientes características:

## Stack técnico
- Angular 21 (standalone components, signals, nueva sintaxis de control de flujo @if/@for/@switch)
- Tailwind CSS como framework de estilos (sin Bootstrap ni CSS de AdminLTE original)
- TypeScript en modo estricto
- Arquitectura basada en features/módulos (core, shared, features)

## Layout
- Recrear la estructura visual y de navegación del template AdminLTE (sidebar colapsable, navbar superior con notificaciones/perfil, breadcrumbs, footer, tarjetas tipo "box" de contenido) pero implementado 100% con componentes Angular y utilidades de Tailwind (no usar el CSS/JS original de AdminLTE ni jQuery)
- Enfoque **mobile-first**: el sidebar debe convertirse en un menú tipo drawer/overlay en pantallas pequeñas, con breakpoints de Tailwind (sm, md, lg, xl)
  - **xs / sm (< 768px)**: sidebar cerrado completamente, se abre como drawer/overlay con backdrop oscuro al tocar el botón hamburguesa
  - **md (768px - 1023px)**: sidebar en modo mini (solo iconos, w-20)
  - **lg / xl / 2xl (>= 1024px)**: sidebar abierto completo (w-64), colapsable a mini y cerrado
  - Transiciones automáticas al hacer resize de la ventana entre breakpoints
  - `SidebarService` expone signals: `state$` (open/mini/closed), `isMobile$`, `screenSize$` (xs/sm/md/lg/xl/2xl)
- Componentes reutilizables: AppShell/Layout, Sidebar, Navbar, Breadcrumbs, Card/Box, Tabla con paginación, Formularios

## Componentes UI adicionales requeridos

### Autocomplete personalizado con soporte a API REST
- Crear un componente standalone reutilizable `AutocompleteComponent` (no usar librerías de terceros tipo ng-select/primeng, implementación propia)
- Debe soportar:
  - Búsqueda asíncrona contra un endpoint REST del backend NestJS (con debounce configurable, por defecto 300ms)
  - Cancelación de peticiones anteriores si el usuario sigue escribiendo (switchMap / takeUntil)
  - Estado de carga (spinner) mientras se resuelve la búsqueda
  - Manejo de "sin resultados" y de errores de red (mensaje amigable, sin exponer detalles técnicos)
  - Navegación con teclado (flechas arriba/abajo, Enter para seleccionar, Escape para cerrar)
  - Soporte para mostrar un campo `label` y devolver el objeto completo o un `id` (configurable vía `@Input`)
  - Accesibilidad básica (roles ARIA de combobox/listbox, aria-expanded, aria-activedescendant)
  - Diseño con Tailwind, mobile-first (dropdown de resultados legible y usable en pantallas pequeñas)
  - Implementar `ControlValueAccessor` para que funcione con Reactive Forms

### Sistema de Toast global
- Crear un servicio `ToastService` (basado en signals) inyectable desde cualquier parte de la app, con métodos tipo:
  - `success(message: string, options?)`
  - `error(message: string, options?)`
  - `warning(message: string, options?)`
  - `info(message: string, options?)`
- Renderizado mediante un componente `ToastContainerComponent` montado una sola vez en el `AppShell` (o en el `app.component`), que:
  - Apila múltiples toasts simultáneos
  - Auto-descarta cada toast tras un tiempo configurable (default 5s), con opción de pausar el auto-dismiss al hacer hover
  - Permite cerrar manualmente con botón "x"
  - Posición configurable (por defecto: top-right en desktop, top-center full-width en mobile)
  - Animaciones de entrada/salida (Tailwind transitions, sin librerías de animación externas)
  - Conectado automáticamente al interceptor HTTP de errores, para mostrar toasts de error de forma centralizada cuando falle una petición a la API

## Conexión con backend
- La API está desarrollada en NestJS y expone endpoints REST (asumir JWT para autenticación, con refresh token)
- Crear un servicio HTTP central (HttpClient con interceptors) que:
  - Adjunte el token de autenticación en cada request
  - Maneje renovación automática de token expirado (refresh flow)
  - Centralice el manejo de errores HTTP (401, 403, 500, etc.) y dispare toasts globales según el tipo de error
  - Use interfaces/DTOs tipados para las respuestas de la API
- Implementar un AuthService y un AuthGuard/functional guard para proteger rutas privadas

## Seguridad (OWASP Top 10 aplicado al frontend)
Aplica explícitamente mitigaciones para:
1. **Broken Access Control** → guards de rutas, validación de roles/permisos en UI (aunque la autorización real vive en el backend)
2. **Cryptographic Failures** → nunca guardar tokens sensibles en localStorage si se puede evitar (preferir cookies httpOnly + flag secure si el backend lo soporta); si se usa localStorage, documentar el trade-off
3. **Injection** → sanitizar cualquier input renderizado dinámicamente, usar Angular's DomSanitizer solo cuando sea estrictamente necesario, evitar innerHTML sin sanitizar
4. **Insecure Design** → validaciones tanto en frontend (UX) como asumir que el backend revalida todo
5. **Security Misconfiguration** → configurar Content Security Policy (CSP), cabeceras de seguridad recomendadas, deshabilitar source maps en build de producción
6. **Vulnerable Components** → usar únicamente dependencias mantenidas y actualizadas, sin librerías jQuery/legacy de AdminLTE
7. **Identification and Authentication Failures** → manejo seguro de sesión, expiración de tokens, logout que limpie todo estado sensible
8. **Software and Data Integrity Failures** → integridad de paquetes (package-lock.json), evitar CDNs no verificados
9. **Security Logging and Monitoring Failures** → interceptor que loguee (sin datos sensibles) errores relevantes para debugging
10. **Server-Side Request Forgery** → no aplica directamente al frontend, pero validar que las URLs de la API sean configurables por entorno (environment files) y no hardcodeadas

## Estructura de entrega esperada
1. Estructura de carpetas del proyecto
2. Configuración de Tailwind (tailwind.config.js) con tema personalizado
3. Componente de Layout principal (AppShell) con Sidebar + Navbar responsivos
4. Servicio HTTP base + interceptors (auth y manejo de errores conectado a ToastService)
5. Componente `AutocompleteComponent` reutilizable con integración a un endpoint de ejemplo
6. Servicio `ToastService` + componente `ToastContainerComponent`
7. Ejemplo de un módulo/feature completo (ej: listado de usuarios) consumiendo la API NestJS, incluyendo componente de tabla con paginación mobile-first y uso del Autocomplete como filtro de búsqueda
8. Archivo README explicando decisiones de seguridad tomadas y cómo configurar variables de entorno

Antes de generar código, hazme preguntas si necesitas aclarar: nombre del proyecto, endpoints reales de la API, esquema de autenticación exacto (JWT en header vs cookie), y si ya existe un diseño/mockup de referencia.