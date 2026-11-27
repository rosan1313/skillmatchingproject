// import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
// import { inject } from '@angular/core';
// import { catchError, throwError } from 'rxjs';
// import { ApiError } from './models';
// import { LoggerService } from './logger.service';
// import { SessionService } from './session.service';
// import { ToastService } from './toast.service';

// /** Adds the acting user header and turns every failed call into a readable message. */
// export const apiInterceptor: HttpInterceptorFn = (req, next) => {
//   const session = inject(SessionService);
//   const toast = inject(ToastService);
//   const logger = inject(LoggerService);

//   const request = req.clone({ setHeaders: { 'X-User': session.userName || 'system' } });
//   logger.debug(`${request.method} ${request.urlWithParams}`);

//   return next(request).pipe(
//     catchError((error: HttpErrorResponse) => {
//       const body = error.error as ApiError | null;
//       let message: string;
//       if (error.status === 0) {
//         message = 'Cannot reach the server. Check that the backend is running on port 8080.';
//       } else if (body && typeof body === 'object' && body.message) {
//         message = body.message;
//       } else {
//         message = `Request failed (${error.status}).`;
//       }
//       logger.error(`${request.method} ${request.url} -> ${error.status}`, body);
//       const expectedMiss = error.status === 404 && request.url.endsWith('/latest');
//       if (!expectedMiss) {
//         toast.error(message, body?.details);
//       }
//       return throwError(() => error);
//     })
//   );
// };


import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { catchError, throwError } from 'rxjs';
import { ApiError } from './models';
import { AuthService } from './auth.service';
import { LoggerService } from './logger.service';
import { ToastService } from './toast.service';

export const apiInterceptor: HttpInterceptorFn = (req, next) => {
  const auth = inject(AuthService);
  const toast = inject(ToastService);
  const logger = inject(LoggerService);

  const isLogin = req.url.endsWith('/auth/login');
  const token = auth.token;
  const request = token && !isLogin ? req.clone({ setHeaders: { Authorization: `Bearer ${token}` } }) : req;
  logger.debug(`${request.method} ${request.urlWithParams}`);

  return next(request).pipe(
    catchError((error: HttpErrorResponse) => {
      const body = error.error as ApiError | null;

      if (isLogin) {
        return throwError(() => error);
      }

      if (error.status === 401) {
        auth.logout();
        toast.error('Your session has ended. Please sign in again.');
        return throwError(() => error);
      }

      let message: string;
      if (error.status === 0) {
        message = 'Cannot reach the server. Check that the backend is running on port 8080.';
      } else if (error.status === 403) {
        message = 'You do not have permission to perform this action.';
      } else if (body && typeof body === 'object' && body.message) {
        message = body.message;
      } else {
        message = `Request failed (${error.status}).`;
      }
      logger.error(`${request.method} ${request.url} -> ${error.status}`, body);
      const expectedMiss = error.status === 404 && request.url.endsWith('/latest');
      if (!expectedMiss) {
        toast.error(message, body?.details);
      }
      return throwError(() => error);
    })
  );
};