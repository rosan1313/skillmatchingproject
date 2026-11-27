import { DatePipe } from '@angular/common';
import { Component, OnInit, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../core/api.service';
import { AuthService, AuthUser, ROLE_LABELS, Role } from '../core/auth.service';
import { ToastService } from '../core/toast.service';

@Component({
  selector: 'app-users',
  standalone: true,
  imports: [FormsModule, DatePipe],
  template: `
    <div class="page-head">
      <div>
        <h1>User management</h1>
        <p>Create accounts and choose what each person can do. Role changes and deactivation take effect on the user's next request.</p>
      </div>
    </div>

    <section class="panel">
      <h2>{{ editing ? 'Edit user ' + editing.username : 'Add a user' }}</h2>
      <div class="grid">
        @if (!editing) {
          <label class="field">Username
            <input [(ngModel)]="form.username" maxlength="60" autocomplete="off" placeholder="first.last" />
          </label>
        }
        <label class="field">Full name
          <input [(ngModel)]="form.fullName" maxlength="120" />
        </label>
        <label class="field">Email
          <input type="email" [(ngModel)]="form.email" maxlength="150" />
        </label>
        <label class="field">Role
          <select [(ngModel)]="form.role" [disabled]="isSelf(editing)">
            @for (r of roles; track r) { <option [value]="r">{{ label(r) }}</option> }
          </select>
        </label>
        @if (!editing) {
          <label class="field">Initial password (min 8 characters)
            <input type="password" [(ngModel)]="form.password" maxlength="100" autocomplete="new-password" />
          </label>
        } @else {
          <label class="check" style="align-self:end">
            <input type="checkbox" [(ngModel)]="form.active" [disabled]="isSelf(editing)" /> Account active
          </label>
        }
      </div>
      <div class="actions" style="margin-top:14px">
        <button type="button" (click)="save()" [disabled]="!canSave()">{{ editing ? 'Save changes' : 'Create user' }}</button>
        @if (editing) { <button type="button" class="secondary" (click)="reset()">Cancel</button> }
      </div>
    </section>

    <section class="panel">
      <h2>All users ({{ users.length }})</h2>
      <div class="table-wrap">
        <table>
          <thead><tr><th>Username</th><th>Name</th><th>Role</th><th>Status</th><th>Last sign-in</th><th></th></tr></thead>
          <tbody>
            @for (u of users; track u.id) {
              <tr>
                <td><strong>{{ u.username }}</strong></td>
                <td>{{ u.fullName }}<br /><span class="muted small">{{ u.email || '' }}</span></td>
                <td><span class="badge">{{ label(u.role) }}</span></td>
                <td><span class="badge" [class.ok]="u.active" [class.bad]="!u.active">{{ u.active ? 'Active' : 'Deactivated' }}</span></td>
                <td class="small">{{ u.lastLoginAt ? (u.lastLoginAt | date: 'dd MMM yyyy, HH:mm') : 'never' }}</td>
                <td class="actions">
                  <button type="button" class="secondary sm" (click)="edit(u)">Edit</button>
                  <button type="button" class="secondary sm" (click)="startReset(u)">Reset password</button>
                </td>
              </tr>
              @if (resetFor?.id === u.id) {
                <tr class="detail">
                  <td colspan="6">
                    <div class="actions">
                      <label class="field" style="min-width:260px">New password for {{ u.username }} (min 8 characters)
                        <input type="password" [(ngModel)]="newPassword" maxlength="100" autocomplete="new-password" />
                      </label>
                      <button type="button" class="sm" (click)="doReset(u)" [disabled]="newPassword.length < 8">Set password</button>
                      <button type="button" class="secondary sm" (click)="resetFor = null; newPassword = ''">Cancel</button>
                    </div>
                  </td>
                </tr>
              }
            }
          </tbody>
        </table>
      </div>
    </section>
  `
})
export class UsersComponent implements OnInit {
  private api = inject(ApiService);
  private toast = inject(ToastService);
  private auth = inject(AuthService);

  readonly roles: Role[] = ['ADMIN', 'MANAGEMENT', 'LND', 'VIEWER'];
  users: AuthUser[] = [];
  editing: AuthUser | null = null;
  form = this.blank();
  resetFor: AuthUser | null = null;
  newPassword = '';

  ngOnInit(): void {
    this.load();
  }

  label(r: Role): string {
    return ROLE_LABELS[r];
  }

  isSelf(u: AuthUser | null): boolean {
    return !!u && u.username.toLowerCase() === this.auth.user()?.username.toLowerCase();
  }

  load(): void {
    this.api.users().subscribe({ next: (u) => (this.users = u) });
  }

  canSave(): boolean {
    if (!this.form.fullName.trim()) {
      return false;
    }
    return this.editing ? true : this.form.username.trim().length >= 3 && this.form.password.length >= 8;
  }

  save(): void {
    if (this.editing) {
      const { fullName, email, role, active } = this.form;
      this.api.updateUser(this.editing.id, { fullName, email, role, active }).subscribe({
        next: () => { this.toast.success('User updated'); this.reset(); this.load(); }
      });
    } else {
      const { username, fullName, email, password, role } = this.form;
      this.api.createUser({ username, fullName, email, password, role }).subscribe({
        next: () => { this.toast.success('User created'); this.reset(); this.load(); }
      });
    }
  }

  edit(u: AuthUser): void {
    this.editing = u;
    this.form = { username: u.username, fullName: u.fullName, email: u.email ?? '', password: '', role: u.role, active: u.active };
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  startReset(u: AuthUser): void {
    this.resetFor = u;
    this.newPassword = '';
  }

  doReset(u: AuthUser): void {
    this.api.resetUserPassword(u.id, this.newPassword).subscribe({
      next: () => { this.toast.success(`Password reset for ${u.username}`); this.resetFor = null; this.newPassword = ''; }
    });
  }

  reset(): void {
    this.editing = null;
    this.form = this.blank();
  }

  private blank() {
    return { username: '', fullName: '', email: '', password: '', role: 'VIEWER' as Role, active: true };
  }
}