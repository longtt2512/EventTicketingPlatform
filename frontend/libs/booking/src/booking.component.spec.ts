import { TestBed } from '@angular/core/testing';
import { HttpErrorResponse, provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { ActivatedRoute, Router, convertToParamMap, provideRouter } from '@angular/router';
import { of, throwError } from 'rxjs';
import { SessionStore } from '@event-ticketing/session';
import { BookingApi } from './booking-api';
import { BookingQuote, Order } from './booking-models';
import { BookingComponent } from './booking.component';

describe('Booking after the last ticket is held by another buyer', () => {
 it('replays the original hold after a lost response, even when the last seat is gone', async () => {
  const id = '12345678-1234-1234-1234-123456789012';
  const ticket = {id, name:'Standard', price:1000, available:1, maxPerOrder:2, saleState:'ON_SALE'};
  const original = {selectionVersion:'original', event:{id:'event', ticketTypes:[ticket]}} as unknown as BookingQuote;
  const refreshed = {selectionVersion:'updated', event:{id:'event', ticketTypes:[
   {...ticket, available:0, saleState:'SOLD_OUT'}
  ]}} as unknown as BookingQuote;
  const api = jasmine.createSpyObj<BookingApi>('BookingApi',['quote','reserve']);
  api.quote.and.returnValues(of(original), of(refreshed));
  api.reserve.and.returnValues(throwError(() => new HttpErrorResponse({status:0})), of({id:'held'} as Order));
  TestBed.configureTestingModule({providers:[provideHttpClient(),provideHttpClientTesting(),provideRouter([]),
   {provide:BookingApi,useValue:api},{provide:SessionStore,useValue:{isAuthenticated:()=>true,user:()=>({id:'buyer'})}},
   {provide:ActivatedRoute,useValue:{snapshot:{paramMap:convertToParamMap({eventId:'event'}),queryParamMap:convertToParamMap({selection:id+':1'})}}}
  ]});
  const navigate = spyOn(TestBed.inject(Router), 'navigate').and.resolveTo(true);
  const fixture = TestBed.createComponent(BookingComponent);
  await fixture.whenStable();
  const booking = fixture.componentInstance;
  booking.terms = true;
  await booking.reserve();
  expect(booking.needsReview()).toBeTrue();
  await booking.load();
  booking.quantities.set({[id]:2});
  await booking.reserve();
  expect(api.reserve).toHaveBeenCalledTimes(1);
  booking.quantities.set({[id]:1});
  await booking.reserve();
  expect(api.reserve).toHaveBeenCalledTimes(2);
  expect(api.reserve.calls.mostRecent().args).toEqual(api.reserve.calls.first().args);
  expect(navigate).toHaveBeenCalledWith(['/checkout','held']);
  await booking.reserve();
  expect(api.reserve).toHaveBeenCalledTimes(2);
 });
 it('allows removing an unavailable selected line while preventing an increase', async () => {
  const ticket='12345678-1234-1234-1234-123456789012';
  const quote={selectionVersion:'current',serverTime:'2030-01-01T00:00:00Z',event:{id:'event',name:'Local event',category:'Workshop',venueName:'Local venue',startAt:'2030-02-01T00:00:00Z',timezone:'Asia/Ho_Chi_Minh',terms:'Terms',bannerMediaId:null,ticketTypes:[{id:ticket,name:'Standard',description:'',price:1000,available:0,maxPerOrder:2,saleState:'SOLD_OUT'}]}} as unknown as BookingQuote;
  const api=jasmine.createSpyObj<BookingApi>('BookingApi',['quote','reserve']);api.quote.and.returnValue(of(quote));
  TestBed.configureTestingModule({providers:[provideHttpClient(),provideHttpClientTesting(),provideRouter([]),
   {provide:BookingApi,useValue:api},{provide:SessionStore,useValue:{isAuthenticated:()=>true,user:()=>({id:'buyer',emailVerified:true})}},
   {provide:ActivatedRoute,useValue:{snapshot:{paramMap:convertToParamMap({eventId:'event'}),queryParamMap:convertToParamMap({selection:ticket+':1'})}}}
  ]});
  const fixture=TestBed.createComponent(BookingComponent);await fixture.whenStable();fixture.detectChanges();await fixture.whenStable();fixture.detectChanges();
  const minus=fixture.nativeElement.querySelector('[aria-label="Giảm số lượng Standard"]') as HTMLButtonElement;
  const plus=fixture.nativeElement.querySelector('[aria-label="Tăng số lượng Standard"]') as HTMLButtonElement;
  expect(plus.disabled).toBeTrue();expect(minus.disabled).toBeFalse();
  minus.click();fixture.detectChanges();await fixture.whenStable();fixture.detectChanges();
  expect(fixture.componentInstance.count()).toBe(0);expect(fixture.componentInstance.total()).toBe(0);
  expect(fixture.componentInstance.terms).toBeFalse();expect(api.reserve).not.toHaveBeenCalled();expect(minus.disabled).toBeTrue();
 });
});
