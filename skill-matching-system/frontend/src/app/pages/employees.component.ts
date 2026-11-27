import { DatePipe } from '@angular/common';
import { Component, OnInit, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import Swal from 'sweetalert2';

import { ApiService } from '../core/api.service';
import { LoggerService } from '../core/logger.service';
import {
  Employee,
  EmployeeRequest,
  EmployeeSkill,
  ResourceStatus,
  Skill,
  SkillTier,
  ValidationStatus
} from '../core/models';
import { PrettyPipe } from '../core/pretty.pipe';

interface SkillForm {
  skillId: number | null;
  tier: SkillTier;
  proficiency: number;
  experienceMonths: number | null;
  validationStatus: ValidationStatus;
  evidence: string;
}

@Component({
  selector: 'app-employees',
  standalone: true,
  imports: [FormsModule, DatePipe, PrettyPipe],
  template: `
    <div class="page-head">
      <div>
        <h1>Employee skill profiles</h1>
        <p>
          Skills carry a 1 to 5 rating and a validation status.
          Self-reported ratings are used, but flagged; missing evidence
          is never treated as lack of capability.
        </p>
      </div>

      <button type="button" (click)="toggleForm()">
        {{ showForm ? 'Close form' : 'Add employee' }}
      </button>
    </div>

    @if (showForm) {
      <section class="panel">
        <h2>{{ editingId ? 'Edit employee' : 'New employee' }}</h2>

        <div class="grid">
          <label class="field">
            Employee code
            <input
              [(ngModel)]="form.employeeCode"
              maxlength="30"
              placeholder="E1007"
            />
          </label>

          <label class="field">
            Name
            <input [(ngModel)]="form.name" maxlength="120" />
          </label>

          <label class="field">
            Designation
            <input [(ngModel)]="form.designation" maxlength="100" />
          </label>

          <label class="field">
            Department / SBU
            <input [(ngModel)]="form.department" maxlength="100" />
          </label>

          <label class="field">
            Location
            <input [(ngModel)]="form.location" maxlength="100" />
          </label>

          <label class="field">
            Resource status
            <select [(ngModel)]="form.resourceStatus">
              @for (st of statuses; track st) {
                <option [value]="st">{{ st | pretty }}</option>
              }
            </select>
          </label>

          <label class="field">
            Available from
            <input type="date" [(ngModel)]="availableFrom" />
          </label>

          <label class="field">
            Assessment score (0-100)
            <input
              type="number"
              min="0"
              max="100"
              [(ngModel)]="form.assessmentScore"
            />
          </label>

          <label class="field wide">
            Certifications
            <input [(ngModel)]="form.certifications" maxlength="500" />
          </label>

          <label class="field wide">
            Project experience
            <textarea
              [(ngModel)]="form.projectExperience"
              maxlength="1000"
            ></textarea>
          </label>
        </div>

        <div class="actions" style="margin-top:14px">
          <button
            type="button"
            (click)="saveEmployee()"
            [disabled]="!form.employeeCode.trim() || !form.name.trim()"
          >
            {{ editingId ? 'Save changes' : 'Add employee' }}
          </button>

          <button
            type="button"
            class="secondary"
            (click)="closeForm()"
          >
            Cancel
          </button>
        </div>
      </section>
    }

    <section class="panel">
      <div class="panel-head">
        <h2>Employees ({{ employees.length }})</h2>

        <label
          class="field"
          style="grid-auto-flow:column;align-items:center;gap:8px"
        >
          Show
          <select [(ngModel)]="statusFilter" (ngModelChange)="load()">
            <option value="">All statuses</option>
            @for (st of statuses; track st) {
              <option [value]="st">{{ st | pretty }}</option>
            }
          </select>
        </label>
      </div>

      @if (employees.length) {
        <div class="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Code</th>
                <th>Name</th>
                <th>Designation</th>
                <th>Location</th>
                <th>Status</th>
                <th>Available from</th>
                <th>Skills</th>
              </tr>
            </thead>

            <tbody>
              @for (e of employees; track e.id) {
                <tr class="clickable" (click)="select(e)">
                  <td>{{ e.employeeCode }}</td>
                  <td><strong>{{ e.name }}</strong></td>
                  <td>{{ e.designation || '-' }}</td>
                  <td>{{ e.location || '-' }}</td>
                  <td>
                    <span class="badge {{ e.resourceStatus }}">
                      {{ e.resourceStatus | pretty }}
                    </span>
                  </td>
                  <td>
                    {{
                      e.availableFrom
                        ? (e.availableFrom | date: 'dd MMM yyyy')
                        : '-'
                    }}
                  </td>
                  <td>{{ e.skills.length }}</td>
                </tr>
              }
            </tbody>
          </table>
        </div>
      } @else {
        <div class="empty">
          No employees match this filter. Add an employee to start
          building skill profiles.
        </div>
      }
    </section>

    @if (selected; as emp) {
      <section class="panel">
        <div class="panel-head">
          <div>
            <h2>
              {{ emp.name }}
              <span class="muted small">{{ emp.employeeCode }}</span>
            </h2>
            <p class="muted small">
              {{ emp.certifications || 'No certifications recorded' }}
            </p>
          </div>

          <div class="actions">
            <button
              type="button"
              class="secondary sm"
              (click)="editEmployee(emp)"
            >
              Edit details
            </button>

            <button
              type="button"
              class="danger sm"
              (click)="deleteEmployee(emp)"
            >
              Delete employee
            </button>
          </div>
        </div>

        @if (emp.projectExperience) {
          <p style="margin-bottom:12px">{{ emp.projectExperience }}</p>
        }

        @if (emp.skills.length) {
          <div class="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Skill</th>
                  <th>Tier</th>
                  <th class="num">Rating</th>
                  <th class="num">Experience</th>
                  <th>Validation</th>
                  <th>Evidence</th>
                  <th></th>
                </tr>
              </thead>

              <tbody>
                @for (s of emp.skills; track s.id) {
                  <tr>
                    <td><strong>{{ s.skillName }}</strong></td>
                    <td>{{ s.tier | pretty }}</td>
                    <td class="num">{{ s.proficiency }}/5</td>
                    <td class="num">{{ months(s) }}</td>

                    <td>
                      <select
                        [ngModel]="s.validationStatus"
                        (ngModelChange)="validate(emp, s, $event)"
                        aria-label="Validation status"
                      >
                        @for (v of validations; track v) {
                          <option [value]="v">{{ v | pretty }}</option>
                        }
                      </select>
                    </td>

                    <td class="small">{{ s.evidence || '-' }}</td>

                    <td class="actions">
                      <button
                        type="button"
                        class="secondary sm"
                        (click)="editSkill(s)"
                      >
                        Edit
                      </button>

                      <button
                        type="button"
                        class="danger sm"
                        (click)="removeSkill(emp, s)"
                      >
                        Remove
                      </button>
                    </td>
                  </tr>
                }
              </tbody>
            </table>
          </div>
        } @else {
          <div class="empty">
            No skills recorded for this employee yet.
          </div>
        }

        <h3 style="margin:18px 0 10px">
          Add or update a skill rating
        </h3>

        <div class="grid">
          <label class="field">
            Skill
            <select [(ngModel)]="skillForm.skillId">
              <option [ngValue]="null">Choose a skill</option>
              @for (k of skills; track k.id) {
                <option [ngValue]="k.id">{{ k.name }}</option>
              }
            </select>
          </label>

          <label class="field">
            Tier
            <select [(ngModel)]="skillForm.tier">
              <option value="PRIMARY">Primary</option>
              <option value="SECONDARY">Secondary</option>
              <option value="TERTIARY">Tertiary</option>
            </select>
          </label>

          <label class="field">
            Rating (1-5)
            <input
              type="number"
              min="1"
              max="5"
              [(ngModel)]="skillForm.proficiency"
            />
          </label>

          <label class="field">
            Experience (months)
            <input
              type="number"
              min="0"
              [(ngModel)]="skillForm.experienceMonths"
            />
          </label>

          <label class="field">
            Validation
            <select [(ngModel)]="skillForm.validationStatus">
              @for (v of validations; track v) {
                <option [value]="v">{{ v | pretty }}</option>
              }
            </select>
          </label>

          <label class="field wide">
            Evidence (assessment, certification, project)
            <input [(ngModel)]="skillForm.evidence" maxlength="1000" />
          </label>
        </div>

        <div class="actions" style="margin-top:14px">
          <button
            type="button"
            (click)="saveSkill(emp)"
            [disabled]="!skillForm.skillId"
          >
            Save skill
          </button>
        </div>
      </section>
    }
  `
})
export class EmployeesComponent implements OnInit {
  private api = inject(ApiService);
  private log = inject(LoggerService);

  readonly statuses: ResourceStatus[] = [
    'BENCH',
    'PARTIALLY_AVAILABLE',
    'ALLOCATED',
    'UNAVAILABLE'
  ];

  readonly validations: ValidationStatus[] = [
    'SELF_REPORTED',
    'MANAGER_VALIDATED',
    'ASSESSMENT_VERIFIED'
  ];

  employees: Employee[] = [];
  skills: Skill[] = [];
  selected: Employee | null = null;
  statusFilter: ResourceStatus | '' = '';

  showForm = false;
  editingId: number | null = null;
  form: EmployeeRequest = this.blankEmployee();
  availableFrom = '';
  skillForm: SkillForm = this.blankSkill();

  ngOnInit(): void {
    this.load();

    this.api.skills().subscribe({
      next: (skills) => {
        this.skills = skills;
      },
      error: (error) => {
        this.log.error('Failed to load skills', error);
        this.showError(error, 'Failed to load skills.');
      }
    });
  }

  load(): void {
    this.api.employees(this.statusFilter).subscribe({
      next: (list) => {
        this.employees = list;

        if (this.selected) {
          this.selected =
            list.find((e) => e.id === this.selected?.id) ?? null;
        }
      },
      error: (error) => {
        this.log.error('Failed to load employees', error);
        this.showError(error, 'Failed to load employees.');
      }
    });
  }

  select(e: Employee): void {
    this.selected = e;
    this.skillForm = this.blankSkill();
  }

  toggleForm(): void {
    this.showForm ? this.closeForm() : this.openNew();
  }

  openNew(): void {
    this.editingId = null;
    this.form = this.blankEmployee();
    this.availableFrom = '';
    this.showForm = true;
  }

  closeForm(): void {
    this.showForm = false;
    this.editingId = null;
  }

  editEmployee(e: Employee): void {
    this.editingId = e.id;

    this.form = {
      employeeCode: e.employeeCode,
      name: e.name,
      designation: e.designation ?? '',
      department: e.department ?? '',
      location: e.location ?? '',
      resourceStatus: e.resourceStatus,
      assessmentScore: e.assessmentScore,
      certifications: e.certifications ?? '',
      projectExperience: e.projectExperience ?? ''
    };

    this.availableFrom = e.availableFrom ?? '';
    this.showForm = true;
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  saveEmployee(): void {
    if (!this.form.employeeCode.trim() || !this.form.name.trim()) {
      void Swal.fire({
        title: 'Required fields',
        text: 'Please enter employee code and name.',
        icon: 'warning'
      });
      return;
    }

    const isEditing = this.editingId !== null;

    const body: EmployeeRequest = {
      ...this.form,
      availableFrom: this.availableFrom || null,
      assessmentScore: this.form.assessmentScore ?? null
    };

    const call = isEditing
      ? this.api.updateEmployee(this.editingId!, body)
      : this.api.createEmployee(body);

    call.subscribe({
      next: (saved) => {
        this.log.info('Employee saved', saved.employeeCode);

        void Swal.fire({
          title: 'Success!',
          text: isEditing
            ? 'Employee updated successfully.'
            : 'Employee added successfully.',
          icon: 'success',
          confirmButtonText: 'OK'
        });

        this.selected = saved;
        this.closeForm();
        this.load();
      },
      error: (error) => {
        this.log.error('Employee save failed', error);
        this.showError(error, 'Failed to save employee.');
      }
    });
  }

  deleteEmployee(e: Employee): void {
    void Swal.fire({
      title: 'Are you sure?',
      text: `Delete ${e.name} and all of their skill ratings?`,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Yes, delete',
      cancelButtonText: 'Cancel',
      confirmButtonColor: '#d33',
      cancelButtonColor: '#3085d6'
    }).then((result) => {
      if (!result.isConfirmed) {
        return;
      }

      this.api.deleteEmployee(e.id).subscribe({
        next: () => {
          this.log.info('Employee deleted', e.employeeCode);

          this.selected = null;
          this.load();

          void Swal.fire({
            title: 'Deleted!',
            text: 'Employee deleted successfully.',
            icon: 'success'
          });
        },
        error: (error) => {
          this.log.error('Employee deletion failed', error);
          this.showError(error, 'Failed to delete employee.');
        }
      });
    });
  }

  editSkill(s: EmployeeSkill): void {
    this.skillForm = {
      skillId: s.skillId,
      tier: s.tier,
      proficiency: s.proficiency,
      experienceMonths: s.experienceMonths,
      validationStatus: s.validationStatus,
      evidence: s.evidence ?? ''
    };
  }

  saveSkill(emp: Employee): void {
    const f = this.skillForm;

    if (!f.skillId) {
      void Swal.fire({
        title: 'Select a skill',
        text: 'Please choose a skill before saving.',
        icon: 'warning'
      });
      return;
    }

    if (
      !Number.isInteger(Number(f.proficiency)) ||
      Number(f.proficiency) < 1 ||
      Number(f.proficiency) > 5
    ) {
      void Swal.fire({
        title: 'Invalid rating',
        text: 'Skill rating must be between 1 and 5.',
        icon: 'warning'
      });
      return;
    }

    if (
      f.experienceMonths !== null &&
      Number(f.experienceMonths) < 0
    ) {
      void Swal.fire({
        title: 'Invalid experience',
        text: 'Experience months cannot be negative.',
        icon: 'warning'
      });
      return;
    }

    this.api.saveEmployeeSkill(emp.id, {
      skillId: f.skillId,
      tier: f.tier,
      proficiency: Number(f.proficiency),
      experienceMonths: f.experienceMonths,
      validationStatus: f.validationStatus,
      evidence: f.evidence
    }).subscribe({
      next: (updated) => {
        this.log.info('Employee skill saved', emp.employeeCode);

        this.selected = updated;
        this.skillForm = this.blankSkill();
        this.load();

        void Swal.fire({
          title: 'Success!',
          text: 'Skill saved successfully.',
          icon: 'success'
        });
      },
      error: (error) => {
        this.log.error('Failed to save employee skill', error);
        this.showError(error, 'Failed to save skill.');
      }
    });
  }

  removeSkill(emp: Employee, s: EmployeeSkill): void {
    void Swal.fire({
      title: 'Remove skill?',
      text: `Remove ${s.skillName} from ${emp.name}?`,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Yes, remove',
      cancelButtonText: 'Cancel',
      confirmButtonColor: '#d33',
      cancelButtonColor: '#3085d6'
    }).then((result) => {
      if (!result.isConfirmed) {
        return;
      }

      this.api.removeEmployeeSkill(emp.id, s.skillId).subscribe({
        next: (updated) => {
          this.log.info('Employee skill removed', s.skillName);

          this.selected = updated;
          this.load();

          void Swal.fire({
            title: 'Removed!',
            text: 'Skill removed successfully.',
            icon: 'success'
          });
        },
        error: (error) => {
          this.log.error('Skill removal failed', error);
          this.showError(error, 'Failed to remove skill.');
        }
      });
    });
  }

  validate(
    emp: Employee,
    s: EmployeeSkill,
    status: ValidationStatus
  ): void {
    this.api.validateEmployeeSkill(emp.id, s.skillId, status).subscribe({
      next: (updated) => {
        this.log.info('Employee skill validation updated', s.skillName);

        this.selected = updated;
        this.load();

        void Swal.fire({
          title: 'Success!',
          text: `${s.skillName} marked ${status
            .replace(/_/g, ' ')
            .toLowerCase()}.`,
          icon: 'success'
        });
      },
      error: (error) => {
        this.log.error('Skill validation failed', error);
        this.showError(error, 'Failed to update skill validation.');
        this.load();
      }
    });
  }

  months(s: EmployeeSkill): string {
    if (s.experienceMonths == null) {
      return 'not recorded';
    }

    const years = Math.floor(s.experienceMonths / 12);
    const rest = s.experienceMonths % 12;

    return years ? `${years}y ${rest}m` : `${rest}m`;
  }

  private showError(error: any, fallback: string): void {
    const message =
      error?.error?.message ||
      error?.error?.detail ||
      (typeof error?.error === 'string' ? error.error : null) ||
      error?.message ||
      fallback;

    void Swal.fire({
      title: 'Error!',
      text: message,
      icon: 'error',
      confirmButtonText: 'OK'
    });
  }

  private blankEmployee(): EmployeeRequest {
    return {
      employeeCode: '',
      name: '',
      designation: '',
      department: '',
      location: '',
      resourceStatus: 'BENCH',
      assessmentScore: null,
      certifications: '',
      projectExperience: ''
    };
  }

  private blankSkill(): SkillForm {
    return {
      skillId: null,
      tier: 'PRIMARY',
      proficiency: 3,
      experienceMonths: null,
      validationStatus: 'SELF_REPORTED',
      evidence: ''
    };
  }
}
