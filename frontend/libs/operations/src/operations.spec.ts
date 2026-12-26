import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting, HttpTestingController } from '@angular/common/http/testing';
import { ActivatedRoute,convertToParamMap,provideRouter } from '@angular/router';
import { AnalyticsComponent } from './analytics.component';
import { CommissionComponent } from './commission.component';
import { SettlementsComponent } from './settlements.component';
import { OperationsApi } from './operations-api';
import { amount,percentage } from './operation-models';
const config={version:2,current:{id:'config',mode:'PERCENTAGE',rateBps:500,fixedFeeVnd:null,effectiveAt:'2026-11-20T00:00:00Z',version:2,reason:'Initial'}};
function setup(component:unknown,params:Record<string,string>={}){TestBed.configureTestingModule({imports:[component as typeof AnalyticsComponent],providers:[provideHttpClient(),provideHttpClientTesting(),provideRouter([]),{provide:ActivatedRoute,useValue:{snapshot:{paramMap:convertToParamMap(params)}}}]});return TestBed.inject(HttpTestingController);}
describe('Operations money and report consistency',()=>{
 for (const loaded of [false, true]) {
  it('downloads the original CSV while a replacement report is ' + (loaded ? 'loaded' : 'pending'), () => {
   const http = setup(AnalyticsComponent);
   const fixture = TestBed.createComponent(AnalyticsComponent);
   const report = fixture.componentInstance;
   const downloaded: string[] = [];
   spyOn(HTMLAnchorElement.prototype, 'click').and.callFake(function(this: HTMLAnchorElement) {
    downloaded.push(this.download);
   });
   const summary = (id:string) => {
    http.expectOne(r => r.url.endsWith('/reports/summary')).flush({snapshotId:id, series:[], metrics:{}});
    http.expectOne(r => r.url.endsWith('/reports/sales')).flush({data:[], total:0, hasMore:false});
   };
   summary('original');
   report.export();
   const csv = http.expectOne(r => r.url.endsWith('/reports/sales.csv'));
   expect(csv.request.params.get('snapshotId')).toBe('original');
   report.eventId = 'other';
   report.load();
   if (loaded) summary('replacement');
   csv.flush(new Blob(['original']));
   expect(downloaded).toEqual(['doanh-thu-original.csv']);
   expect(report.exporting()).toBeFalse();
   if (!loaded) summary('replacement');
   http.verify();
   fixture.destroy();
  });
 }
 it('distinguishes missing money, real zero and unavailable rates',()=>{expect(amount(null)).toContain('Chưa đủ');expect(amount(0)).toContain('0');expect(amount(0)).not.toContain('Miễn phí');expect(percentage(null)).toBe('Chưa có dữ liệu');expect(percentage(0)).toBe('0%');});
 it('paginates the saved snapshot even when the form is edited',()=>{const http=setup(AnalyticsComponent),f=TestBed.createComponent(AnalyticsComponent),c=f.componentInstance;const request=http.expectOne(r=>r.url.endsWith('/reports/summary'));expect(request.request.params.get('timezone')).toBe('Asia/Ho_Chi_Minh');request.flush({snapshotId:'frozen',series:[],metrics:{},filters:{timezone:'Asia/Ho_Chi_Minh'}});const first=http.expectOne(r=>r.url.endsWith('/reports/sales'));expect(first.request.params.get('snapshotId')).toBe('frozen');const original=first.request.params.get('from');first.flush({data:[{orderId:'first'}],total:22,hasMore:true});c.from='2000-01-01T00:00';c.page();const next=http.expectOne(r=>r.url.endsWith('/reports/sales'));expect(next.request.params.get('from')).toBe(original);expect(next.request.params.get('offset')).toBe('1');next.flush({data:[],total:22,hasMore:false});expect(c.total()).toBe(22);http.verify();f.destroy();});
 it('rejects inverted dates without requesting a replacement report',()=>{const http=setup(AnalyticsComponent),f=TestBed.createComponent(AnalyticsComponent);http.expectOne(r=>r.url.endsWith('/reports/summary')).flush({detail:'Unavailable'},{status:503,statusText:'Unavailable'});f.componentInstance.from='2026-11-22T00:00';f.componentInstance.to='2026-11-20T00:00';f.componentInstance.load();expect(f.componentInstance.error()).toContain('trước');http.expectNone(r=>r.url.endsWith('/reports/summary'));http.verify();f.destroy();});
 it('sends optimistic version and preserves a zero transfer decision',()=>{TestBed.configureTestingModule({providers:[provideHttpClient(),provideHttpClientTesting()]});const api=TestBed.inject(OperationsApi),http=TestBed.inject(HttpTestingController);api.command('batch',7,'settle',{kind:'NO_TRANSFER',amountVnd:0,reference:null,occurredAt:'2026-11-20T00:00:00Z',evidence:'No transfer needed'}).subscribe();const r=http.expectOne('/api/v1/admin/settlements/batch/settle');expect(r.request.headers.get('If-Match')).toBe('7');expect(r.request.body.amountVnd).toBe(0);expect(r.request.body.reference).toBeNull();r.flush({});http.verify();});
});
describe('Commission confirmation and recovery',()=>{
 it('sends no change before confirmation and retains form on stale version',()=>{const http=setup(CommissionComponent),f=TestBed.createComponent(CommissionComponent),c=f.componentInstance;http.expectOne('/api/v1/admin/commission-config').flush(config);http.expectOne('/api/v1/admin/commission-config/history').flush({data:[],hasMore:false,nextCursor:null});c.value=7.25;c.reason='Future fee policy';c.dirty=true;c.save();http.expectNone(r=>r.method==='POST');c.confirmation.resolve(false);http.expectNone(r=>r.method==='POST');c.save();c.confirmation.resolve(true);const r=http.expectOne(r=>r.method==='POST');expect(r.request.body.rateBps).toBe(725);expect(r.request.body.fixedFeeVnd).toBeNull();expect(r.request.headers.get('If-Match')).toBe('2');r.flush({detail:'Cấu hình đã đổi'},{status:409,statusText:'Conflict'});expect(c.value).toBe(7.25);expect(c.reason).toBe('Future fee policy');expect(c.hasUnsavedChanges()).toBeTrue();http.verify();f.destroy();});
 it('rejects fractional VND and rates beyond precision before confirmation',()=>{const http=setup(CommissionComponent),f=TestBed.createComponent(CommissionComponent),c=f.componentInstance;http.expectOne('/api/v1/admin/commission-config').flush(config);http.expectOne('/api/v1/admin/commission-config/history').flush({data:[],hasMore:false,nextCursor:null});c.mode='FIXED_AMOUNT';c.value=1.5;c.reason='Invalid fee';c.save();expect(c.confirmation.current()).toBeNull();c.mode='PERCENTAGE';c.value=5.001;c.save();expect(c.confirmation.current()).toBeNull();http.verify();f.destroy();});
});
describe('Settlement request identity',()=>{
 it('retries the failed event selector independently and opens the existing settlement', () => {
  const http = setup(SettlementsComponent, {org:'org'});
  const page = TestBed.createComponent(SettlementsComponent).componentInstance;
  const base = '/api/v1/organizations/org/settlements';
  http.expectOne(base).flush({data:[], hasMore:false, nextCursor:null});
  http.expectOne(base + '/events').flush({}, {status:503, statusText:'Unavailable'});
  expect(page.eventsError()).toBeTruthy();
  page.retry();
  http.expectOne(base + '/events').flush([{id:'event', name:'Workshop', status:'COMPLETED'}]);
  expect(page.eventsError()).toBe('');
  expect(page.events()[0].id).toBe('event');
  page.eventId = 'event';
  page.check();
  http.expectOne(base + '/eligibility/event').flush({eventId:'event', eligible:false, existingSettlementId:'batch'});
  page.request();
  expect(page.confirmation.current()).toBeNull();
  page.open(page.preview()!.existingSettlementId!);
  http.expectOne(base + '/batch').flush({id:'batch', status:'SETTLED'});
  expect(page.selected()?.status).toBe('SETTLED');
  http.verify();
 });
 it('replays saved evidence exactly instead of replacing it with edited fields',()=>{const http=setup(SettlementsComponent),f=TestBed.createComponent(SettlementsComponent),c=f.componentInstance;http.expectOne('/api/v1/admin/settlements').flush({data:[],hasMore:false,nextCursor:null});const decision={kind:'PAID' as const,amountVnd:95000,reference:'MOCK-SETTLEMENT-ORIGINAL',occurredAt:'2026-11-20T00:00:00Z',evidence:'Existing verified evidence'};c.selected.set({id:'batch',organizationId:'org',eventId:'event',status:'PROCESSING',transferStatus:'UNKNOWN',transferReference:decision.reference,snapshot:{eventName:'Event',netVnd:95000} as never,decision,version:3,requestedAt:'2026-11-19T00:00:00Z',completedAt:null});c.reference='MOCK-SETTLEMENT-CHANGED';c.evidence='New unrelated evidence';c.settle();c.confirmation.resolve(true);const r=http.expectOne('/api/v1/admin/settlements/batch/settle');expect(r.request.body).toEqual(decision);r.flush({...c.selected(),pendingReason:'Still pending'});http.expectOne('/api/v1/admin/settlements').flush({data:[],hasMore:false,nextCursor:null});expect(c.notice()).toBe('Still pending');http.verify();f.destroy();});
});
import { SettingsComponent } from './settings.component';
import { CategoriesComponent } from './categories.component';
import { AuditComponent } from './audit.component';
import { AdminOrdersComponent } from './admin-orders.component';
describe('Admin operational state',()=>{
 it('keeps detail when appending audit rows but clears stale results as soon as filters change', () => {
   const http = setup(AuditComponent);
   const fixture = TestBed.createComponent(AuditComponent);
   const component = fixture.componentInstance;
   const row = {
     id: 'previous', source: 'finance', action: 'SETTING_CHANGED', details: {},
     actor_id: null, resource_id: null, occurred_at: '2026-11-20T00:00:00Z',
   };
   const path = '/api/v1/admin/audit-logs';
   http.expectOne(path).flush({ data: [row], sources: [], nextCursor: 'cursor' });
   component.open(row);
   component.load(true);
   http.expectOne(r => r.url === path && r.params.get('cursor') === 'cursor')
     .flush({ data: [], sources: [], nextCursor: 'more' });
   expect(component.selected()).toEqual(row);

   component.action = 'MEMBER_ADDED';
   component.load();
   fixture.detectChanges();
   expect(component.selected()).toBeNull();
   expect(component.next()).toBeNull();
   expect(fixture.nativeElement.querySelector('tbody button')).toBeNull();
   expect(fixture.nativeElement.textContent).not.toContain('Không có bản ghi phù hợp');
   const next = http.expectOne(r => r.url === path && r.params.get('action') === 'MEMBER_ADDED');
   expect(next.request.params.has('cursor')).toBeFalse();
   next.flush({ data: [{ ...row, action: 'MEMBER_ADDED', id: 'new' }], sources: [], nextCursor: null });
   fixture.detectChanges();
   fixture.nativeElement.querySelector('tbody button').click();
   expect(component.selected()?.id).toBe('new');
   http.verify();
   fixture.destroy();
 });
 it('preserves unsaved values on refresh and keeps a failed setting change recoverable',()=>{const http=setup(SettingsComponent),f=TestBed.createComponent(SettingsComponent),c=f.componentInstance;const settings={settings:[{key:'reminderLeadHours',value:24,version:0,editable:true},{key:'supportEmail',value:'',version:0,editable:true}],fixedPolicies:{reservationMinutes:10,checkinBeforeHours:2,timezone:'Asia/Ho_Chi_Minh'}};http.expectOne('/api/v1/admin/settings').flush(settings);c.values['reminderLeadHours']=48;c.reasons['reminderLeadHours']='Change reminder window';c.dirty=true;c.load();http.expectOne('/api/v1/admin/settings').flush(settings);expect(c.values['reminderLeadHours']).toBe(48);c.save(c.settings()!.settings[0]);http.expectNone(r=>r.method==='PATCH');c.confirmation.resolve(true);const r=http.expectOne('/api/v1/admin/settings/reminderLeadHours');expect(r.request.headers.get('If-Match')).toBe('0');r.flush({detail:'Stale setting'},{status:409,statusText:'Conflict'});expect(c.hasUnsavedChanges()).toBeTrue();expect(c.values['reminderLeadHours']).toBe(48);c.save(c.settings()!.settings[0]);c.confirmation.resolve(true);http.expectOne('/api/v1/admin/settings/reminderLeadHours').flush({...settings,settings:[{...settings.settings[0],value:48,version:1},settings.settings[1]]});expect(c.hasUnsavedChanges()).toBeFalse();http.verify();f.destroy();});
 it('deactivates a category only after reason and confirmation while preserving rows',()=>{const http=setup(CategoriesComponent),f=TestBed.createComponent(CategoriesComponent),c=f.componentInstance;const row={id:'category',name:'Workshop',active:true,version:2};http.expectOne('/api/v1/admin/categories').flush({data:[row],nextCursor:'next',hasMore:true});c.toggle(row);http.expectNone(r=>r.method==='PATCH');c.confirmation.resolve(false);c.toggle(row);c.reason='No longer open for selection';c.confirmation.resolve(false);http.expectNone(r=>r.method==='PATCH');c.toggle(row);c.reason='No longer open for selection';c.confirmation.resolve(true);const r=http.expectOne('/api/v1/admin/categories/category');expect(r.request.body.active).toBeFalse();expect(r.request.headers.get('If-Match')).toBe('2');r.flush({...row,active:false,version:3});expect(c.rows()[0].name).toBe('Workshop');expect(c.rows()[0].active).toBeFalse();expect(c.reason).toBe('');http.verify();f.destroy();});
 it('keeps a new category name after failure and allows retry',()=>{const http=setup(CategoriesComponent),f=TestBed.createComponent(CategoriesComponent),c=f.componentInstance;http.expectOne('/api/v1/admin/categories').flush({data:[],hasMore:false,nextCursor:null});c.name='New category';c.create();http.expectOne(r=>r.method==='POST').flush({detail:'Duplicate category'},{status:409,statusText:'Conflict'});expect(c.name).toBe('New category');c.name='New unique category';c.create();http.expectOne(r=>r.method==='POST').flush({id:'new'});http.expectOne('/api/v1/admin/categories').flush({data:[],hasMore:false,nextCursor:null});expect(c.hasUnsavedChanges()).toBeFalse();http.verify();f.destroy();});
 it('audit page uses applied filters after an edit and detail is read-only',()=>{const http=setup(AuditComponent),f=TestBed.createComponent(AuditComponent),c=f.componentInstance;http.expectOne('/api/v1/admin/audit-logs').flush({data:[],sources:[],nextCursor:null});c.action='SETTING_CHANGED';c.load();const first=http.expectOne(r=>r.url.endsWith('/audit-logs'));expect(first.request.params.get('action')).toBe('SETTING_CHANGED');const row={source:'finance',id:'record',actor_id:null,resource_id:'batch',action:'SETTING_CHANGED',occurred_at:'2026-11-20T00:00:00Z',details:{}};first.flush({data:[row],sources:[],nextCursor:'cursor'});c.action='OTHER';c.load(true);const next=http.expectOne(r=>r.url.endsWith('/audit-logs'));expect(next.request.params.get('action')).toBe('SETTING_CHANGED');expect(next.request.params.get('cursor')).toBe('cursor');next.flush({data:[],sources:[],nextCursor:null});c.open(row);expect(c.selected()?.id).toBe('record');http.expectNone(r=>r.method!=='GET');http.verify();f.destroy();});
 it('order pagination does not mix a newly edited status with applied results',()=>{const http=setup(AdminOrdersComponent),f=TestBed.createComponent(AdminOrdersComponent),c=f.componentInstance;http.expectOne('/api/v1/admin/orders').flush({data:[],nextCursor:'cursor',hasMore:true});c.status='CONFIRMED';c.load(true);const next=http.expectOne(r=>r.url.endsWith('/admin/orders'));expect(next.request.params.has('status')).toBeFalse();next.flush({data:[],nextCursor:null,hasMore:false});c.load();const filtered=http.expectOne(r=>r.url.endsWith('/admin/orders'));expect(filtered.request.params.get('status')).toBe('CONFIRMED');filtered.flush({data:[],nextCursor:null,hasMore:false});http.verify();f.destroy();});
});

describe('Settlement context protection',()=>{
 it('keeps unsaved evidence until switching batch is explicitly confirmed',()=>{const http=setup(SettlementsComponent),f=TestBed.createComponent(SettlementsComponent),c=f.componentInstance;http.expectOne('/api/v1/admin/settlements').flush({data:[],hasMore:false,nextCursor:null});c.selected.set({id:'old',snapshot:{eventName:'Original event'}} as never);c.reason='Existing verification';c.reference='MOCK-SETTLEMENT-ORIGINAL';c.open('new');http.expectNone('/api/v1/admin/settlements/new');c.confirmation.resolve(false);expect(c.reason).toBe('Existing verification');expect(c.selected()?.id).toBe('old');c.open('new');c.confirmation.resolve(true);http.expectOne('/api/v1/admin/settlements/new').flush({id:'new',snapshot:{eventName:'New event'}});expect(c.reason).toBe('');expect(c.reference).toBe('');expect(c.selected()?.id).toBe('new');http.verify();f.destroy();});
});
