import { Injectable } from '@angular/core';

/** Holds the acting user's name. Replace with real authentication (JWT / SSO) for production. */
@Injectable({ providedIn: 'root' })
export class SessionService {
  userName = localStorage.getItem('sm.user') ?? 'Management User';

  save(): void {
    localStorage.setItem('sm.user', this.userName);
  }
}
