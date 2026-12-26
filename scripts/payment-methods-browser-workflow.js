async page => {
 const f=__FIXTURE__,base='http://localhost:14200',checks=[],errors=[],serverErrors=[];
 let token;page.setDefaultTimeout(15000);page.on('pageerror',e=>errors.push(e.message));
 page.on('response',r=>{if(r.status()>=500)serverErrors.push({url:r.url(),status:r.status()});});
 const check=(ok,name)=>{if(!ok)throw new Error(name);checks.push(name);};
 const api=async(path,data)=>{const r=await page.request.fetch(new URL(base).origin+'/api/v1'+path,{method:data?'POST':'GET',data,headers:{Authorization:'Bearer '+token,'Idempotency-Key':crypto.randomUUID()}});if(!r.ok())throw new Error(path+': '+r.status());return r.json();};
 const waitOrder=async(id,predicate)=>{for(let n=0;n<80;n++){const o=await api('/orders/'+id);if(predicate(o))return o;await new Promise(r=>setTimeout(r,250));}throw new Error('Order did not settle');};
 const create=async({expectDisabled=false}={})=>{const q=await api('/events/'+f.phase3Event+'/booking');const o=await api('/orders/reservations',{eventId:f.phase3Event,selectionVersion:q.selectionVersion,termsAccepted:true,lines:[{ticketTypeId:f.paidTicket,quantity:1}]});const a=await api('/orders/'+o.id+'/payment-attempts',{});await page.goto(base+a.redirectUrl);await page.getByRole('heading',{name:'Bạn muốn thanh toán bằng cách nào?',exact:true}).waitFor();await page.locator(expectDisabled ? '.payment-submit:disabled' : '.payment-submit:enabled').waitFor();return {o,a};};
 const capture=async(name,widths=[1440,390,320])=>{for(const width of widths){await page.setViewportSize({width,height:1000});await page.evaluate(()=>document.fonts.ready);check(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),name+' fits '+width);await page.screenshot({path:`output/playwright/payment-methods-${name}-${width}.png`,fullPage:true,animations:'disabled'});}await page.setViewportSize({width:1440,height:1000});};
 const startQr=async()=>{await page.getByRole('button',{name:'Hiển thị mã QR',exact:true}).click();await page.getByRole('img',{name:'Mã QR thanh toán cho giao dịch này',exact:true}).waitFor();};
 const result=async(x,status)=>{await page.waitForURL('**/payment/result/'+x.o.id,{timeout:25000});const o=await waitOrder(x.o.id,o=>status==='SUCCESS'?o.status==='CONFIRMED':o.paymentStatus==='FAILED');await page.evaluate(()=>window.dispatchEvent(new Event('focus')));await page.getByRole('heading',{name:status==='SUCCESS'?'Đã xác nhận':'Thanh toán chưa thành công',exact:true}).waitFor();check(o.paymentStatus===status,'Backend confirms '+status);return o;};
 const card=async(number)=>{const x=await create();await page.getByRole('radio',{name:/Thanh toán qua thẻ/}).check();await page.getByLabel('Số thẻ',{exact:true}).fill(number);await page.getByRole('button',{name:/^Thanh toán [0-9]/}).click();return x;};
 try {
  await page.context().clearCookies();await page.goto(base+'/login');await page.getByLabel('Email',{exact:true}).fill(f.owner);await page.getByLabel('Mật khẩu',{exact:true}).fill(f.password);const logged=page.waitForResponse(r=>r.url().endsWith('/auth/login')&&r.request().method()==='POST');await page.getByRole('button',{name:'Đăng nhập',exact:true}).click();token=(await(await logged).json()).accessToken;await page.waitForURL('**/home');
  if(f.stage==='visual-review'){
   await page.emulateMedia({reducedMotion:'reduce'});const x=await create();check(await page.getByRole('button',{name:'Hiển thị mã QR',exact:true}).isEnabled(),'Primary action is enabled after loading');await capture('selection');await page.getByRole('radio',{name:/Thanh toán qua thẻ/}).check();await page.getByLabel('Số thẻ',{exact:true}).fill('4242 4242 4242 4242');await capture('card-entry');await page.getByRole('radio',{name:/Thanh toán qua QR/}).check();await startQr();check(await page.locator('.processing-dot').evaluate(e=>getComputedStyle(e).animationName)==='none','Reduced motion disables the waiting pulse');await result(x,'SUCCESS');
  }else if(f.stage==='default'){
   const x=await create();check(await page.getByRole('radio').count()===2,'Exactly QR and card choices');check(!/mô phỏng|không thu tiền thật/.test(await page.locator('main').innerText()),'Customer payment copy has no simulator language');await capture('selection');
   await page.getByRole('radio',{name:/Thanh toán qua thẻ/}).focus();await page.keyboard.press('Space');check(await page.getByRole('radio',{name:/Thanh toán qua thẻ/}).isChecked(),'Keyboard selects card');await page.getByRole('button',{name:/^Thanh toán [0-9]/}).click();check(await page.getByText('Nhập đủ 16 chữ số trên thẻ.',{exact:true}).isVisible(),'Card has actionable input validation');await page.getByLabel('Số thẻ',{exact:true}).fill('4242 4242 4242 4242');await capture('card-entry');await page.getByRole('radio',{name:/Thanh toán qua QR/}).check();
   const began=Date.now();await startQr();const s=await api('/payment-sessions/'+x.a.id);check(s.attempt.availableAt!==null,'QR has a durable outcome deadline');check(Date.parse(s.attempt.methodExpiresAt)<=Date.parse(x.o.expiresAt),'QR cannot extend the order hold');check(await page.getByRole('timer').isVisible(),'QR shows remaining lifetime');await result(x,'SUCCESS');check(Date.now()-began<10000,'QR completes automatically without a manual result action');
   check((await api('/orders/'+x.o.id+'/payment-attempts')).length===1,'QR confirmation has one attempt');await capture('success',[1440,390]);
   const good=await card('4242424242424242');await result(good,'SUCCESS');const paid=await api('/orders/'+good.o.id+'/payment-attempts');check(paid[0].cardLastFour==='4242'&&!JSON.stringify(paid).includes('4242424242424242'),'Card response is masked');
   const bad=await card('4000000000000002');await result(bad,'FAILED');check((await page.locator('main').innerText()).includes('Số dư thẻ không đủ'),'Configured card decline reason reaches customer');await capture('card-declined',[1440,390]);
   await page.getByRole('checkbox',{name:'Tôi đã kiểm tra đơn và đồng ý điều khoản'}).check();await page.getByRole('button',{name:/^Thanh toán [0-9]/}).click();await page.waitForURL('**/payment/checkout/*');await startQr();await result(bad,'SUCCESS');check((await api('/orders/'+bad.o.id+'/payment-attempts')).length===2,'Failed card can retry with QR');check((await api('/orders/'+bad.o.id)).expiresAt===bad.o.expiresAt,'Method retry preserves original hold');
   const unsupported=await card('1111222233334444');await result(unsupported,'FAILED');check((await page.locator('main').innerText()).includes('Thẻ chưa được hỗ trợ'),'Unconfigured card cannot pay');
   const forbidden=await page.request.post(new URL(base).origin+'/api/v1/local-payments/'+unsupported.a.id+'/scenario',{headers:{Authorization:'Bearer '+token},data:{scenario:'SUCCESS'}});check(forbidden.status()===403,'Customer cannot choose a success outcome');
  }else if(f.stage==='snapshot-create'){
   const x=await create();await startQr();const before=await api('/payment-sessions/'+x.a.id);await capture('qr',[1440,768,390,320]);await page.reload();await page.getByRole('img',{name:'Mã QR thanh toán cho giao dịch này',exact:true}).waitFor();const after=await api('/payment-sessions/'+x.a.id);check(before.qrDataUri===after.qrDataUri,'Reload preserves QR payload');check(before.attempt.methodExpiresAt===after.attempt.methodExpiresAt,'Reload cannot renew QR');check(before.attempt.availableAt===after.attempt.availableAt,'Reload cannot restart completion delay');return {passed:checks.length,checks,errors,serverErrors,snapshot:x};
  }else if(f.stage==='snapshot-resume'){
   const x=f.snapshot;await page.goto(base+'/payment/checkout/'+x.a.id);await result(x,'SUCCESS');check(true,'Database changes do not rewrite an already-started QR');
  }else if(f.stage==='invalid-config'){
   const x = await create({expectDisabled:true});
   const warning = page.getByRole('alert').filter({hasText:'gián đoạn'});
   await warning.waitFor();
   check(await page.getByRole('button',{name:'Hiển thị mã QR',exact:true}).isDisabled(),
     'Unavailable QR is disabled before submission');
   const rejected = await page.request.post(base+'/api/v1/payment-sessions/'+x.a.id+'/method', {
    headers:{Authorization:'Bearer '+token}, data:{method:'QR'}
   });
   check(rejected.status()===409, 'Server also rejects submission with invalid QR configuration');
   const session = await api('/payment-sessions/'+x.a.id);
   check(session.attempt.paymentMethod===null && session.attempt.availableAt===null,
     'Invalid configuration fails without scheduling payment');
   await capture('unavailable',[390]);
   await page.getByRole('radio',{name:/Thanh toán qua thẻ/}).check();
   await page.locator('.payment-submit:enabled').waitFor();
   check(await warning.count()===0, 'A configured card remains available during the QR outage');
   return {passed:checks.length,checks,errors,serverErrors,snapshot:x};
  }else if(f.stage==='config-recovered'){
   const x=f.snapshot;await page.goto(base+'/payment/checkout/'+x.a.id);await startQr();await result(x,'SUCCESS');check(true,'Corrected SQL configuration takes effect without restart');
  }else{
   const x=await create();await startQr();await result(x,'FAILED');const a=(await api('/orders/'+x.o.id+'/payment-attempts'))[0];
   if(f.stage==='failure-json'){check(a.failureCode==='QR_NETWORK_BUSY','JSON failure code retained');check((await page.locator('main').innerText()).includes('Kết nối thanh toán đang bận'),'Custom QR failure reason is rendered');await capture('qr-declined',[390]);}
   if(f.stage==='failure-string')check(a.failureCode==='PAYMENT_DECLINED','Simple failed JSON string changes new QR outcome');
   if(f.stage==='expired'){check(a.failureCode==='QR_EXPIRED','QR lifetime expiry defeats a later success');check(Date.parse(a.methodExpiresAt)<Date.parse(x.o.expiresAt),'Expired QR preserves remaining order hold');await capture('qr-expired',[390]);}
  }
  check(errors.length===0,'No browser exceptions');check(serverErrors.length===0,'No server 5xx');return {passed:checks.length,checks,errors,serverErrors};
 }catch(e){await page.screenshot({path:'output/playwright/payment-methods-failure.png',fullPage:true});return {passed:checks.length,checks,errors,serverErrors,failure:String(e)};}
}
