import { DatePipe, DecimalPipe } from '@angular/common';
import { Component, OnInit, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ApiService } from '../core/api.service';
import { AuditEntry, DashboardSummary } from '../core/models';
import { PrettyPipe } from '../core/pretty.pipe';

interface CapacitySegment {
  key: string;
  label: string;
  count: number;
  percent: number;
}

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [DatePipe, DecimalPipe, RouterLink, PrettyPipe],
  template: `
    <div class="dash">
      @if (summary; as s) {
        <!-- Hero: capacity of the whole workforce in one bar -->
        <section class="hero" aria-labelledby="dash-title">
          <div class="hero-top">
            <div>
              <p class="kicker">Resource overview</p>
             
            </div>
            <a class="cta" routerLink="/matching">Run matching</a>
          </div>

          <div class="capacity" role="img" [attr.aria-label]="capacityLabel(s)">
            @for (seg of segments(s); track seg.key; let i = $index) {
              @if (seg.count > 0) {
                <div class="seg seg-{{ seg.key }}" [style.width.%]="seg.percent" [style.--i]="i"></div>
              }
            }
            @if (!s.totalEmployees) {
              <div class="seg seg-empty" style="width:100%"></div>
            }
          </div>

          <ul class="legend">
            @for (seg of segments(s); track seg.key) {
              <li>
                <span class="swatch sw-{{ seg.key }}"></span>
                <span class="legend-count">{{ seg.count }}</span>
                <span class="legend-label">{{ seg.label }}</span>
                <span class="legend-pct">{{ seg.percent | number: '1.0-0' }}%</span>
              </li>
            }
            <li class="legend-total">
              <span class="legend-count">{{ s.totalEmployees }}</span>
              <span class="legend-label">Employee profiles</span>
            </li>
          </ul>
        </section>

        <!-- Requirements strip -->
        <section class="reqs" aria-label="Requirement summary">
          <div class="req">
            <div class="req-num">{{ s.draftRequirements }}</div>
            <div class="req-lbl">Drafts not submitted</div>
          </div>
          <div class="req">
            <div class="req-num">{{ s.awaitingReview }}</div>
            <div class="req-lbl">Awaiting management review</div>
          </div>
          <div class="req req-strong">
            <div class="req-num">{{ s.activeRequirements }}</div>
            <div class="req-lbl">Active requirements</div>
          </div>
          <div class="req">
            <div class="req-num">{{ s.confirmedAllocations }}</div>
            <div class="req-lbl">Allocations confirmed</div>
          </div>
        </section>

        <div class="cols">
          <section class="panel" aria-labelledby="skills-title">
            <h2 id="skills-title">Most requested skills</h2>
            @if (s.mostRequestedSkills.length) {
              <ul class="skills">
                @for (k of s.mostRequestedSkills; track k.name) {
                  <li>
                    <div class="skill-row">
                      <span class="skill-name">{{ k.name }}</span>
                      <span class="skill-count">{{ k.count }}</span>
                    </div>
                    <div class="skill-track">
                      <div class="skill-fill" [style.width.%]="skillWidth(s, k.count)"></div>
                    </div>
                  </li>
                }
              </ul>
            } @else {
              <div class="empty">No requirements yet. Create one to see demand by skill.</div>
            }
            <p class="last-run">
              Last matching run:
              <strong>{{ s.lastMatchingRun ? (s.lastMatchingRun | date: 'dd MMM yyyy, HH:mm') : 'none yet' }}</strong>
            </p>
          </section>

          <section class="panel" aria-labelledby="activity-title">
            <h2 id="activity-title">Recent activity</h2>
            @if (audit.length) {
              <ol class="timeline">
                @for (a of audit; track a.id) {
                  <li>
                    <span class="dot"></span>
                    <div class="tl-body">
                      <div class="tl-head">
                        <span class="tl-action">{{ a.action | pretty }}</span>
                        <time class="tl-time">{{ a.timestamp | date: 'dd MMM, HH:mm' }}</time>
                      </div>
                      <div class="tl-details">{{ a.details }}</div>
                      <div class="tl-who">by {{ a.performedBy }}</div>
                    </div>
                  </li>
                }
              </ol>
            } @else {
              <div class="empty">Changes to requirements, skills, matching and decisions will be listed here.</div>
            }
          </section>
        </div>
      } @else if (loading) {
        <div class="state">Loading overview...</div>
      } @else {
        <div class="state state-error">The overview could not be loaded. Check that the backend is running, then reload.</div>
      }
    </div>
  `,
  styles: [`
    :host {
      --ink: #14213d;
      --ink-soft: #4a5775;
      --paper: #f2f5f9;
      --card: #ffffff;
      --line: #dde3ec;
      --bench: #f59e2b;
      --partial: #19a39a;
      --allocated: #2f45b5;
      --unavailable: #aab3c5;
      --radius-lg: 22px;
      --radius-sm: 10px;
      display: block;
      color: var(--ink);
      font-family: 'Manrope', 'Segoe UI', system-ui, -apple-system, sans-serif;
    }

    .dash { display: grid; gap: 22px; }

    /* ---------- Hero ---------- */
    .hero {
      background: var(--ink);
      color: #eef2fb;
      border-radius: var(--radius-lg);
      padding: 34px 36px 28px;
      position: relative;
      overflow: hidden;
    }
    .hero::after {
      content: '';
      position: absolute;
      right: -90px;
      top: -90px;
      width: 280px;
      height: 280px;
      border-radius: 50%;
      border: 44px solid rgba(245, 158, 43, 0.12);
      pointer-events: none;
    }
    .hero-top {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      gap: 28px;
      position: relative;
      z-index: 1;
    }
    .kicker {
      margin: 0 0 10px;
      font-size: 0.85rem;
      font-weight: 600;
      color: #9fb0d6;
    }
    h1 {
      margin: 0;
      max-width: 30ch;
      font-family: 'Fraunces', Georgia, 'Times New Roman', serif;
      font-weight: 600;
      font-size: clamp(1.5rem, 2.6vw, 2.15rem);
      line-height: 1.22;
      letter-spacing: -0.01em;
    }
    .cta {
      flex-shrink: 0;
      display: inline-block;
      padding: 12px 22px;
      border-radius: 999px;
      background: var(--bench);
      color: var(--ink);
      font-weight: 700;
      font-size: 0.95rem;
      text-decoration: none;
      transition: transform 0.15s ease, box-shadow 0.15s ease;
    }
    .cta:hover { transform: translateY(-1px); box-shadow: 0 8px 20px rgba(245, 158, 43, 0.35); }
    .cta:focus-visible { outline: 3px solid #fff; outline-offset: 3px; }

    /* Capacity bar: the one memorable element */
    .capacity {
      display: flex;
      gap: 4px;
      height: 46px;
      margin: 34px 0 18px;
      position: relative;
      z-index: 1;
    }
    .seg {
      height: 100%;
      border-radius: 8px;
      transform-origin: left center;
      animation: grow 0.9s cubic-bezier(0.2, 0.8, 0.2, 1) both;
      animation-delay: calc(var(--i, 0) * 0.12s);
    }
    .seg:first-child { border-radius: 23px 8px 8px 23px; }
    .seg:last-child { border-radius: 8px 23px 23px 8px; }
    .seg:only-child { border-radius: 23px; }
    .seg-bench { background: var(--bench); }
    .seg-partial { background: var(--partial); }
    .seg-allocated { background: #5b72e8; }
    .seg-unavailable { background: var(--unavailable); }
    .seg-empty { background: rgba(255, 255, 255, 0.1); }
    @keyframes grow { from { transform: scaleX(0); opacity: 0; } to { transform: scaleX(1); opacity: 1; } }

    .legend {
      list-style: none;
      margin: 0;
      padding: 0;
      display: flex;
      flex-wrap: wrap;
      gap: 12px 30px;
      position: relative;
      z-index: 1;
    }
    .legend li { display: flex; align-items: baseline; gap: 8px; }
    .swatch { width: 12px; height: 12px; border-radius: 4px; align-self: center; }
    .sw-bench { background: var(--bench); }
    .sw-partial { background: var(--partial); }
    .sw-allocated { background: #5b72e8; }
    .sw-unavailable { background: var(--unavailable); }
    .legend-count { font-size: 1.35rem; font-weight: 800; font-variant-numeric: tabular-nums; }
    .legend-label { font-size: 0.9rem; color: #b9c5e2; }
    .legend-pct { font-size: 0.8rem; color: #7f91ba; font-variant-numeric: tabular-nums; }
    .legend-total { margin-left: auto; padding-left: 30px; border-left: 1px solid rgba(255, 255, 255, 0.18); }

    /* ---------- Requirements strip ---------- */
    .reqs {
      display: grid;
      grid-template-columns: repeat(4, 1fr);
      background: var(--card);
      border: 1px solid var(--line);
      border-radius: var(--radius-lg);
      overflow: hidden;
    }
    .req { padding: 22px 26px; border-left: 1px solid var(--line); }
    .req:first-child { border-left: 0; }
    .req-num {
      font-family: 'Fraunces', Georgia, serif;
      font-size: 2.3rem;
      font-weight: 600;
      line-height: 1;
      font-variant-numeric: tabular-nums;
    }
    .req-lbl { margin-top: 8px; font-size: 0.88rem; color: var(--ink-soft); }
    .req-strong { background: #fff6e6; }
    .req-strong .req-num { color: #b86e00; }

    /* ---------- Panels ---------- */
    .cols { display: grid; grid-template-columns: 1fr 1.25fr; gap: 22px; align-items: start; }
    .panel {
      background: var(--card);
      border: 1px solid var(--line);
      border-radius: var(--radius-lg);
      padding: 26px 28px;
    }
    .panel h2 {
      margin: 0 0 20px;
      font-family: 'Fraunces', Georgia, serif;
      font-size: 1.2rem;
      font-weight: 600;
    }

    /* Skills as proportional bars */
    .skills { list-style: none; margin: 0; padding: 0; display: grid; gap: 16px; }
    .skill-row { display: flex; justify-content: space-between; align-items: baseline; margin-bottom: 6px; }
    .skill-name { font-weight: 600; font-size: 0.95rem; }
    .skill-count { font-weight: 800; font-variant-numeric: tabular-nums; color: var(--allocated); }
    .skill-track { height: 8px; background: var(--paper); border-radius: 999px; overflow: hidden; }
    .skill-fill {
      height: 100%;
      border-radius: 999px;
      background: linear-gradient(90deg, var(--allocated), #6a82f0);
      animation: grow 0.8s ease-out both;
      transform-origin: left center;
    }
    .last-run {
      margin: 24px 0 0;
      padding-top: 16px;
      border-top: 1px dashed var(--line);
      font-size: 0.85rem;
      color: var(--ink-soft);
    }
    .last-run strong { color: var(--ink); }

    /* Activity timeline */
    .timeline { list-style: none; margin: 0; padding: 0; position: relative; }
    .timeline::before {
      content: '';
      position: absolute;
      left: 6px;
      top: 8px;
      bottom: 8px;
      width: 2px;
      background: var(--line);
    }
    .timeline li { position: relative; padding: 0 0 18px 28px; }
    .timeline li:last-child { padding-bottom: 0; }
    .dot {
      position: absolute;
      left: 0;
      top: 5px;
      width: 14px;
      height: 14px;
      border-radius: 50%;
      background: var(--card);
      border: 3px solid var(--partial);
    }
    .tl-head { display: flex; justify-content: space-between; gap: 12px; align-items: baseline; }
    .tl-action { font-weight: 700; font-size: 0.95rem; }
    .tl-time { font-size: 0.8rem; color: var(--ink-soft); white-space: nowrap; font-variant-numeric: tabular-nums; }
    .tl-details { margin-top: 3px; font-size: 0.9rem; color: var(--ink-soft); line-height: 1.45; }
    .tl-who { margin-top: 3px; font-size: 0.8rem; color: #8592ad; }

    /* Empty and loading states */
    .empty, .state {
      padding: 22px;
      border: 1.5px dashed var(--line);
      border-radius: var(--radius-sm);
      color: var(--ink-soft);
      font-size: 0.92rem;
      line-height: 1.5;
      background: var(--paper);
    }
    .state { background: var(--card); text-align: center; padding: 48px 22px; }
    .state-error { border-color: #e7a3a3; color: #8a2c2c; background: #fff5f5; }

    /* ---------- Responsive ---------- */
    @media (max-width: 960px) {
      .cols { grid-template-columns: 1fr; }
      .reqs { grid-template-columns: repeat(2, 1fr); }
      .req:nth-child(3) { border-left: 0; }
      .req:nth-child(n + 3) { border-top: 1px solid var(--line); }
    }
    @media (max-width: 640px) {
      .hero { padding: 26px 22px 22px; }
      .hero-top { flex-direction: column; }
      .capacity { height: 36px; }
      .legend-total { margin-left: 0; padding-left: 0; border-left: 0; }
      .panel { padding: 22px 20px; }
    }
    @media (prefers-reduced-motion: reduce) {
      .seg, .skill-fill { animation: none; }
      .cta { transition: none; }
    }
  `]
})
export class DashboardComponent implements OnInit {
  private api = inject(ApiService);
  summary: DashboardSummary | null = null;
  audit: AuditEntry[] = [];
  loading = true;

