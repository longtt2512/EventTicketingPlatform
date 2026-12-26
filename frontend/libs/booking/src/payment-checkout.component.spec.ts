import { TestBed, fakeAsync, flushMicrotasks, tick } from '@angular/core/testing';
import { ActivatedRoute, Router, convertToParamMap, provideRouter } from '@angular/router';
import { HttpErrorResponse } from '@angular/common/http';
import { of, Subject, throwError } from 'rxjs';
import { PaymentCheckoutComponent } from './payment-checkout.component';
import { BookingApi } from './booking-api';
import { Attempt, CheckoutSession, Order } from './booking-models';

const attempt:Attempt={id:'attempt',orderId:'order',eventId:'event',expectedAmount:100000,currency:'VND',status:'PENDING',result:'PENDING',expiresAt:'2030-01-01T10:10:00Z',createdAt:'2030-01-01T10:00:00Z',updatedAt:'2030-01-01T10:00:00Z',providerCode:'local-mock',redirectUrl:'/payment/checkout/attempt',scenario:null,availableAt:null,paymentMethod:null,methodExpiresAt:null,cardLastFour:null,failureCode:null,failureMessage:null};
const session:CheckoutSession={attempt,serverTime:'2030-01-01T10:00:00Z',qrDataUri:null,minimumSecondsByMethod:{QR:4,CARD:6}};
const order:Order={id:'order',customerId:'customer',eventId:'event',organizationId:'org',eventName:'Đêm nhạc',terms:'Điều khoản',status:'PENDING_PAYMENT',eventStatus:'PUBLISHED',totalVnd:100000,currency:'VND',expiresAt:attempt.expiresAt,createdAt:attempt.createdAt,updatedAt:attempt.updatedAt,confirmedAt:null,paymentStatus:'PENDING',activeAttemptId:'attempt',items:[],serverTime:session.serverTime,paymentDeadline:attempt.expiresAt,canRebook:false,canPay:false,canCancel:false,canConfirmFree:false,version:1};
const qr:CheckoutSession={...session,attempt:{...attempt,paymentMethod:'QR',methodExpiresAt:attempt.expiresAt,availableAt:'2030-01-01T10:00:04Z'},qrDataUri:'data:image/png;base64,cXI='};

