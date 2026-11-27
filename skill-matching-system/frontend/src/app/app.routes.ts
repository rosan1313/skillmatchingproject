import { Routes } from '@angular/router';
import { authGuard, guestGuard, roleGuard } from './core/auth.guard';
import { ShellComponent } from './layout/shell.component';

import { DashboardComponent } from './pages/dashboard.component';
import { SkillsComponent } from './pages/skills.component';
import { EmployeesComponent } from './pages/employees.component';
import { RequirementsComponent } from './pages/requirements.component';
import { MatchingComponent } from './pages/matching.component';
import { DecisionsComponent } from './pages/decisions.component';
import { LoginComponent } from './pages/login/login.component';
import { UsersComponent } from './pages/users.component';
import { AccountComponent } from './pages/account.component';


export const routes: Routes = [
  { path: 'login', component: LoginComponent, canActivate: [guestGuard], title: 'Sign in' },
  {
    path: '',
    component: ShellComponent,
    canActivate: [authGuard],
    children: [
      { path: '', pathMatch: 'full', redirectTo: 'dashboard' },
      { path: 'dashboard', component: DashboardComponent, title: 'Dashboard' },
      { path: 'employees', component: EmployeesComponent, title: 'Employee skill profiles' },
      { path: 'skills', component: SkillsComponent, title: 'Skill master' },
      { path: 'requirements', component: RequirementsComponent, title: 'Project requirements' },
      {
        path: 'matching', component: MatchingComponent, title: 'Run matching',
        canActivate: [roleGuard], data: { roles: ['ADMIN', 'MANAGEMENT'] }
      },
      { path: 'decisions', component: DecisionsComponent, title: 'Allocation decisions' },
      {
        path: 'users', component: UsersComponent, title: 'User management',
        canActivate: [roleGuard], data: { roles: ['ADMIN'] }
      },
      { path: 'account', component: AccountComponent, title: 'My account' }
    ]
  },
  { path: '**', redirectTo: 'dashboard' }
];