async page => {
  const fixture = __FIXTURE__;
  const {id, group, data, event, org, output} = fixture;
  const base = 'http://localhost:14200';
  const orgPath = '/org/organizations/' + org;
  const browser = page.context().browser();
  const contexts = [];
  const tokens = new Map();
  const checks = [];
  const errors = [];
  const evidence = {};
  const button = (p, name) => p.getByRole('button', {name, exact: typeof name === 'string'});
  const heading = (p, name) => p.getByRole('heading', {name, exact: typeof name === 'string'});
  const label = (p, name) => p.getByLabel(name, {exact: true});
  const link = (p, name) => p.getByRole('link', {name, exact: true});
  const pause = ms => new Promise(resolve => setTimeout(resolve, ms));

  function check(condition, description) {
    if (!condition) throw new Error(description);
    checks.push(description);
  }

  async function poll(read, matches, description, timeout = 25000) {
    const deadline = Date.now() + timeout;
    do {
      const value = await read();
      if (matches(value)) return value;
      await pause(200);
    } while (Date.now() < deadline);
    throw new Error('Timeout: ' + description);
  }

  function signal() {
    let resolve;
    const promise = new Promise(done => { resolve = done; });
    return {resolve, promise};
  }

  async function waitForSignal(gate, description) {
    let timer;
    const timeout = new Promise((_, reject) => {
      timer = setTimeout(() => reject(new Error('Timeout: ' + description)), 12000);
    });
    try {
      await Promise.race([gate.promise, timeout]);
    } finally {
      clearTimeout(timer);
    }
  }

  async function reportFor(p, target) {
    await p.locator('button:enabled').filter({hasText:'Áp dụng bộ lọc'}).waitFor();
    await label(p, 'Mã sự kiện (tùy chọn)').fill(target.id);
    const reply = p.waitForResponse(r => r.url().includes('/reports/summary?') &&
      new URL(r.url()).searchParams.get('eventId') === target.id);
    await button(p, 'Áp dụng bộ lọc').click();
    const response = await reply;
    if (!response.ok()) throw new Error('Report summary HTTP ' + response.status());
    const summary = await response.json();
    await p.locator('button:enabled').filter({hasText:'Áp dụng bộ lọc'}).waitFor();
    return summary;
  }

  async function capture(p) {
    await p.evaluate(() => document.fonts.ready);
    await p.screenshot({path: output + '/' + id + '.png', fullPage: true, animations: 'disabled'});
  }

  async function login(actor = 'outsider', portal = '', width = 1440) {
    const context = await browser.newContext({
      viewport: {width, height: 950}, timezoneId: 'Asia/Ho_Chi_Minh', locale: 'vi-VN'
    });
    contexts.push(context);
    const p = await context.newPage();
    p.setDefaultTimeout(12000);
    p.on('pageerror', error => errors.push(error.message));
    p.on('response', response => {
      if (response.status() >= 500) errors.push(response.status() + ' ' + new URL(response.url()).pathname);
    });
    const {email, password} = fixture.accounts[actor];
    await p.goto(base + portal + '/login');
    await label(p, 'Email').fill(email);
    await label(p, 'Mật khẩu').fill(password);
    const signedIn = p.waitForResponse(r => r.url().endsWith('/auth/login') && r.request().method() === 'POST');
    await button(p, 'Đăng nhập').click();
    const response = await signedIn;
    if (!response.ok()) throw new Error('Login ' + actor + ' HTTP ' + response.status());
    tokens.set(p, (await response.json()).accessToken);
    await p.waitForURL('**/home');
    return p;
  }

  async function request(p, path, data, status = 200) {
    const response = await p.request.fetch(base + '/api/v1' + path, {
      method: data === undefined ? 'GET' : 'POST',
      data,
      headers: {Authorization: 'Bearer ' + tokens.get(p), 'Idempotency-Key': crypto.randomUUID()}
    });
    if (response.status() !== status) {
      throw new Error(path + ' expected HTTP ' + status + ', received ' + response.status());
    }
    return response.json();
  }

  async function submit(p, control, endpoint, method = 'POST') {
    const [response] = await Promise.all([
      p.waitForResponse(r => new URL(r.url()).pathname.endsWith(endpoint) && r.request().method() === method),
      control.click()
    ]);
    if (!response.ok()) throw new Error(endpoint + ' returned HTTP ' + response.status());
    return response.json();
  }

  async function confirm(p, trigger, action) {
    await button(p, trigger).click();
    await button(p.getByRole('dialog'), action).click();
  }

  async function cancelEvent(p, target) {
    await p.goto(base + orgPath + '/events/' + target.id);
    await button(p, '4 Xem lại').click();
    await p.locator('details.cancellation > summary').click();
    await p.locator('#cancel-reason').fill('Kiểm tra hủy sự kiện và trạng thái của vé.');
    const response = p.waitForResponse(r => r.url().endsWith('/events/' + target.id + '/cancel'));
    await confirm(p, 'Hủy sự kiện', 'Hủy sự kiện');
    check((await response).ok(), 'Organizer cancellation accepted');
    await p.locator('.status-badge[data-state="CANCELLED"]').waitFor();
  }

  async function select(p, paid, free, accept = true, target = event) {
    await p.goto(base + '/booking/' + target.id);
    if (paid !== null) await label(p, 'Số lượng Vé tiêu chuẩn').fill(String(paid));
    if (free) await label(p, 'Số lượng Vé cộng đồng').fill(String(free));
    if (accept) await p.getByRole('checkbox', {name:'Tôi đồng ý điều khoản tham dự'}).check();
    return button(p, 'Tiếp tục thanh toán');
  }

  async function reserve(p, paid = 1, free = 0, target = event) {
    const next = await select(p, paid, free, true, target);
    const order = await submit(p, next, '/orders/reservations');
    await p.waitForURL('**/checkout/' + order.id);
    return order;
  }

  async function begin(p, order) {
    await p.getByRole('checkbox', {name:'Tôi đã kiểm tra đơn và đồng ý điều khoản'}).check();
    if (!order.totalVnd) {
      await submit(p, button(p, 'Xác nhận đơn miễn phí'), '/orders/' + order.id + '/confirm-free');
      await p.waitForURL('**/payment/result/' + order.id);
      return;
    }
    const attempt = await submit(p, button(p, /^Thanh toán [0-9]/), '/orders/' + order.id + '/payment-attempts');
    await p.waitForURL('**/payment/checkout/' + attempt.id);
    await heading(p, 'Bạn muốn thanh toán bằng cách nào?').waitFor();
    await p.locator('.payment-submit:enabled').waitFor();
    return attempt;
  }

  async function tickets(p, orderId, count) {
    const result = await poll(() => request(p, '/tickets?orderId=' + orderId),
      result => result.data.length === count, 'expected ' + count + ' issued tickets');
    check(result.data.every(t => t.orderId === orderId && t.status === 'ISSUED') &&
      new Set(result.data.map(t => t.id)).size === count, 'Unique issued tickets for this order: ' + count);
    return result.data;
  }

  async function paidResult(p, order, count) {
    const state = await poll(() => request(p, '/orders/' + order.id),
      value => value.status === 'CONFIRMED', 'confirmed order');
    check(state.paymentStatus === 'SUCCESS' && state.expiresAt === order.expiresAt,
      'Successful payment preserves the original hold expiry');
    const attempts = await poll(() => request(p, '/orders/' + order.id + '/payment-attempts'),
      entries => entries.some(a => a.result === 'APPLIED'), 'applied receipt');
    check(attempts.length === 1 && attempts[0].status === 'SUCCESS' && attempts[0].expectedAmount === order.totalVnd,
      'Exactly one payment applied for the order total');
    const issued = await tickets(p, order.id, count);
    evidence.order = order.id;
    evidence.ticketCount = issued.length;
    return issued;
  }

  try {
    const scenario = __SCENARIO__;
    await scenario();
    check(errors.length === 0, 'No browser exception or HTTP 5xx');
    return {checks, evidence, errors};
  } catch (error) {
    return {checks, evidence, errors, failure: String(error).slice(0, 600)};
  } finally {
    await Promise.all(contexts.map(context => context.close()));
  }
}
