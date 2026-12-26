async () => {
  const admin = data.portal === 'admin';
  const p = await login(admin ? 'admin' : 'owner', '/' + data.portal);
  const firstReady = signal();
  const sendCsv = signal();
  const secondReady = signal();
  const sendSecond = signal();
  let original, requested, second;
  await p.route(/\/reports\/(sales\.csv|summary)\?/, async route => {
    const url = new URL(route.request().url());
    if (url.pathname.endsWith('sales.csv')) {
      const response = await route.fetch();
      original = await response.body();
      requested = url.searchParams.get('snapshotId');
      evidence.exportHttp = response.status();
      firstReady.resolve();
      await sendCsv.promise;
      await route.fulfill({response, body:original});
    } else if (url.searchParams.get('eventId') === fixture.empty.id) {
      const response = await route.fetch();
      second = await response.json();
      secondReady.resolve();
      await sendSecond.promise;
      await route.fulfill({response});
    } else {
      await route.continue();
    }
  });
  try {
    await p.goto(base + (admin ? '/admin' : orgPath) + '/analytics');
    const first = await reportFor(p, event);
    check(first.metrics.grossVnd === 100000, 'First report contains the paid order');
    await button(p, 'Xuất báo cáo CSV').click();
    await waitForSignal(firstReady, 'export of first report');
    check(evidence.exportHttp === 200 && requested === first.snapshotId && original.toString('utf8').includes(fixture.order),
      'Original CSV belongs to the first snapshot and contains the expected order ID');
    await label(p, 'Mã sự kiện (tùy chọn)').fill(fixture.empty.id);
    const apply = button(p, 'Áp dụng bộ lọc');
    const stable = p.locator('button:enabled').filter({hasText:'Áp dụng bộ lọc'});
    await apply.click();
    await waitForSignal(secondReady, 'summary for empty event');
    check(second.snapshotId !== first.snapshotId && second.metrics.grossVnd === 0,
      'Second snapshot is distinct and empty');
    if (!data.loading) {
      sendSecond.resolve();
      await stable.waitFor();
    }
    check(await apply.isDisabled() === data.loading, 'Second report is in the requested loading state');
    const download = p.waitForEvent('download');
    sendCsv.resolve();
    const file = await download;
    check(file.suggestedFilename() === 'doanh-thu-' + first.snapshotId + '.csv', 'Filename identifies first snapshot');
    const stream = await file.createReadStream();
    let offset = 0;
    for await (const chunk of stream) {
      if (!original.subarray(offset, offset + chunk.length).equals(chunk)) throw new Error('CSV bytes differ');
      offset += chunk.length;
    }
    check(offset > 0 && offset === original.length && !await file.failure(), 'Downloaded CSV matches every byte');
    sendSecond.resolve();
    await stable.waitFor();
    await p.getByText('Chưa có dòng doanh thu.', {exact:true}).waitFor();
    evidence.bytes = offset;
    evidence.snapshot = first.snapshotId;
    evidence.file = file.suggestedFilename();
    evidence.order = fixture.order;
    await capture(p);
  } finally {
    sendCsv.resolve();
    sendSecond.resolve();
  }
}
