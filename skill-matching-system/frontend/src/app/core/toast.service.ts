import { Injectable, signal } from '@angular/core';

export interface Toast {
  id: number;
  kind: 'success' | 'error' | 'info';
  message: string;
  details?: string[];
}

@Injectable({ providedIn: 'root' })
export class ToastService {
  readonly toasts = signal<Toast[]>([]);
  private nextId = 1;

  success(message: string): void {
    this.push({ kind: 'success', message }, 3500);
  }

  info(message: string): void {
    this.push({ kind: 'info', message }, 3500);
  }

  error(message: string, details?: string[]): void {
    this.push({ kind: 'error', message, details }, 8000);
  }

  dismiss(id: number): void {
    this.toasts.update((list) => list.filter((t) => t.id !== id));
  }

  private push(toast: Omit<Toast, 'id'>, ttl: number): void {
    const id = this.nextId++;
    this.toasts.update((list) => [...list, { ...toast, id }]);
    setTimeout(() => this.dismiss(id), ttl);
  }
}
