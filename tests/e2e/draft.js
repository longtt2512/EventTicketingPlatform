async () => {
  const [first, second] = data.reverse ? [...fixture.cases].reverse() : fixture.cases;
  const p = await login('admin', '/admin');
  await p.goto(base + '/admin/payment-exceptions');
  const open = key => button(p.getByRole('row').filter({hasText:key}), 'Xem ngoại lệ').click();
  const detail = key => p.locator('.exception-detail').getByText('Mã ngoại lệ: ' + key, {exact:true});
  const path = '/admin/payment-exceptions/' + first;
  const held = signal();
  const release = signal();
  await p.route('**' + path, async route => {
    const original = await route.fetch();
    evidence.firstHttp = original.status();
    held.resolve();
    await release.promise;
    if (data.fail) await route.abort('failed');
    else await route.fulfill({response:original});
  }, {times:1});
  const reference = label(p, 'Mã tham chiếu khoản hoàn');
  const proof = label(p, 'Bằng chứng hoàn tiền');
  const code = 'MOCK-RETURN-' + second.slice(0, 8);
  const text = 'Đã kiểm tra bằng chứng hoàn tiền mô phỏng cho hồ sơ ' + second.slice(0, 8);
  try {
    await open(first);
    await waitForSignal(held, 'first exception response');
    check(evidence.firstHttp === 200, 'First exception was retrieved from the service');
    await open(second);
    await detail(second).waitFor();
    await reference.fill(code);
    await proof.fill(text);
    check(await reference.inputValue() === code && await proof.inputValue() === text, 'Draft initialized on second case');
    const completed = p.waitForEvent(data.fail ? 'requestfailed' : 'requestfinished', r => r.url().endsWith(path));
    release.resolve();
    await completed;
    await p.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
    check(await detail(second).isVisible() && !await detail(first).isVisible(), 'Current case stays selected');
    check(await reference.inputValue() === code && await proof.inputValue() === text, 'Both draft fields preserved');
    check(!await p.getByRole('alert').first().isVisible(), 'Late error cannot replace the current case');
    evidence.selected = second;
    evidence.lateReply = data.fail ? 'aborted' : 'delivered';
    await capture(p);
  } finally {
    release.resolve();
  }
}
