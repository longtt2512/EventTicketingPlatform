async () => {
  const p = await login();
  const path = '/tickets/' + fixture.ticket;
  await p.goto(base + '/account' + path);
  await p.getByRole('img', {name:'Mã QR của vé.', exact:false}).waitFor();
  const ticket = await request(p, path);
  check(ticket.id === fixture.ticket && ticket.orderId === fixture.order && ticket.status === 'ISSUED',
    'Issued ticket belongs to the expected order');
  check((ticket.id.includes('ff') || ticket.orderId.includes('ff')) === (data.sample === 'ff'),
    'Actual identifiers belong to the requested text partition');
  const pending = p.waitForEvent('download');
  await button(p, 'Tải vé PDF').click();
  const download = await pending;
  await download.saveAs(output + '/' + id + '.pdf');
  check(!await download.failure(), 'PDF download finished');
  evidence.ticket = ticket.id;
  evidence.order = ticket.orderId;
}
