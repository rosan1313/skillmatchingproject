import { HttpErrorResponse } from '@angular/common/http';
import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { AuthService } from '../../core/auth.service';
import { environment } from '../../../environments/environment';


function buildSpiral(): string {
  const cx = 60, cy = 60, turns = 2.35, r0 = 7, r1 = 50, steps = 160;
  const pts: string[] = [];
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const theta = -Math.PI / 2 + t * turns * 2 * Math.PI;
    const r = r0 + (r1 - r0) * t;
    pts.push(`${(cx + r * Math.cos(theta)).toFixed(2)} ${(cy + r * Math.sin(theta)).toFixed(2)}`);
  }
  return 'M' + pts.join(' L');
}

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [FormsModule],
  template: `
    <div class="login-page">
      <section class="brand-side">
        <svg class="mark" viewBox="0 0 120 120" aria-hidden="true">
          <path [attr.d]="spiral" />
        </svg>
        <h1 class="brand-name">{{ brand }}</h1>
        <p class="notice">
          Unauthorized exchange of {{ brand }} &amp; Office email credentials leading to malpractices and misuse will
          be treated as act of indiscipline and action will be taken on parties involved in the exchange.
        </p>
      </section>

      <section class="form-side">
        <form class="card" (ngSubmit)="submit()" novalidate>
          <label for="username">Username</label>
          <input
            id="username" name="username" type="text" class="field"
            [(ngModel)]="username" autocomplete="username" autocapitalize="off" spellcheck="false" autofocus
          />

          <label for="password">Password</label>
          <div class="pw-row">
            <input
              id="password" name="password" class="field"
              [type]="showPassword ? 'text' : 'password'"
              [(ngModel)]="password" autocomplete="current-password"
            />
            <button type="button" class="eye" (click)="showPassword = !showPassword"
                    [attr.aria-label]="showPassword ? 'Hide password' : 'Show password'" [attr.aria-pressed]="showPassword">
              @if (showPassword) {
                <svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                  <path d="M3 3l18 18M10.6 10.6a2 2 0 0 0 2.8 2.8M9.9 5.2A10.4 10.4 0 0 1 12 5c6 0 9.5 7 9.5 7a16.7 16.7 0 0 1-3.2 4M6.1 6.1C3.9 7.7 2.5 12 2.5 12s3.5 7 9.5 7c1.6 0 3-.4 4.2-1"/>
                </svg>
              } @else {
                <svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                  <path d="M2.5 12S6 5 12 5s9.5 7 9.5 7-3.5 7-9.5 7S2.5 12 2.5 12z"/><circle cx="12" cy="12" r="3"/>
                </svg>
              }
            </button>
          </div>

          <div class="forgot-row">
            <button type="button" class="forgot" (click)="forgot()">Forgot Password?</button>
          </div>

          <p class="msg error" role="alert" aria-live="assertive">{{ error }}</p>
          @if (info) { <p class="msg info" role="status">{{ info }}</p> }

          <button type="submit" class="sign-in" [disabled]="loading">
            {{ loading ? 'Signing in...' : 'Sign In' }}
          </button>
        </form>
      </section>

      <footer class="foot">
        <span class="copy">Copyright &copy; {{ company }}.</span>
        <span class="follow">
          <span>Follow Us On:</span>
          <a href="#" aria-label="Facebook" (click)="$event.preventDefault()">
            <svg viewBox="0 0 24 24" fill="currentColor"><path d="M13.5 21v-7.5h2.6l.4-3h-3V8.6c0-.9.3-1.5 1.6-1.5h1.6V4.4c-.3 0-1.2-.1-2.3-.1-2.3 0-3.9 1.4-3.9 4v2.2H7.9v3h2.6V21h3z"/></svg>
          </a>
          <a href="#" aria-label="Twitter" (click)="$event.preventDefault()">
            <svg viewBox="0 0 24 24" fill="currentColor"><path d="M23.953 4.57a10 10 0 01-2.825.775 4.958 4.958 0 002.163-2.723c-.951.555-2.005.959-3.127 1.184a4.92 4.92 0 00-8.384 4.482C7.69 8.095 4.067 6.13 1.64 3.162a4.822 4.822 0 00-.666 2.475c0 1.71.87 3.213 2.188 4.096a4.904 4.904 0 01-2.228-.616v.06a4.923 4.923 0 003.946 4.827 4.996 4.996 0 01-2.212.085 4.936 4.936 0 004.604 3.417 9.867 9.867 0 01-6.102 2.105c-.39 0-.779-.023-1.17-.067a13.995 13.995 0 007.557 2.209c9.053 0 13.998-7.496 13.998-13.985 0-.21 0-.42-.015-.63A9.935 9.935 0 0024 4.59z"/></svg>
          </a>
          <a href="#" aria-label="Instagram" (click)="$event.preventDefault()">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4.2"/><circle cx="17.4" cy="6.6" r="1" fill="currentColor" stroke="none"/></svg>
          </a>
          <a href="#" aria-label="LinkedIn" (click)="$event.preventDefault()">
            <svg viewBox="0 0 24 24" fill="currentColor"><path d="M4.98 3.5a2.5 2.5 0 11-.02 5 2.5 2.5 0 01.02-5zM3 9.75h4V21H3V9.75zM9.75 9.75h3.8v1.54h.05c.53-1 1.82-2.05 3.75-2.05 4 0 4.75 2.63 4.75 6.05V21h-4v-4.95c0-1.18-.02-2.7-1.65-2.7-1.65 0-1.9 1.29-1.9 2.62V21h-4V9.75z"/></svg>
          </a>
          <a href="#" aria-label="YouTube" (click)="$event.preventDefault()">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="2.5" y="5" width="19" height="14" rx="4"/><path d="M10 9l5 3-5 3z" fill="currentColor" stroke="none"/></svg>
          </a>
        </span>
      </footer>
    </div>
  `,
  styles: [`
    :host { display: block; }
    .login-page {
      position: relative;
      min-height: 100vh;
      display: grid;
      grid-template-columns: 1fr 1fr;
      font-family: 'Roboto', 'Segoe UI', Arial, sans-serif;
      color: #fff;
      overflow: hidden;
      background:
        radial-gradient(circle at 0% 100%, #0b2c69 0%, rgba(11, 44, 105, 0) 52%),
        radial-gradient(circle at 42% 105%, rgba(255, 255, 255, .13) 0, rgba(255, 255, 255, 0) 30%),
        linear-gradient(100deg, #3d61ac 0%, #5f81c4 48%, #a3b3d7 100%);
    }
    .login-page::before {
      content: '';
      position: absolute; left: 12%; bottom: -34%;
      width: 62vw; height: 62vw; max-width: 900px; max-height: 900px;
      border-radius: 50%;
      border: 70px solid rgba(255, 255, 255, .035);
      pointer-events: none;
    }

    .brand-side {
      position: relative; z-index: 1;
      display: flex; flex-direction: column; align-items: center; justify-content: center;
      padding: 40px 18px 170px;
      text-align: center;
    }
    .mark { width: 92px; height: 92px; }
    .mark path { fill: none; stroke: #fff; stroke-width: 7; stroke-linecap: round; stroke-linejoin: round; }
    .brand-name { margin: 18px 0 38px; font: 600 40px/1.1 'Roboto', 'Segoe UI', Arial, sans-serif; letter-spacing: .5px; }
    .notice { max-width: 645px; font-size: 14.5px; line-height: 1.55; font-weight: 400; margin: 0; }

    .form-side {
      position: relative; z-index: 1;
      display: flex; align-items: center; justify-content: flex-start;
      padding: 0 24px 120px 6px;
    }
    .card {
      width: 100%; max-width: 478px;
      background: #fff; color: #1b2f5b;
      border-radius: 22px;
      padding: 46px 50px 52px 41px;
      box-shadow: 0 10px 40px rgba(7, 28, 70, .18);
    }
    .card label { display: block; font-size: 15px; font-weight: 400; color: #1c3560; margin-bottom: 22px; }
    .card label[for='password'] { margin-top: 30px; }
    .field {
      display: block; width: 100%; height: 31px;
      padding: 0 10px; font: 400 12px 'Roboto', 'Segoe UI', Arial, sans-serif; color: #111;
      background: #e8eefb; border: 0; border-bottom: 1px solid #7a8aae; border-radius: 0;
      outline: none;
    }
    .field:focus { background: #e0e9fb; border-bottom: 2px solid #0d2f6b; }
    .pw-row { display: flex; align-items: stretch; }
    .pw-row .field { flex: 1; }
    .eye {
      width: 35px; height: 31px; padding: 0; display: grid; place-items: center;
      background: #eef0f6; border: 0; color: #1b2f5b; cursor: pointer;
    }
    .eye:hover { background: #e2e6f1; }
    .eye:focus-visible, .forgot:focus-visible, .sign-in:focus-visible { outline: 2px solid #0d2f6b; outline-offset: 2px; }
    .forgot-row { text-align: right; margin: 14px 0 18px; }
    .forgot { background: none; border: 0; padding: 0; font: 400 13px 'Roboto', Arial, sans-serif; color: #2b22e6; cursor: pointer; }
    .forgot:hover { text-decoration: underline; }
    .msg { min-height: 0; margin: 0 0 8px; font-size: 13px; line-height: 1.35; }
    .msg:empty { display: none; }
    .msg.error { color: #b42318; }
    .msg.info { color: #1c3560; background: #e8eefb; padding: 6px 8px; border-radius: 4px; }
    .sign-in {
      width: calc(100% - 2px); margin-left: 2px; height: 45px;
      background: #0d2f6b; color: #fff; border: 1px solid #0a2556; border-radius: 5px;
      font: 500 24px 'Roboto', 'Segoe UI', Arial, sans-serif; cursor: pointer;
      transition: background .15s;
    }
    .sign-in:hover:not(:disabled) { background: #0a2556; }
    .sign-in:disabled { opacity: .7; cursor: progress; }

    .foot {
      position: absolute; left: 0; right: 0; bottom: 0; z-index: 1;
      display: flex; justify-content: space-between; align-items: flex-end; gap: 16px; flex-wrap: wrap;
      padding: 0 119px 12px 18px;
    }
    .copy { font-size: 14px; font-weight: 700; }
    .follow { display: flex; align-items: center; gap: 12px; font-size: 18px; font-weight: 400; }
    .follow span { margin-right: 2px; }
    .follow a { display: inline-grid; place-items: center; width: 28px; height: 28px; color: #fff; }
    .follow a:hover { opacity: .8; }
    .follow svg { width: 26px; height: 26px; }

    @media (max-width: 900px) {
      .login-page { grid-template-columns: 1fr; padding-bottom: 80px; }
      .brand-side { padding: 36px 18px 8px; }
      .brand-name { margin-bottom: 14px; }
      .notice { display: none; }
      .form-side { justify-content: center; padding: 18px 16px 24px; }
      .card { padding: 32px 26px 36px; }
      .foot { padding: 0 16px 12px; justify-content: center; }
    }
  `]
})
export class LoginComponent {
  private auth = inject(AuthService);
  private router = inject(Router);
  private route = inject(ActivatedRoute);

