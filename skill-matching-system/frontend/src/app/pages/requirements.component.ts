
import { DatePipe } from '@angular/common';
import { Component, OnInit, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import Swal from 'sweetalert2';

import { ApiService } from '../core/api.service';
import { LoggerService } from '../core/logger.service';
import {
  RequiredSkill,
  Requirement,
  RequirementRequest,
  Skill
} from '../core/models';
import { PrettyPipe } from '../core/pretty.pipe';

@Component({
  selector: 'app-requirements',
  standalone: true,
  imports: [FormsModule, DatePipe, PrettyPipe, RouterLink],
  template: `
    <div class="page-head">
      <div>
        <h1>Project requirements</h1>
        <p>
          Define the skills, proficiency and availability a project needs.
          Matching only runs on submitted requirements, and each run records
          the requirement version it used.
        </p>
      </div>

      <button type="button" (click)="toggleForm()">
        {{ showForm ? 'Close form' : 'New requirement' }}
      </button>
    </div>

    @if (showForm) {
      <section class="panel">
        <h2>{{ editingId ? 'Edit requirement' : 'New requirement' }}</h2>

        <div class="grid">
          <label class="field">
            Project code
            <input
              [(ngModel)]="form.projectCode"
              maxlength="30"
              placeholder="PRJ-API-002"
            />
          </label>

          <label class="field">
            Project name
            <input [(ngModel)]="form.projectName" maxlength="150" />
          </label>

          <label class="field">
            Business domain
            <input [(ngModel)]="form.businessDomain" maxlength="100" />
          </label>

          <label class="field">
            Resources needed
            <input type="number" min="1" [(ngModel)]="form.headcount" />
          </label>

          <label class="field">
            Required joining date
            <input type="date" [(ngModel)]="joiningDate" />
          </label>

          <label class="field">
            Duration (months)
            <input type="number" min="1" [(ngModel)]="form.durationMonths" />
          </label>

          <label class="field">
            Location
            <input [(ngModel)]="form.location" maxlength="100" />
          </label>

          <label class="field">
            Work arrangement
            <select [(ngModel)]="form.workMode">
              <option value="">Not specified</option>
              <option>Onsite</option>
              <option>Hybrid</option>
              <option>Remote</option>
            </select>
          </label>

          <label class="field">
            Priority
            <select [(ngModel)]="form.priority">
              <option>HIGH</option>
              <option>MEDIUM</option>
              <option>LOW</option>
            </select>
          </label>

          <label class="check">
            <input
              type="checkbox"
              [(ngModel)]="form.locationMandatory"
            />
            Location is a hard constraint
          </label>

          <label class="field wide">
            Description
            <textarea
              [(ngModel)]="form.description"
              maxlength="1000"
            ></textarea>
          </label>
        </div>

        <h3 style="margin: 18px 0 8px">Required skills</h3>

        @for (row of rows; track $index) {
          <div class="grid" style="margin-bottom: 8px; align-items: end">
            <label class="field">
              Skill
              <select [(ngModel)]="row.skillId">
                <option [ngValue]="0">Choose a skill</option>
                @for (k of skills; track k.id) {
                  <option [ngValue]="k.id">{{ k.name }}</option>
                }
              </select>
            </label>

            <label class="field">
              Minimum proficiency (1-5)
              <input
                type="number"
                min="1"
                max="5"
                [(ngModel)]="row.minProficiency"
              />
            </label>

            <label class="field">
              Minimum experience (months)
              <input
                type="number"
                min="0"
                [(ngModel)]="row.minExperienceMonths"
              />
            </label>

            <div class="actions">
              <label class="check">
                <input type="checkbox" [(ngModel)]="row.mandatory" />
                Mandatory
              </label>

              <button
                type="button"
                class="danger sm"
                (click)="removeRow($index)"
                [disabled]="rows.length === 1"
              >
                Remove
              </button>
            </div>
          </div>
        }

        <button
          type="button"
          class="secondary sm"
          (click)="addRow()"
        >
          Add another skill
        </button>

        <div class="actions" style="margin-top: 16px">
          <button
            type="button"
            (click)="save()"
            [disabled]="!canSave()"
          >
            {{ editingId ? 'Save changes' : 'Save as draft' }}
          </button>

          <button
            type="button"
            class="secondary"
            (click)="cancelForm()"
          >
            Cancel
          </button>
        </div>
      </section>
    }

    <section class="panel">
      <h2>Requirements ({{ requirements.length }})</h2>

      @if (requirements.length) {
        <div class="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Project</th>
                <th>Skills needed</th>
                <th class="num">Headcount</th>
                <th>Joining</th>
                <th>Priority</th>
                <th>Status</th>
                <th></th>
              </tr>
            </thead>

            <tbody>
              @for (r of requirements; track r.id) {
                <tr>
                  <td>
                    <strong>{{ r.projectName }}</strong>
                    <br />
                    <span class="muted small">
                      {{ r.projectCode }} - version {{ r.version }}
                    </span>
                  </td>

                  <td>
                    <div class="chips">
                      @for (s of r.skills; track s.id) {
                        <span
                          class="badge"
                          [class.warn]="!s.mandatory"
                          [title]="s.mandatory ? 'Mandatory' : 'Preferred'"
                        >
                          {{ s.skillName }}
                          {{ s.minProficiency }}/5
                          {{ s.mandatory ? '' : ' (preferred)' }}
                        </span>
                      }
                    </div>
                  </td>

                  <td class="num">{{ r.headcount }}</td>

                  <td>
                    {{
                      r.joiningDate
                        ? (r.joiningDate | date: 'dd MMM yyyy')
                        : '-'
                    }}
                  </td>

                  <td>{{ r.priority | pretty }}</td>

                  <td>
                    <span class="badge {{ r.status }}">
                      {{ r.status | pretty }}
                    </span>
                  </td>

                  <td class="actions">
                    @if (r.status === 'DRAFT') {
                      <button
                        type="button"
                        class="sm"
                        (click)="submit(r)"
                      >
                        Submit
                      </button>
                    }

                    @if (r.status === 'SUBMITTED') {
                      <a
                        [routerLink]="['/matching']"
                        [queryParams]="{ requirement: r.id }"
                      >
                        <button type="button" class="sm">Match</button>
                      </a>
                    }

                    @if (r.status !== 'CLOSED') {
                      <button
                        type="button"
                        class="secondary sm"
                        (click)="edit(r)"
                      >
                        Edit
                      </button>

                      <button
                        type="button"
                        class="danger sm"
                        (click)="close(r)"
                      >
                        Close
                      </button>
                    }
                  </td>
                </tr>
              }
            </tbody>
          </table>
        </div>
      } @else {
        <div class="empty">
          No requirements yet. Create one, then submit it so it can be matched.
        </div>
      }
    </section>
  `
})
export class RequirementsComponent implements OnInit {
  private api = inject(ApiService);
  private log = inject(LoggerService);

  requirements: Requirement[] = [];
  skills: Skill[] = [];

  showForm = false;
  editingId: number | null = null;

  form: RequirementRequest = this.blankForm();
  rows: RequiredSkill[] = [this.blankRow()];
  joiningDate = '';

  ngOnInit(): void {
    this.load();

    this.api.skills().subscribe({
      next: (skills) => {
        this.skills = skills;
      },
      error: (err) => {
        this.log.error('Failed to load skills', err);
        this.showError(err, 'Failed to load skills.');
      }
    });
  }

  load(): void {
    this.api.requirements().subscribe({
      next: (requirements) => {
        this.requirements = requirements;
      },
      error: (err) => {
        this.log.error('Failed to load requirements', err);
        this.showError(err, 'Failed to load requirements.');
      }
    });
  }

  toggleForm(): void {
    if (this.showForm) {
      this.cancelForm();
      return;
    }

    this.editingId = null;
    this.form = this.blankForm();
    this.rows = [this.blankRow()];
    this.joiningDate = '';
    this.showForm = true;
  }

  closeForm(): void {
    this.showForm = false;
    this.editingId = null;
  }

  cancelForm(): void {
    if (!this.showForm) {
      return;
    }

    Swal.fire({
      title: 'Cancel changes?',
      text: 'Any unsaved changes will be lost.',
      icon: 'question',
      showCancelButton: true,
      confirmButtonText: 'Yes, cancel',
      cancelButtonText: 'Continue editing',
      reverseButtons: true
    }).then((result) => {
      if (result.isConfirmed) {
        this.closeForm();
        this.form = this.blankForm();
        this.rows = [this.blankRow()];
        this.joiningDate = '';
      }
    });
  }

  addRow(): void {
    this.rows.push(this.blankRow());
  }

  removeRow(index: number): void {
    if (this.rows.length === 1) {
      Swal.fire({
        icon: 'warning',
        title: 'Required skill',
        text: 'At least one skill row is required.'
      });
      return;
    }

    this.rows.splice(index, 1);
  }

  canSave(): boolean {
    return (
      !!this.form.projectCode?.trim() &&
      !!this.form.projectName?.trim() &&
      Number(this.form.headcount) >= 1 &&
      Number.isInteger(Number(this.form.headcount)) &&
      this.rows.length > 0 &&
      this.rows.every(
        (row) =>
          Number(row.skillId) > 0 &&
          Number(row.minProficiency) >= 1 &&
          Number(row.minProficiency) <= 5 &&
          Number.isInteger(Number(row.minProficiency)) &&
          (row.minExperienceMonths == null ||
            Number(row.minExperienceMonths) >= 0)
      )
    );
  }

  edit(r: Requirement): void {
    this.editingId = r.id;

    this.form = {
      projectCode: r.projectCode,
      projectName: r.projectName,
      description: r.description ?? '',
      businessDomain: r.businessDomain ?? '',
      location: r.location ?? '',
      workMode: r.workMode ?? '',
      durationMonths: r.durationMonths,
      headcount: r.headcount,
      priority: r.priority ?? 'MEDIUM',
      locationMandatory: r.locationMandatory,
      skills: []
    };

    this.joiningDate = r.joiningDate ?? '';

    this.rows = r.skills.map((s) => ({
      skillId: s.skillId,
      mandatory: s.mandatory,
      minProficiency: s.minProficiency,
      minExperienceMonths: s.minExperienceMonths ?? null
    }));

    if (this.rows.length === 0) {
      this.rows = [this.blankRow()];
    }

    this.showForm = true;
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  save(): void {
    if (!this.canSave()) {
      Swal.fire({
        icon: 'warning',
        title: 'Invalid details',
        text:
          'Enter the project code and name, a valid headcount, and at least one valid required skill.'
      });
      return;
    }

    const isEditing = this.editingId !== null;
    const requirementId = this.editingId;

    const body: RequirementRequest = {
      ...this.form,
      projectCode: this.form.projectCode.trim(),
      projectName: this.form.projectName.trim(),
      joiningDate: this.joiningDate || null,
      skills: this.rows.map((row) => ({
        skillId: Number(row.skillId),
        mandatory: row.mandatory,
        minProficiency: Number(row.minProficiency),
        minExperienceMonths:
          row.minExperienceMonths == null ||
          row.minExperienceMonths === ('' as unknown as number)
            ? null
            : Number(row.minExperienceMonths)
      }))
    };

    const call = isEditing
      ? this.api.updateRequirement(requirementId!, body)
      : this.api.createRequirement(body);

    call.subscribe({
      next: (saved) => {
        this.log.info('Requirement saved', saved.projectCode);

        Swal.fire({
          icon: 'success',
          title: 'Success!',
          text: isEditing
            ? `Requirement updated to version ${saved.version}.`
            : 'Requirement saved as draft.',
          confirmButtonText: 'OK'
        }).then(() => {
          this.closeForm();
          this.form = this.blankForm();
          this.rows = [this.blankRow()];
          this.joiningDate = '';
          this.load();
        });
      },
      error: (err) => {
        this.log.error('Failed to save requirement', err);
        this.showError(err, 'Failed to save requirement.');
      }
    });
  }

  submit(r: Requirement): void {
    Swal.fire({
      title: 'Submit requirement?',
      text: `Do you want to submit ${r.projectCode}?`,
      icon: 'question',
      showCancelButton: true,
      confirmButtonText: 'Yes, submit',
      cancelButtonText: 'Cancel',
      reverseButtons: true
    }).then((result) => {
      if (!result.isConfirmed) {
        return;
      }

      this.api.submitRequirement(r.id).subscribe({
        next: () => {
          this.log.info('Requirement submitted', r.projectCode);

          Swal.fire({
            icon: 'success',
            title: 'Submitted!',
            text: `${r.projectCode} submitted successfully. It can now be matched.`,
            confirmButtonText: 'OK'
          }).then(() => this.load());
        },
        error: (err) => {
          this.log.error('Failed to submit requirement', err);
          this.showError(err, 'Failed to submit requirement.');
        }
      });
    });
  }

  close(r: Requirement): void {
    Swal.fire({
      title: 'Close requirement?',
      text: `${r.projectCode} will no longer be editable or available for matching.`,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Yes, close',
      cancelButtonText: 'Cancel',
      confirmButtonColor: '#d33',
      reverseButtons: true
    }).then((result) => {
      if (!result.isConfirmed) {
        return;
      }

      this.api.closeRequirement(r.id).subscribe({
        next: () => {
          this.log.info('Requirement closed', r.projectCode);

          Swal.fire({
            icon: 'success',
            title: 'Closed!',
            text: `${r.projectCode} closed successfully.`,
            confirmButtonText: 'OK'
          }).then(() => this.load());
        },
        error: (err) => {
          this.log.error('Failed to close requirement', err);
          this.showError(err, 'Failed to close requirement.');
        }
      });
    });
  }

  private showError(err: any, defaultMessage: string): void {
    const message =
      err?.error?.message ||
      err?.error?.detail ||
      (typeof err?.error === 'string' ? err.error : null) ||
      defaultMessage;

    Swal.fire({
      icon: 'error',
      title: 'Error!',
      text: message,
      confirmButtonText: 'OK'
    });
  }

  private blankForm(): RequirementRequest {
    return {
      projectCode: '',
      projectName: '',
      description: '',
      businessDomain: '',
      location: '',
      workMode: '',
      durationMonths: null,
      headcount: 1,
      priority: 'MEDIUM',
      locationMandatory: false,
      skills: []
    };
  }

  private blankRow(): RequiredSkill {
    return {
      skillId: 0,
      mandatory: true,
      minProficiency: 3,
      minExperienceMonths: null
    };
  }
}
