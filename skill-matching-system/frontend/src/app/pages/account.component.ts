import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../core/auth.service';
import { ToastService } from '../core/toast.service';

@Component({
  selector: 'app-account',
  standalone: true,
  imports: [FormsModule],
  template: `
    <div class="page-head">
      <div>
        <h1>My account</h1>
        <p>Signed in as <strong>{{ auth.user()?.username }}</strong> with the role <strong>{{ auth.roleLabel() }}</strong>.</p>
      </div>
    </div>

    <section class="panel" style="max-width:520px">
      <h2>Change password</h2>
      <div class="grid" style="grid-template-columns:1fr">
        <label class="field">Current password
          <input type="password" [(ngModel)]="current" autocomplete="current-password" />
        </label>
        <label class="field">New password (min 8 characters)
          <input type="password" [(ngModel)]="next" autocomplete="new-password" />
        </label>
        <label class="field">Repeat new password
          <input type="password" [(ngModel)]="repeat" autocomplete="new-password" />
        </label>
      </div>
      @if (repeat && next !== repeat) { <p class="small" style="color:var(--bad);margin-top:8px">The new passwords do not match.</p> }
      <div class="actions" style="margin-top:14px">
        <button type="button" (click)="save()" [disabled]="!valid()">Update password</button>
      </div>
    </section>
  `
})
export class AccountComponent {
  auth = inject(AuthService);
  private toast = inject(ToastService);

  current = '';
  next = '';
  repeat = '';

  valid(): boolean {
    return !!this.current && this.next.length >= 8 && this.next === this.repeat;
  }

  save(): void {
    this.auth.changePassword(this.current, this.next).subscribe({
      next: () => {
        this.toast.success('Password updated');
        this.current = this.next = this.repeat = '';
      }
    });
  }
}