  ngOnInit(): void {
    this.api.dashboard().subscribe({
      next: (s) => { this.summary = s; this.loading = false; },
      error: () => (this.loading = false)
    });
    this.api.audit().subscribe({ next: (a) => (this.audit = a.slice(0, 8)) });
  }

  segments(s: DashboardSummary): CapacitySegment[] {
    const total = s.totalEmployees || 0;
    const pct = (n: number) => (total ? (n / total) * 100 : 0);
    return [
      { key: 'bench', label: 'On the bench', count: s.benchResources, percent: pct(s.benchResources) },
      { key: 'partial', label: 'Partially available', count: s.partiallyAvailableResources, percent: pct(s.partiallyAvailableResources) },
      { key: 'allocated', label: 'Allocated', count: s.allocatedResources, percent: pct(s.allocatedResources) },
      { key: 'unavailable', label: 'Unavailable', count: s.unavailableResources, percent: pct(s.unavailableResources) }
    ];
  }

  capacityLabel(s: DashboardSummary): string {
    return this.segments(s).map((x) => `${x.count} ${x.label.toLowerCase()}`).join(', ');
  }

  skillWidth(s: DashboardSummary, count: number): number {
    const max = Math.max(...s.mostRequestedSkills.map((k) => k.count), 1);
    return (count / max) * 100;
  }
}