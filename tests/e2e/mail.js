async () => {
  const p = await login();
  await p.goto(base + '/profile');
  const preference = label(p, 'Ngôn ngữ ưu tiên');
  await preference.selectOption(data.locale);
  const saved = await submit(p, button(p, 'Lưu hồ sơ'), '/users/me', 'PATCH');
  await p.getByText('Đã lưu hồ sơ', {exact:false}).first().waitFor();
  check(saved.preferredLocale === data.locale, 'Selected language persisted through profile update');
  await p.reload();
  await heading(p, 'Hồ sơ cá nhân').waitFor();
  check(await preference.inputValue() === data.locale, 'Language preference restored after reload');
  const order = await reserve(p, null, 1);
  await begin(p, order);
  await tickets(p, order.id, 1);
  evidence.locale = data.locale;
  evidence.order = order.id;
  await heading(p, 'Đã xác nhận').waitFor();
}
