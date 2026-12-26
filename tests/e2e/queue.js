async () => {
  const owner = await login('owner', '/org');
  const buyer = await login();
  const orders = [];
  if (id === 'QUEUE-VOID') {
    for (const target of fixture.events) {
      const order = await reserve(buyer, null, 1, target);
      await begin(buyer, order);
      const [ticket] = await tickets(buyer, order.id, 1);
      orders.push({event:target, order:order.id, ticket:ticket.id});
    }
  } else {
    orders.push({event, order:fixture.order, ticket:fixture.ticket});
  }
  evidence.orders = [];
  for (const item of orders) {
    const path = '/tickets/' + item.ticket;
    const issued = await request(buyer, path);
    check(issued.status === 'ISSUED' && issued.orderId === item.order, 'Ticket active before cancellation');
    await cancelEvent(owner, item.event);
    const ticket = await poll(() => request(buyer, path), ticket => ticket.status === 'VOIDED', 'ticket voided');
    check(ticket.qrImage === null && ticket.orderId === item.order, 'Voided ticket has no usable QR');
    await buyer.goto(base + '/account' + path);
    await heading(buyer, 'Sự kiện đã hủy').waitFor();
    check(!await buyer.locator('.ticket-credential img').isVisible(), 'Void state visible on customer page');
    evidence.orders.push(item.order);
  }
  await capture(buyer);
}
