async () => {
  const p = await login('owner', '/org');
  await p.goto(base + orgPath + '/analytics');
  const report = await reportFor(p, event);
  const stock = report.events.find(row => row.id === event.id);
  const expected = data.state === 'open' ? 30 : 0;
  check(stock?.available === expected && stock.quota === 30 && stock.sold === 0,
    'Report distinguishes purchasable tickets from unsold quota');
  const row = p.getByRole('row').filter({hasText:event.name});
  check((await row.getByRole('cell').nth(3).innerText()).trim() === String(expected),
    'Visible inventory matches the report');
  evidence.available = stock.available;
  await capture(p);
  const customer = await login();
  const pending = customer.waitForResponse(r => r.url().endsWith('/events/' + event.id + '/booking'));
  await customer.goto(base + '/booking/' + event.id);
  const response = await pending;
  evidence.bookingHttp = response.status();
  const body = await response.json();
  if (data.state === 'cancelled') {
    await customer.getByRole('alert').first().waitFor();
    check(response.status() === 409 && body.code === 'EVENT_UNAVAILABLE' &&
      !await button(customer, 'Tiếp tục thanh toán').isVisible(), 'Cancelled event cannot be booked');
    return;
  }
  const type = body.event.ticketTypes.find(t => t.id === event.ticketTypes[0].id);
  evidence.saleState = type.saleState;
  check(response.ok() && type.saleState === (expected ? 'ON_SALE' : 'PAUSED') &&
    (type.saleState === 'ON_SALE' ? type.available : 0) === stock.available, 'Customer quote matches report');
  check(await label(customer, 'Số lượng Vé tiêu chuẩn').isEnabled() === (expected > 0),
    'Quantity entry matches sale state');
}