  readonly brand = environment.brandName;
  readonly company = environment.companyName;
  readonly spiral = buildSpiral();

  username = '';
  password = '';
  showPassword = false;
  loading = false;
  error = '';
  info = '';

  submit(): void {
    if (this.loading) {
      return;
    }
    this.error = '';
    this.info = '';
    if (!this.username.trim() || !this.password) {
      this.error = 'Please enter your username and password.';
      return;
    }
    this.loading = true;
    this.auth.login(this.username.trim(), this.password).subscribe({
      next: () => {
        this.loading = false;
        this.router.navigateByUrl(this.safeReturnUrl() ?? this.auth.homeRoute());
      },
      error: (err: HttpErrorResponse) => {
        this.loading = false;
        this.password = '';
        if (err.status === 0) {
          this.error = 'Cannot reach the server. Please try again in a moment.';
        } else {
          this.error = err.error?.message ?? 'Sign in failed. Please try again.';
        }
      }
    });
  }

  forgot(): void {
    this.error = '';
    this.info = 'Please contact your administrator to reset your password.';
  }

  private safeReturnUrl(): string | null {
    const url = this.route.snapshot.queryParamMap.get('returnUrl');
    return url && url.startsWith('/') && !url.startsWith('//') && !url.startsWith('/login') ? url : null;
  }
}