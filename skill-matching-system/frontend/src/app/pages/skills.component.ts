import { Component, OnInit, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../core/api.service';
import { LoggerService } from '../core/logger.service';
import { Skill } from '../core/models';
import { ToastService } from '../core/toast.service';

@Component({
  selector: 'app-skills',
  standalone: true,
  imports: [FormsModule],
  template: `
    <div class="page-head">
      <div>
        <h1>Skill master</h1>
        <p>One shared list of skills for employee profiles and project requirements. Related skills drive transferable-skill detection; the learning resource feeds upskilling recommendations.</p>
      </div>
    </div>

    <section class="panel">
      <h2>{{ editingId ? 'Edit skill' : 'Add a skill' }}</h2>
      <div class="grid">
        <label class="field">Name
          <input [(ngModel)]="form.name" maxlength="100" placeholder="Spring Boot" />
        </label>
        <label class="field">Category
          <input [(ngModel)]="form.category" maxlength="100" placeholder="Backend" />
        </label>
        <label class="field">Related skills (comma separated)
          <input [(ngModel)]="form.relatedSkills" maxlength="500" placeholder="Spring MVC, Spring Framework" />
        </label>
        <label class="field">Approved learning resource
          <input [(ngModel)]="form.learningResource" maxlength="500" placeholder="L&K Spring Boot REST track" />
        </label>
      </div>
      <div class="actions" style="margin-top:14px">
        <button type="button" (click)="save()" [disabled]="!form.name.trim()">{{ editingId ? 'Save changes' : 'Add skill' }}</button>
        @if (editingId) { <button type="button" class="secondary" (click)="reset()">Cancel</button> }
      </div>
    </section>

    <section class="panel">
      <h2>All skills ({{ skills.length }})</h2>
      @if (skills.length) {
        <div class="table-wrap">
          <table>
            <thead><tr><th>Skill</th><th>Category</th><th>Related skills</th><th>Learning resource</th><th></th></tr></thead>
            <tbody>
              @for (s of skills; track s.id) {
                <tr>
                  <td><strong>{{ s.name }}</strong></td>
                  <td>{{ s.category || '-' }}</td>
                  <td>{{ s.relatedSkills || '-' }}</td>
                  <td>{{ s.learningResource || '-' }}</td>
                  <td class="actions">
                    <button type="button" class="secondary sm" (click)="edit(s)">Edit</button>
                    <button type="button" class="danger sm" (click)="remove(s)">Delete</button>
                  </td>
                </tr>
              }
            </tbody>
          </table>
        </div>
      } @else {
        <div class="empty">No skills yet. Add the first skill above.</div>
      }
    </section>
  `
})
export class SkillsComponent implements OnInit {
  private api = inject(ApiService);
  private toast = inject(ToastService);
  private log = inject(LoggerService);

  skills: Skill[] = [];
  form: Skill = this.blank();
  editingId: number | null = null;

  ngOnInit(): void {
    this.load();
  }

  load(): void {
    this.api.skills().subscribe({ next: (s) => (this.skills = s) });
  }

  save(): void {
    const call = this.editingId ? this.api.updateSkill(this.editingId, this.form) : this.api.createSkill(this.form);
    call.subscribe({
      next: (s) => {
        this.log.info('Skill saved', s);
        this.toast.success(this.editingId ? 'Skill updated' : 'Skill added');
        this.reset();
        this.load();
      }
    });
  }

  edit(s: Skill): void {
    this.editingId = s.id ?? null;
    this.form = { ...s };
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  remove(s: Skill): void {
    if (!s.id || !confirm(`Delete skill "${s.name}"?`)) {
      return;
    }
    this.api.deleteSkill(s.id).subscribe({
      next: () => {
        this.toast.success('Skill deleted');
        this.load();
      }
    });
  }

  reset(): void {
    this.form = this.blank();
    this.editingId = null;
  }

  private blank(): Skill {
    return { name: '', category: '', relatedSkills: '', learningResource: '' };
  }
}
