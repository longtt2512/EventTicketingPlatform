async () => {
  const pages = await Promise.all(fixture.orders.map(async order => {
    const p = await login(order.buyer);
    await p.goto(base + '/checkout/' + order.id);
    await p.getByRole('checkbox', {name:'Tôi đã kiểm tra đơn và đồng ý điều khoản'}).check();
    return p;
  }));
  const barrier = signal();
  const started = [];
  let ready = 0;
  const submitted = await Promise.all(pages.map(async (p, i) => {
    const order = fixture.orders[i];
    const path = '/orders/' + order.id + '/payment-attempts';
    await p.route('**' + path, async route => {
      if (route.request().method() !== 'POST') return route.continue();
      ready++;
      if (ready === data.buyers) barrier.resolve();
      await barrier.promise;
      started.push(Date.now());
      await route.continue();
    });
    const attempt = await submit(p, button(p, /^Thanh toán [0-9]/), path);
    await p.waitForURL('**/payment/checkout/' + attempt.id);
    await heading(p, 'Bạn muốn thanh toán bằng cách nào?').waitFor();
    await p.locator('.payment-submit:enabled').waitFor();
    const rows = await request(p, path);
    check(rows.length === 1 && rows[0].id === attempt.id && rows[0].orderId === order.id,
      'Exactly one usable attempt for order ' + (i + 1));
    return attempt.id;
  })).finally(() => barrier.resolve());
  evidence.browsers = ready;
  evidence.attempts = submitted.length;
  evidence.releaseSpreadMs = Math.max(...started) - Math.min(...started);
  check(ready === data.buyers && new Set(submitted).size === data.buyers,
    'All customer contexts synchronized, all orders have distinct payment attempts');
  await capture(pages[0]);
}
