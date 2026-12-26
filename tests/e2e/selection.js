async () => {
  const p = await login();
  const paid = group === 'QTY' ? data.quantity : Number(data.basket !== 'free');
  const free = Number(data.basket === 'free' || data.basket === 'mixed');
  const allowed = group === 'QTY' ? data.valid : data.accept;
  let posted = 0;
  p.on('request', request => {
    if (request.method() === 'POST' && request.url().endsWith('/orders/reservations')) posted++;
  });
  const next = await select(p, paid, free, data.accept ?? true);
  if (!allowed) {
    await next.click();
    const fieldError = paid < 0 || paid > 4;
    const message = group === 'TERMS' ? 'Vui lòng đồng ý điều khoản tham dự'
      : paid < 0 ? 'Nhập giá trị từ 0 trở lên' : paid > 4 ? 'Nhập giá trị không vượt quá 4'
      : 'Hãy chọn ít nhất một vé';
    const alert = (fieldError ? p.locator('.field-error') : p.getByRole('alert')).filter({hasText: message});
    if (fieldError) {
      check(await label(p, 'Số lượng Vé tiêu chuẩn').getAttribute('aria-invalid') === 'true',
        'Quantity field identifies the violated numeric bound');
    }
    await alert.waitFor();
    evidence.message = await alert.innerText();
    check(posted === 0, 'Invalid selection stopped before reservation request');
  } else {
    const order = await submit(p, next, '/orders/reservations');
    await p.waitForURL('**/checkout/' + order.id);
    check(posted === 1 && order.eventId === event.id, 'Exactly one reservation for the selected event');
    check(order.items.length === Number(paid > 0) + free && order.totalVnd === paid * 100000,
      'Correct basket size and order total');
    for (const item of order.items) {
      const type = event.ticketTypes.find(t => t.id === item.ticketTypeId);
      check(type && item.quantity === (type.price ? paid : free) && item.lineTotal === type.price * item.quantity,
        'Correct quantity and line amount: ' + item.name);
    }
    evidence.order = order.id;
    evidence.totalVnd = order.totalVnd;
    evidence.quantities = Object.fromEntries(order.items.map(item => [item.name, item.quantity]));
    if (paid === 0) {
      await begin(p, order);
      await tickets(p, order.id, free);
      const confirmed = await request(p, '/orders/' + order.id);
      const attempts = await request(p, '/orders/' + order.id + '/payment-attempts');
      check(confirmed.status === 'CONFIRMED' && attempts.length === 0, 'Free order confirmed without payment');
    }
  }
  const quote = await request(p, '/events/' + event.id + '/booking');
  evidence.posts = posted;
  evidence.available = {};
  for (const original of event.ticketTypes) {
    const type = quote.event.ticketTypes.find(t => t.id === original.id);
    const held = allowed ? (original.price ? paid : free) : 0;
    check(type?.available === original.quota - held, 'Available inventory: ' + original.name);
    evidence.available[type.name] = type.available;
  }
}
