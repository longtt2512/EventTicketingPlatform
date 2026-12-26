async () => {
  const p = await login();
  const routes = {
    detail: '/account/orders/' + fixture.order,
    result: '/payment/result/' + fixture.order,
    direct: '/payment/checkout/' + fixture.attempt
  };
  for (const [view, path] of Object.entries(routes)) {
    await p.goto(base + path);
    if (view === 'direct') await p.waitForURL('**' + routes.result);
    await heading(p, 'Đã hết hạn').waitFor();
    check(!await link(p, 'Tiếp tục thanh toán').isVisible() &&
      !await p.locator('.payment-submit').isVisible() && !await button(p, /^Thanh toán [0-9]/).isVisible(),
      'No payment action on expired order: ' + view);
    const rebook = await link(p, 'Chọn vé lại').isVisible();
    check(rebook === (data.state === 'open'), 'Rebooking visibility matches sale status: ' + view);
    evidence[view] = {rebook};
  }
  await capture(p);
  if (data.state === 'open') {
    const quote = p.waitForResponse(r => r.url().endsWith('/events/' + event.id + '/booking'));
    await link(p, 'Chọn vé lại').click();
    await p.waitForURL('**/booking/' + event.id);
    check((await quote).ok() && await label(p, 'Số lượng Vé tiêu chuẩn').isEnabled(),
      'Rebooking opens a valid new selection');
  }
}
