async () => {
  const method = data.method ?? 'CARD';
  const p = await login('outsider', '', data.width);
  const paid = data.paid ?? 1;
  const free = data.free ?? 0;
  const order = await reserve(p, paid, free);
  const attempt = await begin(p, order);
  evidence.order = order.id;
  evidence.attempt = attempt.id;
  const sessionPath = '/payment-sessions/' + attempt.id;
  const endpoint = sessionPath + '/method';
  const pay = p.locator('.payment-submit');
  let posts = 0;
  p.on('request', r => {
    if (r.method() === 'POST' && r.url().endsWith(endpoint)) posts++;
  });
  const samples = {
    empty: '', short: '424242424242424', long: '42424242424242424', letter: '424242424242424A',
    unknown: '1111222233334444', declined: '4000000000000002', spaced: '4242 4242 4242 4242'
  };
  const number = samples[data.sample ?? 'spaced'];
  if (method === 'CARD') {
    await p.getByRole('radio', {name:/Thanh toán qua thẻ/}).check();
    await label(p, 'Số thẻ').fill(number);
  }
  if (data.outcome === 'INVALID') {
    await pay.click();
    await p.getByRole('alert').filter({hasText:'Nhập đủ 16 chữ số trên thẻ.'}).waitFor();
    const session = await request(p, sessionPath);
    check(await label(p, 'Số thẻ').getAttribute('aria-invalid') === 'true', 'Card input marked invalid');
    check(posts === 0 && session.attempt.paymentMethod === null && session.attempt.availableAt === null,
      'No method request or payment scheduled');
    evidence.posts = posts;
    return;
  }

  async function fits(stage) {
    await p.evaluate(() => document.fonts.ready);
    const size = await p.evaluate(() => [innerWidth, document.documentElement.scrollWidth]);
    check(size[0] === data.width && size[1] <= data.width + 1, stage + ' fits ' + data.width + 'px');
  }

  if (group === 'TIME') {
    const session = await request(p, sessionPath);
    const minimum = session.minimumSecondsByMethod[method];
    check(minimum === 6 && Date.parse(order.paymentDeadline) ===
      Math.min(Date.parse(order.expiresAt), Date.parse(event.startAt)), 'Local deadline and six-second minimum');
    evidence.minimumSeconds = minimum;
    const state = data.state;
    if (state === 'cancelled') {
      const owner = await login('owner', '/org');
      await cancelEvent(owner, event);
    } else {
      const target = {above: 6.85, at: 5.6, below: 4.6, started: -0.5, ended: -5.5}[state];
      const seconds = await poll(async () => {
        const value = await request(p, '/orders/' + order.id);
        return (Date.parse(event.startAt) - Date.parse(value.serverTime)) / 1000;
      }, value => value <= target, 'server time in ' + state + ' window', 30000);
      evidence.secondsBeforeStart = seconds;
      check(Math.ceil(seconds) === Math.ceil(target), 'Reached the requested second on the server clock');
    }

    if (state !== 'above') {
      const body = method === 'QR' ? {method} : {method, cardNumber: number.replaceAll(' ', '')};
      if (state === 'cancelled' && await pay.isEnabled()) {
        const reply = p.waitForResponse(r => r.url().endsWith(endpoint) && r.request().method() === 'POST');
        await pay.click();
        check((await reply).status() === 409, 'Stale checkout receives HTTP 409');
      } else {
        if (['at', 'below'].includes(state)) {
          await p.getByRole('alert').filter({hasText:'Không còn đủ thời gian'}).waitFor();
          check(await pay.isDisabled(), 'Selected method disabled at the time boundary');
        }
        await request(p, endpoint, body, 409);
        check(posts === 0, 'Server rejects the direct method selection with HTTP 409');
      }
      evidence.http = 409;
      await p.locator('.payment-submit:enabled').waitFor({state:'hidden'});
      await p.reload();
      if (['at', 'below'].includes(state)) {
        await p.getByRole('alert').filter({hasText:'Không còn đủ thời gian'}).waitFor();
      } else {
        await p.locator('.payment-wait h2, .order-state h2').first().waitFor();
      }
      check(await p.locator('.payment-submit:enabled').count() === 0, 'Reload does not restore payment');
      const latest = await request(p, sessionPath);
      const issued = await request(p, '/tickets?orderId=' + order.id);
      check(!latest.attempt.paymentMethod && !latest.attempt.availableAt && issued.data.length === 0,
        'No method scheduled or tickets issued after rejection');
      evidence.ticketCount = issued.data.length;
      if (state === 'cancelled') {
        await p.goto(base + '/account/orders/' + order.id);
        await heading(p, 'Đã hủy').waitFor();
        check(!await link(p, 'Tiếp tục thanh toán').isVisible(), 'Cancelled order cannot resume payment');
      }
      if (state === 'at') await capture(p);
      return;
    }
    check(await pay.isEnabled(), 'Method available in the second above the boundary');
  }
  if (group === 'PAIR') {
    check(order.totalVnd === paid * 100000 && order.items.length === free + 1, 'Expected total and ticket tiers');
    await fits('Method selection');
  }
  const selected = await submit(p, pay, endpoint);
  check(selected.attempt.paymentMethod === method && selected.attempt.id === attempt.id &&
    Date.parse(selected.attempt.methodExpiresAt) <= Date.parse(order.paymentDeadline),
    'Correct payment method and attempt, bounded by the order deadline');
  if (method === 'CARD') {
    const digits = number.replaceAll(' ', '');
    check(selected.attempt.cardLastFour === digits.slice(-4) && !JSON.stringify(selected).includes(digits),
      'Only the last four digits returned');
    await p.getByText('Thẻ kết thúc bằng', {exact:false}).waitFor();
    check(!(await p.locator('main').innerText()).replaceAll(' ', '').includes(digits), 'Card masked in checkout');
  } else {
    await p.getByRole('img', {name:'Mã QR thanh toán cho giao dịch này'}).waitFor();
    check(!!selected.qrDataUri, 'QR available for the selected attempt');
  }
  if (data.reload) {
    await p.reload();
    await p.locator('.payment-qr, .payment-wait').first().waitFor();
    const again = await request(p, sessionPath);
    check(again.attempt.availableAt === selected.attempt.availableAt &&
      again.attempt.methodExpiresAt === selected.attempt.methodExpiresAt && again.qrDataUri === selected.qrDataUri,
      'Reload preserves the provider schedule, QR and method expiry');
  }
  await p.waitForURL('**/payment/result/' + order.id, {timeout:25000});
  check(posts === 1, 'Exactly one method submission');
  if (group === 'CARD' && data.outcome !== 'SUCCESS') {
    await heading(p, 'Thanh toán chưa thành công').waitFor();
    const text = data.sample === 'unknown' ? 'Thẻ chưa được hỗ trợ' : 'Số dư thẻ không đủ';
    await p.locator('main').getByText(text, {exact:false}).first().waitFor();
    const latest = await request(p, '/orders/' + order.id);
    const attempts = await request(p, '/orders/' + order.id + '/payment-attempts');
    check(attempts.length === 1 && attempts[0].failureCode === data.outcome &&
      latest.paymentStatus === 'FAILED' && latest.expiresAt === order.expiresAt, 'Correct decline and original expiry');
    evidence.failureCode = attempts[0].failureCode;
    await p.getByRole('checkbox', {name:'Tôi đã kiểm tra đơn và đồng ý điều khoản'}).check();
    check(await button(p, /^Thanh toán [0-9]/).isEnabled(), 'Can retry after decline');
    check((await request(p, '/tickets?orderId=' + order.id)).data.length === 0, 'No tickets after decline');
    return;
  }
  const issued = await paidResult(p, order, paid + free);
  await heading(p, 'Đã xác nhận').waitFor();
  if (group === 'PAIR') {
    check(issued.filter(t => t.ticketTypeName === 'Vé tiêu chuẩn').length === paid &&
      issued.filter(t => t.ticketTypeName === 'Vé cộng đồng').length === free,
      'Issued quantities match each paid and free tier');
    evidence.totalVnd = order.totalVnd;
    const wallet = link(p, 'Xem vé của đơn hàng');
    await wallet.waitFor();
    await fits('Payment result');
    if (data.reload) {
      await p.reload();
      await heading(p, 'Đã xác nhận').waitFor();
      const again = await tickets(p, order.id, issued.length);
      const ids = new Set(issued.map(t => t.id));
      check(again.every(t => ids.has(t.id)), 'Ticket identifiers preserved after reload');
    }
    await wallet.waitFor();
    const count = issued.length;
    check(await p.getByText('Đã phát hành ' + count + ' / ' + count + ' vé.', {exact:true}).isVisible(),
      'Payment result shows the complete issued quantity');
    await capture(p);
    await wallet.click();
    await heading(p, 'Vé của tôi').waitFor();
    await p.getByRole('link', {name:'Xem vé', exact:true}).first().waitFor();
    const displayed = await p.locator('.ticket-row .wrap').allTextContents();
    check(new URL(p.url()).searchParams.get('orderId') === order.id && displayed.length === count &&
      issued.every(t => displayed.includes('Mã vé: ' + t.id)), 'Wallet displays exactly the issued ticket IDs');
    await fits('Ticket wallet');
    evidence.walletTicketCount = displayed.length;
  }
}
