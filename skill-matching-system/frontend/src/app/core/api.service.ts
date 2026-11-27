import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import { AuthUser, Role } from './auth.service';
import {
  AuditEntry, DashboardSummary, Decision, DecisionRequest, Employee, EmployeeRequest, EmployeeSkillRequest,
  MatchRun, Requirement, RequirementRequest, RequirementStatus, ResourceStatus, Skill, ValidationStatus
} from './models';

@Injectable({ providedIn: 'root' })
export class ApiService {
  private readonly base = environment.apiUrl;

  constructor(private http: HttpClient) {}

  // dashboard & audit
  dashboard(): Observable<DashboardSummary> {
    return this.http.get<DashboardSummary>(`${this.base}/dashboard`);
  }
  audit(): Observable<AuditEntry[]> {
    return this.http.get<AuditEntry[]>(`${this.base}/audit`);
  }

  // skills
  skills(): Observable<Skill[]> {
    return this.http.get<Skill[]>(`${this.base}/skills`);
  }
  createSkill(skill: Skill): Observable<Skill> {
    return this.http.post<Skill>(`${this.base}/skills`, skill);
  }
  updateSkill(id: number, skill: Skill): Observable<Skill> {
    return this.http.put<Skill>(`${this.base}/skills/${id}`, skill);
  }
  deleteSkill(id: number): Observable<void> {
    return this.http.delete<void>(`${this.base}/skills/${id}`);
  }

  // employees
  employees(status?: ResourceStatus | ''): Observable<Employee[]> {
    let params = new HttpParams();
    if (status) {
      params = params.set('status', status);
    }
    return this.http.get<Employee[]>(`${this.base}/employees`, { params });
  }
  createEmployee(req: EmployeeRequest): Observable<Employee> {
    return this.http.post<Employee>(`${this.base}/employees`, req);
  }
  updateEmployee(id: number, req: EmployeeRequest): Observable<Employee> {
    return this.http.put<Employee>(`${this.base}/employees/${id}`, req);
  }
  deleteEmployee(id: number): Observable<void> {
    return this.http.delete<void>(`${this.base}/employees/${id}`);
  }
  saveEmployeeSkill(employeeId: number, req: EmployeeSkillRequest): Observable<Employee> {
    return this.http.post<Employee>(`${this.base}/employees/${employeeId}/skills`, req);
  }
  removeEmployeeSkill(employeeId: number, skillId: number): Observable<Employee> {
    return this.http.delete<Employee>(`${this.base}/employees/${employeeId}/skills/${skillId}`);
  }
  validateEmployeeSkill(employeeId: number, skillId: number, status: ValidationStatus, evidence?: string): Observable<Employee> {
    return this.http.patch<Employee>(`${this.base}/employees/${employeeId}/skills/${skillId}/validation`, { status, evidence });
  }

  // requirements
  requirements(status?: RequirementStatus): Observable<Requirement[]> {
    let params = new HttpParams();
    if (status) {
      params = params.set('status', status);
    }
    return this.http.get<Requirement[]>(`${this.base}/requirements`, { params });
  }
  createRequirement(req: RequirementRequest): Observable<Requirement> {
    return this.http.post<Requirement>(`${this.base}/requirements`, req);
  }
  updateRequirement(id: number, req: RequirementRequest): Observable<Requirement> {
    return this.http.put<Requirement>(`${this.base}/requirements/${id}`, req);
  }
  submitRequirement(id: number): Observable<Requirement> {
    return this.http.post<Requirement>(`${this.base}/requirements/${id}/submit`, {});
  }
  closeRequirement(id: number): Observable<Requirement> {
    return this.http.post<Requirement>(`${this.base}/requirements/${id}/close`, {});
  }

  // matching
  runMatching(requirementId: number): Observable<MatchRun> {
    return this.http.post<MatchRun>(`${this.base}/matching/requirements/${requirementId}/run`, {});
  }
  latestRun(requirementId: number): Observable<MatchRun> {
    return this.http.get<MatchRun>(`${this.base}/matching/requirements/${requirementId}/latest`);
  }

  // decisions
  decisions(requirementId?: number): Observable<Decision[]> {
    let params = new HttpParams();
    if (requirementId) {
      params = params.set('requirementId', requirementId);
    }
    return this.http.get<Decision[]>(`${this.base}/decisions`, { params });
  }
  recordDecision(req: DecisionRequest): Observable<Decision> {
    return this.http.post<Decision>(`${this.base}/decisions`, req);
  }
  markDeployed(id: number, deployed: boolean): Observable<Decision> {
    return this.http.patch<Decision>(`${this.base}/decisions/${id}/deployment`, { deployed });
  }
  addFeedback(id: number, rating: number, comments?: string): Observable<Decision> {
    return this.http.patch<Decision>(`${this.base}/decisions/${id}/feedback`, { rating, comments });
  }


  


    users(): Observable<AuthUser[]> {
    return this.http.get<AuthUser[]>(`${this.base}/users`);
  }
  createUser(req: { username: string; fullName: string; email: string; password: string; role: Role }): Observable<AuthUser> {
    return this.http.post<AuthUser>(`${this.base}/users`, req);
  }
  updateUser(id: number, req: { fullName: string; email: string; role: Role; active: boolean }): Observable<AuthUser> {
    return this.http.put<AuthUser>(`${this.base}/users/${id}`, req);
  }
  resetUserPassword(id: number, newPassword: string): Observable<void> {
    return this.http.post<void>(`${this.base}/users/${id}/reset-password`, { newPassword });
  }


  
}
