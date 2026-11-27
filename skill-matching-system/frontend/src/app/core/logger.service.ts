import { Injectable } from '@angular/core';

/** Thin wrapper over console so logging can later be redirected to a remote sink. */
@Injectable({ providedIn: 'root' })
export class LoggerService {
  debug(message: string, ...data: unknown[]): void {
    console.debug(`[DEBUG] ${message}`, ...data);
  }
  info(message: string, ...data: unknown[]): void {
    console.info(`[INFO] ${message}`, ...data);
  }
  warn(message: string, ...data: unknown[]): void {
    console.warn(`[WARN] ${message}`, ...data);
  }
  error(message: string, ...data: unknown[]): void {
    console.error(`[ERROR] ${message}`, ...data);
  }
}
