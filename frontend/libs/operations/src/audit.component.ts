import { activityLabel, activitySource, activityFields, activityOptions } from '../../ui/src/activity-labels';
import { ChangeDetectionStrategy,Component,DestroyRef,inject,signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormsModule } from '@angular/forms';
import { finalize } from 'rxjs';
import { dateTime,utcTime } from '../../events/src/event-models';
import { OperationsApi,operationError } from './operations-api';
import { AuditPage,AuditRecord } from './operation-models';
@Component({
    selector: 'etp-audit', imports: [FormsModule], changeDetection: ChangeDetectionStrategy.OnPush, templateUrl: './audit.component.html', styleUrl: './operations.scss'
})
export class AuditComponent {
 readonly api=inject(OperationsApi);private readonly destroy=inject(DestroyRef);readonly rows=signal<AuditRecord[]>([]);readonly sources=signal<AuditPage['sources']>([]);readonly next=signal<string|null>(null);readonly selected=signal<AuditRecord|null>(null);readonly busy=signal(false);readonly error=signal('');readonly date=dateTime;readonly actionLabel=activityLabel;readonly sourceLabel=activitySource;readonly fields=activityFields;readonly actions=activityOptions();
 action='';actorId='';resourceId='';from='';to='';private filters:Record<string,string>={};
 constructor(){this.load();}
 load(more = false): void {
   if (this.busy()) return;
   if (!more) {
     try {
       const from = utcTime(this.from);
       const to = utcTime(this.to);
       if (from && to && from >= to) throw new Error();
       this.filters = {
         ...(this.action.trim() ? { action: this.action.trim() } : {}),
         ...(this.actorId.trim() ? { actorId: this.actorId.trim() } : {}),
         ...(this.resourceId.trim() ? { resourceId: this.resourceId.trim() } : {}),
         ...(from ? { from } : {}),
         ...(to ? { to } : {}),
       };
     } catch {
       this.error.set('Khoảng thời gian không hợp lệ.');
       return;
     }
     // A new query replaces the entire result set. Old rows must not be actionable while it loads.
     this.selected.set(null);
     this.rows.set([]);
     this.next.set(null);
   }

   this.busy.set(true);
   this.error.set('');
   const cursor = this.next();
   this.api.audit(cursor ? { ...this.filters, cursor } : this.filters).pipe(
     takeUntilDestroyed(this.destroy),
     finalize(() => this.busy.set(false)),
   ).subscribe({
     next: page => {
       this.rows.set(more ? [...this.rows(), ...page.data] : page.data);
       this.next.set(page.nextCursor);
       this.sources.set(page.sources);
     },
     error: e => this.error.set(operationError(e)),
   });
 }
 open(row:AuditRecord){this.selected.set(row);}
}
