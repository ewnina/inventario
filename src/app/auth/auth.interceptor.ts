import { HttpInterceptorFn, HttpRequest } from '@angular/common/http';


export const authInterceptor: HttpInterceptorFn = (req, next) => {
  // Only add withCredentials to requests to our API server
  //const isApiCall = req.url.includes(API_CONFIG.API_URL);

  //if (isApiCall) {
    const cloned = req.clone({
      withCredentials: true
    });
    return next(cloned);
}