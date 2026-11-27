import { Component, inject } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { AuthService } from '../core/auth.service';

@Component({
  selector: 'app-shell',
  standalone: true,
  imports: [RouterOutlet, RouterLink, RouterLinkActive],
  template: `
    <div class="shell">
      <aside class="side">
        <div class="brand">
          <span class="brand-mark" aria-hidden="true"></span>
          <div>
            <strong>Skill Match</strong>
            <small>CSM Technologies L&amp;K</small>
          </div>
        </div>

        <nav aria-label="Main">
          <a routerLink="/dashboard" routerLinkActive="active">Dashboard</a>
          <a routerLink="/requirements" routerLinkActive="active">Project requirements</a>
          @if (auth.canManageProject()) {
            <a routerLink="/matching" routerLinkActive="active">Run matching</a>
          }
          <a routerLink="/decisions" routerLinkActive="active">Allocation decisions</a>
          <a routerLink="/employees" routerLinkActive="active">Employee profiles</a>
          <a routerLink="/skills" routerLinkActive="active">Skill master</a>
          @if (auth.isAdmin()) {
            <a routerLink="/users" routerLinkActive="active">User management</a>
          }
        </nav>

        <div class="who">
          <a routerLink="/account" class="who-link" aria-label="My account">
            <strong>{{ auth.user()?.fullName }}</strong>
            <span class="role-chip">{{ auth.roleLabel() }}</span>
          </a>
          <button type="button" class="secondary sm" (click)="auth.logout()">Sign out</button>
        </div>
      </aside>

      <main class="main">
        <router-outlet />
      </main>
    </div>
  `
})
export class ShellComponent {
  auth = inject(AuthService);
}