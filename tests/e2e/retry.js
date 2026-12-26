async () => {
  const p = await login('owner', '/org');
  let eventCalls = 0;
  let batchCalls = 0;
  const path = '/organizations/' + org + '/settlements';
  p.on('request', r => {
    if (r.method() !== 'GET') return;
    const url = new URL(r.url()).pathname;
    if (url.endsWith(path + '/events')) eventCalls++;
    if (url.endsWith('/api/v1' + path)) batchCalls++;
  });
  await p.route('**' + path + '/events', route => route.abort('failed'), {times:data.failures});
  await p.goto(base + orgPath + '/settlements');
  const retry = button(p, 'Thử lại');
  const options = label(p, 'Sự kiện').locator('option:not([value=""])');
  const values = () => options.evaluateAll(nodes => nodes.map(node => node.value).sort());
  for (let i = 1; i <= data.failures; i++) {
    await p.locator('button:enabled').filter({hasText:'Thử lại'}).waitFor();
    check(eventCalls === i && batchCalls === 1 && await options.count() === 0,
      'Event list failed independently on request ' + i);
    const pending = i === data.failures
      ? p.waitForResponse(r => r.url().endsWith(path + '/events'))
      : p.waitForEvent('requestfailed', r => r.url().endsWith(path + '/events'));
    await retry.click();
    await pending;
  }
  await options.first().waitFor({state:'attached'});
  const recovered = await values();
  check(!await retry.isVisible() && eventCalls === data.failures + 1 && batchCalls === 1,
    'One successful retry without reloading the unaffected settlements');
  const loaded = p.waitForResponse(r => r.url().endsWith(path + '/events'));
  await p.reload();
  const baseline = await (await loaded).json();
  await options.first().waitFor({state:'attached'});
  const expected = baseline.map(e => e.id).sort();
  check(expected.length > 0 && JSON.stringify(expected) === JSON.stringify(recovered) &&
    JSON.stringify(expected) === JSON.stringify(await values()), 'Recovered options match a clean reload and API');
  evidence.callsIncludingReload = eventCalls;
  evidence.recoveredOptions = recovered.length;
}
