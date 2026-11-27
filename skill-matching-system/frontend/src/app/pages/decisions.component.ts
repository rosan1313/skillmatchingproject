import { DatePipe } from '@angular/common';
import { Component, OnInit, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import Swal from 'sweetalert2';

import { ApiService } from '../core/api.service';
import { AuditEntry, Decision, Requirement } from '../core/models';
import { PrettyPipe } from '../core/pretty.pipe';
import { ToastService } from '../core/toast.service';

@Component({
  selector: 'app-decisions',
  standalone: true,
  imports: [FormsModule, DatePipe, PrettyPipe],
  template: `
    <div class="page-head">
      <div>
        <h1>Allocation decisions</h1>
        <p>
          Every shortlist, acceptance, rejection and confirmation is kept
          with who decided and why. The system recommends; people decide.
        </p>
      </div>
    </div>

    <section class="panel">
      <div class="panel-head">
        <h2>Decisions ({{ decisions.length }})</h2>

        <label
          class="field"
          style="grid-auto-flow:column;align-items:center;gap:8px"
        >
          Requirement

          <select
            [(ngModel)]="requirementId"
            (ngModelChange)="load()"
          >
            <option [ngValue]="null">All requirements</option>

            @for (r of requirements; track r.id) {
              <option [ngValue]="r.id">{{ r.projectCode }}</option>
            }
          </select>
        </label>
      </div>

      @if (decisions.length) {
        <div class="table-wrap">
          <table>
            <thead>
              <tr>
                <th>When</th>
                <th>Project</th>
                <th>Candidate</th>
                <th>Decision</th>
                <th>Reason / comments</th>
                <th>By</th>
                <th>Outcome</th>
              </tr>
            </thead>

            <tbody>
              @for (d of decisions; track d.id) {
                <tr>
                  <td class="small">
                    {{ d.decidedAt | date: 'dd MMM yyyy, HH:mm' }}
                  </td>

                  <td>{{ d.projectCode }}</td>

                  <td>
                    <strong>{{ d.employeeName }}</strong>
                    <br />
                    <span class="muted small">{{ d.employeeCode }}</span>
                  </td>

                  <td>
                    <span class="badge {{ d.status }}">
                      {{ d.status | pretty }}
                    </span>
                  </td>

                  <td class="small">
                    {{ d.reason || d.comments || '-' }}
                  </td>

                  <td class="small">{{ d.decidedBy }}</td>

                  <td>
                    @if (d.status === 'ALLOCATION_CONFIRMED') {
                      <div class="actions">
                        @if (d.deployed === null) {
                          <button
                            type="button"
                            class="sm"
                            (click)="deployed(d, true)"
                          >
                            Deployed
                          </button>

                          <button
                            type="button"
                            class="secondary sm"
                            (click)="deployed(d, false)"
                          >
                            Not deployed
                          </button>
                        } @else {
                          <span
                            class="badge"
                            [class.ok]="d.deployed"
                          >
                            {{ d.deployed ? 'Deployed' : 'Not deployed' }}
                          </span>
                        }

                        @if (d.feedbackRating) {
                          <span class="small muted">
                            Feedback {{ d.feedbackRating }}/5
                          </span>
                        } @else {
                          <button
                            type="button"
                            class="link sm"
                            (click)="feedback(d)"
                          >
                            Rate recommendation
                          </button>
                        }
                      </div>
                    } @else {
                      <span class="muted small">-</span>
                    }
                  </td>
                </tr>
              }
            </tbody>
          </table>
        </div>
      } @else {
        <div class="empty">
          No decisions recorded yet. Open a matching result and shortlist
          or accept a candidate.
        </div>
      }
    </section>

    <section class="panel">
      <h2>Audit trail</h2>

      @if (audit.length) {
        <div class="table-wrap">
          <table>
            <thead>
              <tr>
                <th>When</th>
                <th>User</th>
                <th>Action</th>
                <th>Record</th>
                <th>Details</th>
              </tr>
            </thead>

            <tbody>
              @for (a of audit; track a.id) {
                <tr>
                  <td class="small">
                    {{ a.timestamp | date: 'dd MMM yyyy, HH:mm:ss' }}
                  </td>
                  <td class="small">{{ a.performedBy }}</td>
                  <td class="small">{{ a.action | pretty }}</td>
                  <td class="small">{{ a.entityType }} {{ a.entityId }}</td>
                  <td class="small">{{ a.details }}</td>
                </tr>
              }
            </tbody>
          </table>
        </div>
      } @else {
        <div class="empty">No audit entries yet.</div>
      }
    </section>
  `
})
export class DecisionsComponent implements OnInit {
  private api = inject(ApiService);
  private toast = inject(ToastService);

  decisions: Decision[] = [];
  requirements: Requirement[] = [];
  audit: AuditEntry[] = [];
  requirementId: number | null = null;

  ngOnInit(): void {
    this.api.requirements().subscribe({
      next: (r) => {
        this.requirements = r;
      },
      error: (err) => {
        this.showError(err, 'Failed to load requirements');
      }
    });

    this.load();
  }

  load(): void {
    this.api.decisions(this.requirementId ?? undefined).subscribe({
      next: (d) => {
        this.decisions = d;
      },
      error: (err) => {
        this.showError(err, 'Failed to load decisions');
      }
    });

    this.api.audit().subscribe({
      next: (a) => {
        this.audit = a;
      },
      error: (err) => {
        this.showError(err, 'Failed to load audit trail');
      }
    });
  }

  deployed(d: Decision, value: boolean): void {
    Swal.fire({
      title: value ? 'Confirm deployment?' : 'Confirm status change?',
      text: value
        ? `Mark ${d.employeeName} as deployed to ${d.projectCode}?`
        : `Mark ${d.employeeName} as not deployed to ${d.projectCode}?`,
      icon: 'question',
      showCancelButton: true,
      confirmButtonText: value ? 'Yes, deployed' : 'Yes, update',
      cancelButtonText: 'Cancel',
      confirmButtonColor: '#4f46e5',
      cancelButtonColor: '#9ca3af',
      reverseButtons: true,
      buttonsStyling: true,
      customClass: {
        popup: 'skillmatch-swal-popup',
        title: 'skillmatch-swal-title',
        confirmButton: 'skillmatch-swal-button',
        cancelButton: 'skillmatch-swal-cancel'
      }
    }).then((result) => {
      if (!result.isConfirmed) {
        return;
      }

      this.api.markDeployed(d.id, value).subscribe({
        next: () => {
          this.showSuccess(
            'Status updated!',
            value
              ? 'Candidate marked as deployed successfully.'
              : 'Candidate marked as not deployed successfully.'
          );

          this.load();
        },
        error: (err) => {
          this.showError(err, 'Failed to update deployment status');
        }
      });
    });
  }

  async feedback(d: Decision): Promise<void> {
    const result = await Swal.fire({
      title: 'Rate recommendation',
      text: `How good was the recommendation for ${d.employeeName}?`,
      input: 'select',
      inputOptions: {
        '1': '1 - Poor',
        '2': '2 - Below average',
        '3': '3 - Average',
        '4': '4 - Good',
        '5': '5 - Excellent'
      },
      inputPlaceholder: 'Choose your rating',
      width: '550px',
      padding: '20px',
      showCancelButton: true,
      confirmButtonText: 'Submit rating',
      cancelButtonText: 'Cancel',
      confirmButtonColor: '#4f46e5',
      cancelButtonColor: '#9ca3af',
      reverseButtons: true,
      inputValidator: (value) => {
        if (!value) {
          return 'Please select a rating.';
        }

        return undefined;
      },
      customClass: {
        popup: 'skillmatch-swal-popup',
        title: 'skillmatch-swal-title',
        confirmButton: 'skillmatch-swal-button',
        cancelButton: 'skillmatch-swal-cancel'
      }
    });

    if (!result.isConfirmed || !result.value) {
      return;
    }

    this.api.addFeedback(d.id, Number(result.value)).subscribe({
      next: () => {
        this.showSuccess(
          'Feedback saved!',
          'Your recommendation rating has been recorded.'
        );

        this.load();
      },
      error: (err) => {
        this.showError(err, 'Failed to save feedback');
      }
    });
  }

  private showSuccess(title: string, text: string): void {
    Swal.fire({
      title,
      text,
      icon: 'success',
      confirmButtonText: 'OK',
      confirmButtonColor: '#4f46e5',
      timer: 2200,
      timerProgressBar: true,
      customClass: {
        popup: 'skillmatch-swal-popup',
        title: 'skillmatch-swal-title',
        confirmButton: 'skillmatch-swal-button'
      }
    });
  }

  private showError(err: any, fallbackMessage: string): void {
    const message =
      err?.error?.message ||
      err?.error?.detail ||
      (typeof err?.error === 'string' ? err.error : null) ||
      fallbackMessage;

    Swal.fire({
      title: 'Operation failed',
      text: message,
      icon: 'error',
      confirmButtonText: 'OK',
      confirmButtonColor: '#dc2626',
      customClass: {
        popup: 'skillmatch-swal-popup',
        title: 'skillmatch-swal-title',
        confirmButton: 'skillmatch-swal-button'
      }
    });
  }
}

styles: [`

/* Skill Match - SweetAlert2 Clean Design */

.skillmatch-swal-popup {
  width: 420px !important;
  max-width: calc(100% - 32px) !important;
  padding: 28px 24px !important;
  border-radius: 14px !important;
  background: #ffffff !important;
  font-family: Arial, Helvetica, sans-serif !important;
  box-shadow: 0 12px 40px rgba(0, 0, 0, 0.12) !important;
}

.skillmatch-swal-title {
  margin: 8px 0 12px !important;
  color: #1f2937 !important;
  font-family: Arial, Helvetica, sans-serif !important;
  font-size: 22px !important;
  font-weight: 600 !important;
}

.skillmatch-swal-popup .swal2-html-container {
  color: #64748b !important;
  font-size: 14px !important;
  line-height: 1.6 !important;
}

.skillmatch-swal-button,
.skillmatch-swal-cancel {
  min-width: 90px !important;
  margin: 5px !important;
  padding: 10px 20px !important;
  border: none !important;
  border-radius: 8px !important;
  font-size: 14px !important;
  font-weight: 600 !important;
  box-shadow: none !important;
  cursor: pointer !important;
}

.skillmatch-swal-button {
  background: #4f46e5 !important;
  color: #ffffff !important;
}

.skillmatch-swal-button:hover {
  background: #4338ca !important;
}

.skillmatch-swal-cancel {
  background: #f1f5f9 !important;
  color: #334155 !important;
}

.skillmatch-swal-cancel:hover {
  background: #e2e8f0 !important;
}

.skillmatch-swal-popup .swal2-select {
  box-sizing: border-box !important;
  width: 100% !important;
  max-width: 100% !important;
  margin: 16px 0 !important;
  padding: 10px 12px !important;
  border: 1px solid #d1d5db !important;
  border-radius: 8px !important;
  background: #ffffff !important;
  color: #374151 !important;
  font-size: 14px !important;
  outline: none !important;
  box-shadow: none !important;
}

.skillmatch-swal-popup .swal2-select:focus {
  border-color: #6366f1 !important;
  box-shadow: 0 0 0 3px rgba(99, 102, 241, 0.12) !important;
}

.skillmatch-swal-popup .swal2-icon {
  margin: 8px auto 16px !important;
}

@media (max-width: 480px) {
  .skillmatch-swal-popup {
    width: auto !important;
    padding: 24px 18px !important;
  }

  .skillmatch-swal-title {
    font-size: 19px !important;
  }
}
`]
