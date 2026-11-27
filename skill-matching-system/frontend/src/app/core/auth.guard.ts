import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService, Role } from './auth.service';
import { ToastService } from './toast.service';

export const authGuard: CanActivateFn = (_route, state) => {
  const auth = inject(AuthService);
  if (auth.isLoggedIn() && auth.token) {
    return true;
  }
  auth.logout(false);
  const returnUrl = state.url && state.url !== '/' ? { returnUrl: state.url } : undefined;
  return inject(Router).createUrlTree(['/login'], { queryParams: returnUrl });
};

export const guestGuard: CanActivateFn = () => {
  const auth = inject(AuthService);
  return auth.isLoggedIn() && auth.token ? inject(Router).createUrlTree([auth.homeRoute()]) : true;
};

export const roleGuard: CanActivateFn = (route) => {
  const auth = inject(AuthService);
  const allowed = (route.data['roles'] as Role[] | undefined) ?? [];
  if (!allowed.length || auth.has(...allowed)) {
    return true;
  }
  inject(ToastService).error('You do not have permission to open that page.');
  return inject(Router).createUrlTree([auth.homeRoute()]);
};