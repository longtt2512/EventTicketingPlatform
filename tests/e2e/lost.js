async () => {
  const p = await login();
  const next = await select(p, 1, 0);
  const path = '/orders/reservations';
  const sent = [];
  let original;
  p.on('request', r => {
    if (r.method() === 'POST' && r.url().endsWith(path)) {
      sent.push({key:r.headers()['idempotency-key'], body:r.postDataJSON()});
    }
  });
  await p.route('**' + path, async route => {
    const response = await route.fetch();
    evidence.firstHttp = response.status();
    original = await response.json();
    await route.abort('failed');
  }, {times:1});
  await next.click();
  const review = button(p, 'Xem hạng vé hiện tại');
  await review.waitFor();
  check(evidence.firstHttp === 200 && original?.id && sent.length === 1, 'Hold succeeded before response loss');
  check(await p.getByRole('alert').first().isVisible(), 'Customer receives a recovery prompt');
  const refreshed = p.waitForResponse(r => r.url().endsWith('/events/' + event.id + '/booking'));
  if (data.reload) await p.reload();
  else await review.click();
  const quote = await (await refreshed).json();
  await review.waitFor({state:'hidden'});
  check(quote.event.ticketTypes[0].available === data.quota - 1, 'First hold consumed one seat');
  const quantity = label(p, 'Số lượng Vé tiêu chuẩn');
  check(await quantity.inputValue() === '1', 'Original selection remains available for recovery');
  if (data.quota === 1) check(await quantity.isDisabled(), 'No new quantity can be selected once sold out');
  await p.getByRole('checkbox', {name:'Tôi đồng ý điều khoản tham dự'}).check();
  const replay = await submit(p, next, path);
  await p.waitForURL('**/checkout/' + original.id);
  await p.getByRole('timer').waitFor();
  check(sent.length === 2 && sent[0].key && sent[0].key === sent[1].key &&
    JSON.stringify(sent[0].body) === JSON.stringify(sent[1].body), 'Retry reuses the original key and reservation payload');
  check(replay.id === original.id && replay.expiresAt === original.expiresAt, 'Same order and reservation expiry');
  const latest = await request(p, '/events/' + event.id + '/booking');
  evidence.remaining = latest.event.ticketTypes[0].available;
  evidence.order = replay.id;
  check(evidence.remaining === data.quota - 1, 'Retry consumes no additional seat');
  if (data.quota === 1) await capture(p);
}