describe('Database-controlled checkout',()=>{
 let api:jasmine.SpyObj<BookingApi>;let navigate:jasmine.Spy;
 beforeEach(()=>{
  api=jasmine.createSpyObj<BookingApi>('BookingApi',['paymentSession','selectPaymentMethod','order']);
  api.paymentSession.and.returnValue(of(session));api.order.and.returnValue(of(order));api.selectPaymentMethod.and.returnValue(of(qr));
  TestBed.configureTestingModule({imports:[PaymentCheckoutComponent],providers:[provideRouter([]),{provide:BookingApi,useValue:api},{provide:ActivatedRoute,useValue:{snapshot:{paramMap:convertToParamMap({attemptId:'attempt'})}}}]});
  navigate=spyOn(TestBed.inject(Router),'navigate').and.resolveTo(true);
 });
 it('blocks both methods for a cancelled order even before the attempt closes',fakeAsync(() => {
  api.order.and.returnValue(of({...order, status:'CANCELLED', eventStatus:'CANCELLED', paymentDeadline:null}));
  const f = TestBed.createComponent(PaymentCheckoutComponent);
  flushMicrotasks();
  f.detectChanges();
  expect(f.nativeElement.querySelector('form')).toBeNull();
  void f.componentInstance.submit();
  expect(api.selectPaymentMethod).not.toHaveBeenCalled();
  f.destroy();
 }));
 it('retires a stale form after a cancellation conflicts with method selection', fakeAsync(() => {
  api.order.and.returnValues(of(order), of({...order, status:'CANCELLED', eventStatus:'CANCELLED', paymentDeadline:null}));
  api.selectPaymentMethod.and.returnValue(throwError(() => new HttpErrorResponse({
   status:409, error:{code:'PAYMENT_VALIDATION', detail:'Đơn hàng không còn nhận thanh toán.'}
  })));
  const f = TestBed.createComponent(PaymentCheckoutComponent);
  flushMicrotasks();
  f.componentInstance.method = 'CARD';
  f.componentInstance.cardNumber = '4242424242424242';
  void f.componentInstance.submit();
  flushMicrotasks();
  f.detectChanges();
  expect(f.nativeElement.querySelector('form')).toBeNull();
  expect(f.nativeElement.textContent).toContain('Xem trạng thái đơn');
  expect(f.componentInstance.cardNumber).toBe('');
  void f.componentInstance.submit();
  expect(api.selectPaymentMethod).toHaveBeenCalledTimes(1);
  f.destroy();
 }));
 it('warns before confirming a method that cannot finish before event start',fakeAsync(() => {
  api.order.and.returnValue(of({...order, paymentDeadline:'2030-01-01T10:00:05Z'}));
  const f = TestBed.createComponent(PaymentCheckoutComponent);
  flushMicrotasks();
  expect(f.componentInstance.methodWarning).toBe('');
  f.componentInstance.method = 'CARD';
  f.componentInstance.cardNumber = '4242424242424242';
  f.detectChanges();
  expect(f.nativeElement.textContent).toContain('Không còn đủ thời gian');
  expect(f.nativeElement.querySelector('[type=submit]').disabled).toBeTrue();
  void f.componentInstance.submit();
  expect(api.selectPaymentMethod).not.toHaveBeenCalled();
  f.destroy();
 }));
 it('shows two methods and never presents outcome choices',fakeAsync(()=>{const f=TestBed.createComponent(PaymentCheckoutComponent);flushMicrotasks();f.detectChanges();expect(f.nativeElement.querySelectorAll('input[type=radio]').length).toBe(2);expect(f.nativeElement.textContent).not.toContain('mô phỏng');expect(api.selectPaymentMethod).not.toHaveBeenCalled();expect(f.componentInstance.remaining()).toBeGreaterThan(590);f.destroy();}));
 it('selects QR once while the request is in flight',fakeAsync(()=>{const response=new Subject<CheckoutSession>();api.selectPaymentMethod.and.returnValue(response);const f=TestBed.createComponent(PaymentCheckoutComponent);flushMicrotasks();void f.componentInstance.submit();void f.componentInstance.submit();expect(api.selectPaymentMethod).toHaveBeenCalledOnceWith('attempt','QR',undefined);response.next(qr);response.complete();flushMicrotasks();f.detectChanges();expect(f.nativeElement.querySelector('img').getAttribute('src')).toBe(qr.qrDataUri);expect(navigate).not.toHaveBeenCalled();f.destroy();}));
 it('resumes the original QR without submitting a new method',fakeAsync(()=>{api.paymentSession.and.returnValue(of(qr));const f=TestBed.createComponent(PaymentCheckoutComponent);flushMicrotasks();tick(1000);flushMicrotasks();expect(api.paymentSession.calls.count()).toBe(2);expect(api.selectPaymentMethod).not.toHaveBeenCalled();expect(f.componentInstance.session()?.qrDataUri).toBe(qr.qrDataUri);f.destroy();tick(2000);expect(api.paymentSession.calls.count()).toBe(2);}));
 it('shows card validation and does not submit incomplete input',fakeAsync(()=>{const f=TestBed.createComponent(PaymentCheckoutComponent);flushMicrotasks();f.componentInstance.method='CARD';f.componentInstance.cardNumber='123';void f.componentInstance.submit();f.detectChanges();expect(api.selectPaymentMethod).not.toHaveBeenCalled();expect(f.nativeElement.querySelector('#card-error').textContent).toContain('16');f.destroy();}));
 it('sends normalized card input and clears it after acceptance',fakeAsync(()=>{api.selectPaymentMethod.and.returnValue(of({...session,attempt:{...attempt,paymentMethod:'CARD',cardLastFour:'4242',methodExpiresAt:attempt.expiresAt}}));const f=TestBed.createComponent(PaymentCheckoutComponent);flushMicrotasks();f.componentInstance.method='CARD';f.componentInstance.cardNumber='4242 4242 4242 4242';void f.componentInstance.submit();flushMicrotasks();expect(api.selectPaymentMethod).toHaveBeenCalledOnceWith('attempt','CARD','4242424242424242');expect(f.componentInstance.cardNumber).toBe('');f.detectChanges();expect(f.nativeElement.textContent).toContain('4242');expect(f.nativeElement.querySelector('input')).toBeNull();f.destroy();}));
 it('redirects only when backend returns a terminal outcome',fakeAsync(()=>{api.paymentSession.and.returnValues(of(qr),of({...qr,attempt:{...qr.attempt,status:'SUCCESS'}}));const f=TestBed.createComponent(PaymentCheckoutComponent);flushMicrotasks();expect(navigate).not.toHaveBeenCalled();tick(1000);flushMicrotasks();expect(navigate).toHaveBeenCalledOnceWith(['/payment/result','order'],{replaceUrl:true});f.destroy();}));
 it('routes backend failure to order recovery',fakeAsync(()=>{api.paymentSession.and.returnValue(of({...qr,attempt:{...qr.attempt,status:'FAILED',failureMessage:'Ngân hàng bận'}}));const f=TestBed.createComponent(PaymentCheckoutComponent);flushMicrotasks();expect(navigate).toHaveBeenCalledWith(['/payment/result','order'],{replaceUrl:true});f.destroy();}));
 it('countdown expiry cannot manufacture success or send a new payment',fakeAsync(()=>{api.paymentSession.and.returnValue(of({...session,serverTime:attempt.expiresAt}));const f=TestBed.createComponent(PaymentCheckoutComponent);flushMicrotasks();void f.componentInstance.submit();f.detectChanges();expect(f.nativeElement.textContent).toContain('Đã hết thời gian');expect(api.selectPaymentMethod).not.toHaveBeenCalled();expect(navigate).not.toHaveBeenCalled();f.destroy();}));
 it('initial read failure exposes retry without a payment mutation',fakeAsync(()=>{api.paymentSession.and.returnValue(throwError(()=>new Error('offline')));const f=TestBed.createComponent(PaymentCheckoutComponent);flushMicrotasks();f.detectChanges();expect(f.nativeElement.querySelector('[role=alert]')).toBeTruthy();expect(api.selectPaymentMethod).not.toHaveBeenCalled();api.paymentSession.and.returnValue(of(session));void f.componentInstance.load();flushMicrotasks();expect(f.componentInstance.session()).toEqual(session);f.destroy();}));
 it('ambiguous submission retains input for retry and never confirms locally',fakeAsync(()=>{api.selectPaymentMethod.and.returnValue(throwError(()=>new HttpErrorResponse({status:0})));const f=TestBed.createComponent(PaymentCheckoutComponent);flushMicrotasks();f.componentInstance.method='CARD';f.componentInstance.cardNumber='4242424242424242';void f.componentInstance.submit();flushMicrotasks();expect(f.componentInstance.error()).toBeTruthy();expect(f.componentInstance.busy()).toBeFalse();expect(f.componentInstance.cardNumber).toBe('4242424242424242');expect(navigate).not.toHaveBeenCalled();f.destroy();expect(f.componentInstance.cardNumber).toBe('');}));
 it('polling network failure keeps the session and can recover',fakeAsync(()=>{api.paymentSession.and.returnValues(of(qr),throwError(()=>new Error('offline')),of({...qr,attempt:{...qr.attempt,status:'SUCCESS'}}));const f=TestBed.createComponent(PaymentCheckoutComponent);flushMicrotasks();tick(1000);flushMicrotasks();expect(f.componentInstance.session()?.attempt.status).toBe('PENDING');expect(f.componentInstance.error()).toBeTruthy();tick(1000);flushMicrotasks();expect(navigate).toHaveBeenCalled();f.destroy();}));
});
