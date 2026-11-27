import { Component, inject } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { ToastService } from './core/toast.service';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet],
  template: `
    <router-outlet />

    <div class="toasts" aria-live="polite">
      @for (t of toast.toasts(); track t.id) {
        <div class="toast" [class]="'toast ' + t.kind" role="status">
          <div>
            <div>{{ t.message }}</div>
            @if (t.details?.length) {
              <ul>
                @for (d of t.details; track d) { <li>{{ d }}</li> }
              </ul>
            }
          </div>
          <button type="button" class="link" (click)="toast.dismiss(t.id)" aria-label="Dismiss">Dismiss</button>
        </div>
      }
    </div>
  `
})
export class AppComponent {
  toast = inject(ToastService);
}