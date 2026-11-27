import { DatePipe, DecimalPipe } from '@angular/common';
import { Component, Input, OnInit, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../core/api.service';
import { LoggerService } from '../core/logger.service';
import { CandidateMatch, Decision, DecisionStatus, MatchRun, Requirement } from '../core/models';
import { PrettyPipe } from '../core/pretty.pipe';
import { ToastService } from '../core/toast.service';
import Swal from 'sweetalert2';

@Component({
  selector: 'app-matching',
  standalone: true,
  imports: [FormsModule, DatePipe, DecimalPipe, PrettyPipe],
  template: `
    <div class="page-head">
      <div>
        <h1>Run matching</h1>
        <p>Scores come from the configured scoring rules, not from AI judgement. Candidates who fail a mandatory skill are ranked below those who meet every one, whatever their score.</p>
      </div>
    </div>

    <section class="panel">
      <div class="grid" style="align-items:end">
        <label class="field">Submitted requirement
          <select [ngModel]="selectedId" (ngModelChange)="onSelect($event)">
            <option [ngValue]="null">Choose a requirement</option>
            @for (r of requirements; track r.id) {
              <option [ngValue]="r.id">{{ r.projectCode }} - {{ r.projectName }} (needs {{ r.headcount }})</option>
            }
          </select>
        </label>
        <div class="actions">
          <button type="button" (click)="runMatching()" [disabled]="!selectedId || running">
            {{ running ? 'Matching...' : run ? 'Run matching again' : 'Run matching' }}
          </button>
        </div>
      </div>
      @if (!requirements.length) {
        <p class="muted" style="margin-top:12px">No submitted requirements yet. Submit a requirement on the Project requirements page first.</p>
      }
    </section>

    @if (run; as r) {
      <section class="panel">
        <div class="panel-head">
          <div>
            <h2>{{ r.projectCode }} - {{ r.projectName }}</h2>
            <p class="muted small">
              Run {{ r.runId }} on requirement version {{ r.requirementVersion }} by {{ r.runBy }},
              {{ r.runAt | date: 'dd MMM yyyy, HH:mm' }}
            </p>
          </div>
          <div class="chips">
            @for (w of entries(r.scoringWeights); track w[0]) {
              <span class="badge" [title]="'Weight in the overall score'">{{ w[0] }} {{ w[1] }}%</span>
            }
          </div>
        </div>

        <h3 style="margin-bottom:8px">Ranked candidates ({{ r.eligibleCandidates.length }})</h3>
        @if (r.eligibleCandidates.length) {
          <div class="table-wrap">
            <table>
              <thead>
                <tr><th class="num">#</th><th>Candidate</th><th>Match score</th><th>Category</th><th>Mandatory skills</th><th>Decision</th><th></th></tr>
              </thead>
              <tbody>
                @for (c of r.eligibleCandidates; track c.employeeId) {
                  <tr>
                    <td class="num">{{ c.rank }}</td>
                    <td>
                      <strong>{{ c.name }}</strong><br />
                      <span class="muted small">{{ c.employeeCode }} - {{ c.designation || 'no designation' }} - {{ c.location || 'location unknown' }}</span>
                    </td>
                    <td>
                      <div class="gauge">
                        <div class="gauge-track"><div class="gauge-fill {{ c.category }}" [style.width.%]="c.overallScore"></div></div>
                        <b>{{ c.overallScore | number: '1.1-1' }}</b>
                      </div>
                    </td>
                    <td><span class="badge {{ c.category }}">{{ c.categoryLabel }}</span></td>
                    <td>
                      @if (c.mandatoryMet) { <span class="badge ok">All met</span> }
                      @else { <span class="badge bad">Not met</span> }
                    </td>
                    <td>
                      @if (decisionFor(c); as d) { <span class="badge {{ d.status }}">{{ d.status | pretty }}</span> }
                      @else { <span class="muted small">None yet</span> }
                    </td>
                    <td><button type="button" class="secondary sm" (click)="toggle(c)">{{ expanded === c.employeeId ? 'Hide details' : 'Why this score' }}</button></td>
                  </tr>
                  @if (expanded === c.employeeId) {
                    <tr class="detail">
                      <td colspan="7">
                        <p style="margin-bottom:14px">{{ c.explanation }}</p>
                        <div class="cols">
                          <div>
                            <h3>Score breakdown</h3>
                            <div class="criteria" style="margin-top:8px">
                              @for (k of entries(c.criterionScores); track k[0]) {
                                <div class="row">
                                  <span>{{ k[0] }}</span>
                                  <div class="gauge-track"><div class="gauge-fill" [style.width.%]="k[1]"></div></div>
                                  <b>{{ k[1] | number: '1.0-0' }}</b>
                                </div>
                              }
                            </div>
                            <h3 style="margin-top:14px">What moved the score</h3>
                            <ul class="plain">
                              @for (f of c.scoreFactors; track f) {
                                <li [class.factor-plus]="f.startsWith('+')" [class.factor-minus]="f.startsWith('-')">{{ f }}</li>
                              }
                            </ul>
                          </div>
                          <div>
                            <h3>Skills</h3>
                            <ul class="plain">
                              <li>Matching: {{ c.matchingSkills.length ? c.matchingSkills.join(', ') : 'none' }}</li>
                              @if (c.exceedingSkills.length) { <li>Above minimum: {{ c.exceedingSkills.join(', ') }}</li> }
                              @if (c.belowLevelSkills.length) { <li>Below required level: {{ c.belowLevelSkills.join(', ') }}</li> }
                              @if (c.missingMandatory.length) { <li>Missing mandatory: {{ c.missingMandatory.join(', ') }}</li> }
                              @if (c.missingPreferred.length) { <li>Missing preferred: {{ c.missingPreferred.join(', ') }}</li> }
                              @for (t of c.transferableSkills; track t) { <li>Related: {{ t }}</li> }
                            </ul>
                            @if (c.dataNotes.length) {
                              <h3 style="margin-top:14px">Data notes</h3>
                              <ul class="plain">@for (n of c.dataNotes; track n) { <li class="muted">{{ n }}</li> }</ul>
                            }
                            <h3 style="margin-top:14px">Next steps</h3>
                            <ul class="plain">@for (n of c.nextSteps; track n) { <li>{{ n }}</li> }</ul>
                          </div>
                        </div>

                        @if (c.gaps.length) {
                          <h3 style="margin:16px 0 8px">Skill gaps and learning plan</h3>
                          <table>
                            <thead><tr><th>Skill</th><th>Gap</th><th class="num">Has / needs</th><th>Recommended action</th><th>Validate by</th></tr></thead>
                            <tbody>
                              @for (g of c.gaps; track g.skillName) {
                                <tr>
                                  <td><strong>{{ g.skillName }}</strong> @if (g.mandatory) { <span class="badge bad">Mandatory</span> }</td>
                                  <td>{{ g.gapType | pretty }}</td>
                                  <td class="num">{{ g.actualProficiency }} / {{ g.requiredProficiency }}</td>
                                  <td>{{ g.recommendedAction }}</td>
                                  <td>{{ g.validation }}</td>
                                </tr>
                              }
                            </tbody>
                          </table>
                          <p class="muted small" style="margin-top:6px">Learning actions come from the approved resource on each skill. L&amp;K should review them before they are assigned.</p>
                        }

                        <div class="actions" style="margin-top:16px">
                          <button type="button" class="secondary sm" (click)="decide(c, 'SHORTLISTED')">Shortlist</button>
                          <button type="button" class="secondary sm" (click)="decide(c, 'UNDER_REVIEW')">Mark under review</button>
                          <button type="button" class="sm" (click)="decide(c, 'ACCEPTED')">Accept</button>
                          <button type="button" class="secondary sm" (click)="decide(c, 'DEFERRED')">Defer</button>
                          <button type="button" class="danger sm" (click)="decide(c, 'REJECTED')">Reject</button>
                          @if (decisionFor(c)?.status === 'ACCEPTED') {
                            <button type="button" class="sm" (click)="decide(c, 'ALLOCATION_CONFIRMED')">Confirm allocation</button>
                          }
                        </div>
                      </td>
                    </tr>
                  }
                }
              </tbody>
            </table>
          </div>
        } @else {
          <div class="empty">No resource is eligible for this requirement. Check the lists below for people who become free later.</div>
        }
      </section>

      <div class="cols">
        <section class="panel">
          <h2>Available later ({{ r.futureAvailability.length }})</h2>
          @if (r.futureAvailability.length) {
            <table>
              <thead><tr><th>Candidate</th><th class="num">Score</th><th>Free from</th></tr></thead>
              <tbody>
                @for (c of r.futureAvailability; track c.employeeId) {
                  <tr>
                    <td><strong>{{ c.name }}</strong><br /><span class="muted small">{{ c.categoryLabel }}</span></td>
                    <td class="num">{{ c.overallScore | number: '1.1-1' }}</td>
                    <td>{{ c.availableFrom | date: 'dd MMM yyyy' }}</td>
                  </tr>
                }
              </tbody>
            </table>
            <p class="muted small" style="margin-top:6px">Not deployable by the required joining date, so they are not ranked.</p>
          } @else {
            <div class="empty">Nobody becomes available after the joining date.</div>
          }
        </section>

        <section class="panel">
          <h2>Excluded ({{ r.excludedCandidates.length }})</h2>
          @if (r.excludedCandidates.length) {
            <table>
              <thead><tr><th>Candidate</th><th>Reason</th></tr></thead>
              <tbody>
                @for (c of r.excludedCandidates; track c.employeeId) {
                  <tr><td><strong>{{ c.name }}</strong></td><td>{{ c.exclusionReason }}</td></tr>
                }
              </tbody>
            </table>
          } @else {
            <div class="empty">No resource was excluded by a hard constraint.</div>
          }
        </section>
      </div>
    }
  `
})
export class MatchingComponent implements OnInit {
  /** Optional ?requirement=ID query parameter (bound via withComponentInputBinding). */
  @Input() requirement?: string;

  private api = inject(ApiService);
  private toast = inject(ToastService);
  private log = inject(LoggerService);

  requirements: Requirement[] = [];
  selectedId: number | null = null;
  run: MatchRun | null = null;
  running = false;
  expanded: number | null = null;
  private latestDecisions = new Map<number, Decision>();

  ngOnInit(): void {
    this.api.requirements('SUBMITTED').subscribe({
      next: (list) => {
        this.requirements = list;
        const preset = Number(this.requirement);
        if (preset && list.some((r) => r.id === preset)) {
          this.onSelect(preset);
        }
      }
    });
  }

  onSelect(id: number | null): void {
    this.selectedId = id;
    this.run = null;
    this.expanded = null;
    this.latestDecisions.clear();
    if (!id) {
      return;
    }
    this.api.latestRun(id).subscribe({ next: (r) => (this.run = r), error: () => (this.run = null) });
    this.loadDecisions(id);
  }

  runMatching(): void {
    if (!this.selectedId) {
      return;
    }
    this.running = true;
    this.api.runMatching(this.selectedId).subscribe({
      next: (r) => {
        this.run = r;
        this.running = false;
        this.expanded = r.eligibleCandidates[0]?.employeeId ?? null;
        this.log.info(`Matching run ${r.runId} complete`);
        this.toast.success(`Matching complete: ${r.eligibleCandidates.length} eligible candidates ranked`);
      },
      error: () => (this.running = false)
    });
  }

  toggle(c: CandidateMatch): void {
    this.expanded = this.expanded === c.employeeId ? null : c.employeeId;
  }

  entries(record: Record<string, number>): [string, number][] {
    return Object.entries(record);
  }

  decisionFor(c: CandidateMatch): Decision | undefined {
    return this.latestDecisions.get(c.employeeId);
  }



async decide(c: CandidateMatch, status: DecisionStatus): Promise<void> {
  if (!this.selectedId || !this.run) {
    return;
  }

  let reason: string | undefined;

  if (status === 'REJECTED' || status === 'DEFERRED') {
    const result = await Swal.fire({
      title: `Reason for ${status.toLowerCase()}`,
      text: `Enter a reason for ${c.name}`,
      input: 'textarea',
      inputPlaceholder: 'Enter reason here...',
      showCancelButton: true,
      confirmButtonText: 'Submit',
      cancelButtonText: 'Cancel',
      inputValidator: (value) =>
        value?.trim() ? null : 'A reason is required.',
    });

    if (!result.isConfirmed) {
      return;
    }

    reason = result.value.trim();
  }

  const requirementId = this.selectedId;
  const runId = this.run.runId;

  this.api.recordDecision({
    requirementId,
    employeeId: c.employeeId,
    matchingRunId: runId,
    status,
    reason,
  }).subscribe({
    next: async () => {
      await Swal.fire({
        icon: 'success',
        title: status === 'ALLOCATION_CONFIRMED'
          ? 'Allocation Confirmed'
          : 'Decision Saved',
        text: `${c.name}: ${status.replace(/_/g, ' ').toLowerCase()}`,
        confirmButtonText: 'OK',
      });

      this.loadDecisions(requirementId);
    },
    error: (err) => {
      const message =
        err?.error?.message ||
        err?.error?.error ||
        'Unable to save the decision. Please try again.';

      Swal.fire({
        icon: 'error',
        title: status === 'ALLOCATION_CONFIRMED'
          ? 'Allocation Failed'
          : 'Unable to Save Decision',
        text: message,
        confirmButtonText: 'OK',
      });
    },
  });
}


  private loadDecisions(requirementId: number): void {
    this.api.decisions(requirementId).subscribe({
      next: (list) => {
        this.latestDecisions.clear();
        // list is newest first; keep the first (latest) per employee
        for (const d of list) {
          if (!this.latestDecisions.has(d.employeeId)) {
            this.latestDecisions.set(d.employeeId, d);
          }
        }
      }
    });
  }
}
