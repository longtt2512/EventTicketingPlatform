async () => {
  const p = await login('owner', '/org');
  const original = event.ticketTypes[0];
  const dates = ['saleStart', 'saleEnd'];
  check(dates.every(field => new Date(original[field]).getUTCSeconds() === data.second),
    'Both original sale timestamps have the selected second');
  for (const [field, title, value] of [['price', 'Giá vé (VNĐ)', 200000], ['quota', 'Số lượng vé', 10]]) {
    await p.goto(base + orgPath + '/events/' + event.id);
    await button(p, /Hạng vé/).first().click();
    await button(p, 'Sửa Vé tiêu chuẩn').click();
    for (const name of ['Bắt đầu bán', 'Kết thúc bán']) {
      check(await label(p, name).evaluate(input => input.readOnly), name + ' stays read-only for ' + field);
    }
    await label(p, title).fill(String(value));
    const response = p.waitForResponse(r => r.url().endsWith('/ticket-types/' + original.id) &&
      r.request().method() === 'PATCH');
    await confirm(p, 'Lưu hạng vé', 'Cập nhật hạng vé');
    const patch = await response;
    const payload = patch.request().postDataJSON();
    check(patch.ok() && payload[field] === value, 'Successful numeric update: ' + field);
    check(dates.every(key => payload[key] === original[key]), 'PATCH keeps original timestamps: ' + field);
    const current = await request(p, '/organizations/' + org + '/events/' + event.id);
    const saved = current.ticketTypes.find(t => t.id === original.id);
    check(saved.price === 200000 && saved.quota === (field === 'price' ? original.quota : 10)
      && dates.every(key => saved[key] === original[key]), 'Server preserved both timestamps: ' + field);
    evidence[field] = saved[field];
    evidence.saleStart = saved.saleStart;
    evidence.saleEnd = saved.saleEnd;
  }
}
