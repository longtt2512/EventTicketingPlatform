import { TestBed } from '@angular/core/testing';
import { ActivatedRoute, provideRouter } from '@angular/router';
import { of, Subject } from 'rxjs';
import { SessionStore } from '@event-ticketing/session';
import { AdminPaymentsComponent } from './admin-payments.component';
import { BookingApi } from './booking-api';
import { PaymentCase } from './booking-models';

describe('Refund case selection', () => {
 it('ignores both delayed data and delayed failures after a newer case has a draft', async () => {
  const first = new Subject<PaymentCase>();
  const second = new Subject<PaymentCase>();
  const current = {id:'current', received_amount:100000, returned_amount:10000} as PaymentCase;
  const api = jasmine.createSpyObj<BookingApi>('BookingApi', ['case', 'cases']);
  api.cases.and.returnValue(of({data:[], nextCursor:null, hasMore:false}));
  api.case.and.returnValues(first, second, of(current));
  TestBed.configureTestingModule({providers:[
   provideRouter([]), {provide:BookingApi, useValue:api}, {provide:SessionStore, useValue:{user:()=>({id:'admin'})}},
   {provide:ActivatedRoute, useValue:{snapshot:{data:{exceptions:true}}}}
  ]});
  const editor = TestBed.createComponent(AdminPaymentsComponent).componentInstance;
  const older = editor.open('first');
  const failed = editor.open('second');
  await editor.open(current.id);
  editor.reference = 'MOCK-RETURN-TEST001';
  editor.amount = 65000;
  editor.evidence = 'Đã kiểm tra chứng từ';
  editor.returnedAt = '2026-12-20T09:55';
  editor.edited();
  first.next({...current, id:'first'});
  second.error(new Error('stale'));
  await Promise.all([older,failed]);
  expect(editor.selected()?.id).toBe(current.id);
  expect(editor.reference).toBe('MOCK-RETURN-TEST001');
  expect(editor.amount).toBe(65000);
  expect(editor.evidence).toBe('Đã kiểm tra chứng từ');
  expect(editor.returnedAt).toBe('2026-12-20T09:55');
  expect(editor.hasUnsavedChanges()).toBeTrue();
  expect(editor.error()).toBe('');
 });
});
