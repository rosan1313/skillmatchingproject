import { HttpClient } from '@angular/common/http';
import { Injectable, computed, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { Observable, tap } from 'rxjs';
import { environment } from '../../environments/environment';

export type Role = 'ADMIN' | 'MANAGEMENT' | 'LND' | 'VIEWER';

export const ROLE_LABELS: Record<Role, string> = {
  ADMIN: 'Administrator',
  MANAGEMENT: 'Management',
  LND: 'L&K team',
  VIEWER: 'Viewer'
};

export interface AuthUser {
  id: number;
  username: string;
  fullName: string;
  email: string | null;
  role: Role;
  active: boolean;
  lastLoginAt: string | null;
}

interface LoginResponse {
  token: string;
  expiresInSeconds: number;
  user: AuthUser;
}

const TOKEN_KEY = 'sm.token';
const USER_KEY = 'sm.user';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private http = inject(HttpClient);
  private router = inject(Router);

  private readonly _user = signal<AuthUser | null>(this.restore());

  readonly user = this._user.asReadonly();
  readonly isLoggedIn = computed(() => this._user() !== null);
  readonly roleLabel = computed(() => (this._user() ? ROLE_LABELS[this._user()!.role] : ''));

  readonly isAdmin = computed(() => this.has('ADMIN'));
  readonly canEditProfiles = computed(() => this.has('ADMIN', 'LND'));
  readonly canValidate = computed(() => this.has('ADMIN', 'MANAGEMENT', 'LND'));
  readonly canManageProject = computed(() => this.has('ADMIN', 'MANAGEMENT'));
  readonly canViewAudit = computed(() => this.has('ADMIN', 'MANAGEMENT'));

  get token(): string | null {
    const t = localStorage.getItem(TOKEN_KEY);
    return t && !this.isExpired(t) ? t : null;
  }

  login(username: string, password: string): Observable<LoginResponse> {
    return this.http.post<LoginResponse>(`${environment.apiUrl}/auth/login`, { username, password }).pipe(
      tap((res) => {
        localStorage.setItem(TOKEN_KEY, res.token);
        localStorage.setItem(USER_KEY, JSON.stringify(res.user));
        this._user.set(res.user);
      })
    );
  }

  logout(redirect = true): void {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
    this._user.set(null);
    if (redirect) {
      this.router.navigate(['/login']);
    }
  }

  changePassword(currentPassword: string, newPassword: string): Observable<void> {
    return this.http.post<void>(`${environment.apiUrl}/auth/change-password`, { currentPassword, newPassword });
  }

  has(...roles: Role[]): boolean {
    const u = this._user();
    return !!u && roles.includes(u.role);
  }

  homeRoute(): string {
    return '/dashboard';
  }

  private restore(): AuthUser | null {
    try {
      const token = localStorage.getItem(TOKEN_KEY);
      const raw = localStorage.getItem(USER_KEY);
      if (!token || !raw || this.isExpired(token)) {
        localStorage.removeItem(TOKEN_KEY);
        localStorage.removeItem(USER_KEY);
        return null;
      }
      return JSON.parse(raw) as AuthUser;
    } catch {
      return null;
    }
  }

  private isExpired(token: string): boolean {
    try {
      const payload = JSON.parse(atob(token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/')));
      return typeof payload.exp === 'number' && payload.exp * 1000 <= Date.now();
    } catch {
      return true;
    }
  }
}