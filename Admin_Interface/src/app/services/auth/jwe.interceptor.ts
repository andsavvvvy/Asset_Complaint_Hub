import { HttpInterceptorFn } from '@angular/common/http';

export const jweInterceptor: HttpInterceptorFn = (req, next) => {
  const token = sessionStorage.getItem('ach_admin_token');

  if (token) {
    const cloned = req.clone({
      setHeaders: {
        Authorization: `Bearer ${token}`
      }
    });
    return next(cloned);
  }

  return next(req);
};
