import { ChangeDetectionStrategy, Component, DestroyRef, inject, signal } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { firstValueFrom } from 'rxjs';
import { IconComponent, refreshOnReturn } from '@event-ticketing/ui';
import { BookingApi, bookingError } from './booking-api';
import { CheckoutSession, Order, countdown, remainingSeconds } from './booking-models';
import { money } from '../../events/src/event-models';

@Component({
    selector: 'etp-payment-checkout',
    imports: [FormsModule, RouterLink, IconComponent],
    changeDetection: ChangeDetectionStrategy.OnPush,
    templateUrl: './payment-checkout.component.html', styleUrl: './payment-checkout.component.scss'
})
export class PaymentCheckoutComponent {
 private readonly api=inject(BookingApi);
 private readonly router=inject(Router);
 private readonly id=inject(ActivatedRoute).snapshot.paramMap.get('attemptId')!;
 readonly session=signal<CheckoutSession|null>(null);
 readonly order=signal<Order|null>(null);
 readonly busy=signal(false);
 readonly loading=signal(false);
 readonly error=signal('');
 readonly remaining=signal(0);
 readonly money=money;
 readonly countdown=countdown;
 method: 'QR'|'CARD'='QR';
 cardNumber='';
 submitted=false;
 private loadedAt=0;
 private destroyed=false;
 private poll?:ReturnType<typeof setTimeout>;

 constructor() {
  refreshOnReturn(() => void this.load(), () => this.loading() || this.busy());
  const timer=setInterval(()=>this.tick(),250);
  inject(DestroyRef).onDestroy(()=>{this.destroyed=true;this.cardNumber='';clearInterval(timer);clearTimeout(this.poll);});
  void this.load();
 }
 get validCard():boolean {return /^[0-9]{16}$/.test(this.cardNumber.replace(/ /g,''));}
 get canSelect(): boolean {
  const order = this.order();
  const attempt = this.session()?.attempt;
  return !!order?.paymentDeadline && order.status === 'PENDING_PAYMENT' && order.eventStatus === 'PUBLISHED'
   && order.paymentStatus === 'PENDING' && order.activeAttemptId === attempt?.id
   && attempt?.status === 'PENDING' && !attempt.paymentMethod && !attempt.scenario;
 }

 get methodWarning(): string {
  const minimum = this.session()?.minimumSecondsByMethod[this.method];
  if (minimum === undefined) return 'Phương thức này đang tạm thời gián đoạn. Vui lòng chọn phương thức khác.';
  if (this.remaining() <= minimum) return 'Không còn đủ thời gian để hoàn tất phương thức này trước khi hết hạn giữ vé hoặc sự kiện bắt đầu.';
  return '';
 }

 private tick(): void {
  const session = this.session();
  if (!session) return;
  const attempt = session.attempt;
  const elapsed = performance.now() - this.loadedAt;
  const expiry = attempt.methodExpiresAt ?? attempt.expiresAt;
  const deadline = this.order()?.paymentDeadline;
  let remaining = remainingSeconds(expiry, session.serverTime, elapsed);
  if (deadline) remaining = Math.min(remaining, remainingSeconds(deadline, session.serverTime, elapsed));
  this.remaining.set(remaining);
 }
 private async accept(s:CheckoutSession):Promise<void> {
  if(this.destroyed)return;
  this.session.set(s);this.loadedAt=performance.now();this.tick();
  if(s.attempt.status!=='PENDING')await this.router.navigate(['/payment/result',s.attempt.orderId],{replaceUrl:true});
 }
 private schedule():void {
  clearTimeout(this.poll);
  const a=this.session()?.attempt;
  if(!this.destroyed&&a?.status==='PENDING'&&(a.paymentMethod||a.scenario))
   this.poll=setTimeout(()=>void this.load(),1000);
 }
 async load():Promise<void> {
  if(this.loading()||this.busy()||this.destroyed)return;
  this.loading.set(true);this.error.set('');
  try {
   const s=await firstValueFrom(this.api.paymentSession(this.id));
   await this.accept(s);
   if (!this.destroyed && s.attempt.status === 'PENDING' && (!this.order() || !s.attempt.paymentMethod)) {
    this.order.set(await firstValueFrom(this.api.order(s.attempt.orderId)));
    this.tick();
   }
  } catch(e) {if(!this.destroyed)this.error.set(bookingError(e));}
  finally {this.loading.set(false);this.schedule();}
 }
 async submit():Promise<void> {
  this.submitted=true;
  this.tick();
  if (this.busy() || this.loading() || !this.canSelect || this.methodWarning ||
      this.remaining() <= 0 || (this.method === 'CARD' && !this.validCard)) return;
  this.busy.set(true);
  this.error.set('');
  clearTimeout(this.poll);
  let conflict: string | undefined;
  try {
   const card = this.method === 'CARD' ? this.cardNumber.replace(/ /g, '') : undefined;
   const session = await firstValueFrom(this.api.selectPaymentMethod(this.id, this.method, card));
   this.cardNumber = '';
   await this.accept(session);
  } catch (error) {
   if (error instanceof HttpErrorResponse && error.status === 409) {
    // The order, selected method or deadline may have changed in another tab.
    conflict = bookingError(error);
    this.order.set(null);
   } else {
    this.error.set(bookingError(error));
   }
  } finally {
   this.busy.set(false);
   this.schedule();
  }
  if (conflict && !this.destroyed) {
   await this.load();
   if (!this.canSelect) this.cardNumber = '';
   if (!this.error() && this.canSelect) this.error.set(conflict);
  }
 }
}
