async () => {
  const p = await login('owner', '/org');
  const buyer = await login();
  const abandoned = await request(buyer, '/orders/' + fixture.order);
  const paid = await request(buyer, '/orders/' + fixture.paidOrder);
  check(abandoned.status === 'EXPIRED' && paid.status === 'CONFIRMED' && paid.totalVnd === 100000,
    'Fixture has one expired and one paid order');
  evidence.paymentStatus = abandoned.paymentStatus;
  await p.goto(base + orgPath + '/settlements');
  await label(p, 'Sự kiện').selectOption(event.id);
  const trigger = 'Yêu cầu đối soát toàn bộ sự kiện';
  const preview = () => submit(p, button(p, 'Kiểm tra điều kiện'), '/eligibility/' + event.id, 'GET');
  let eligibility = await preview();
  if (data.state === 'unknown') {
    const attempts = await request(buyer, '/orders/' + fixture.order + '/payment-attempts');
    check(!eligibility.eligible && eligibility.reasons.PAYMENT_UNKNOWN &&
      abandoned.paymentStatus !== 'EXPIRED' && attempts.length === 1 && attempts[0].scenario === 'UNKNOWN',
      'Unresolved payment blocks settlement');
    await p.getByText(eligibility.reasons.PAYMENT_UNKNOWN, {exact:true}).waitFor();
    check(!await button(p, trigger).isVisible(), 'No settlement request offered for unresolved payment');
    evidence.reason = 'PAYMENT_UNKNOWN';
    await capture(p);
    return;
  }
  check(abandoned.paymentStatus === 'EXPIRED', 'Unused checkout no longer blocks accounting');
  let batchId = fixture.batch;
  if (data.state === 'unused') {
    check(eligibility.eligible && eligibility.grossVnd === 100000 && eligibility.netVnd === 95000,
      'Exactly the single paid order contributes to settlement');
    const created = p.waitForResponse(r => r.url().endsWith('/settlements') && r.request().method() === 'POST');
    await confirm(p, trigger, 'Tạo yêu cầu đối soát');
    const response = await created;
    const batch = await response.json();
    check(response.ok() && batch.status === 'PENDING' && batch.snapshot.netVnd === 95000,
      'New settlement has the correct net amount');
    batchId = batch.id;
    await p.getByText(/Đã tạo yêu cầu/).first().waitFor();
    eligibility = await preview();
  }
  check(!eligibility.eligible && eligibility.existingSettlementId === batchId && eligibility.reasons.ALREADY_CLAIMED,
    'Existing settlement closes eligibility and identifies the original batch');
  await button(p, 'Xem đợt đối soát hiện có').waitFor();
  check(await button(p, trigger).isDisabled(), 'Duplicate request disabled');
  const batch = await submit(p, button(p, 'Xem đợt đối soát hiện có'), '/settlements/' + batchId, 'GET');
  await p.getByText('Mã đối soát: ' + batchId, {exact:false}).waitFor();
  const expected = data.state === 'unused' ? 'PENDING' : 'SETTLED';
  check(batch.id === batchId && batch.status === expected && batch.snapshot.netVnd === 95000,
    'Original batch reopens with its current state and amount');
  evidence.batch = batchId;
  evidence.netVnd = batch.snapshot.netVnd;
  evidence.status = batch.status;
  await capture(p);
}
