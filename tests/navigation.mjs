import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { TextReader, Uint8ArrayWriter, ZipWriter } from '@zip.js/zip.js';

const baseURL = process.env.BASE_URL ?? 'http://127.0.0.1:3000';
const account = {
  path: 'riotAccount/account_info.json',
  content: JSON.stringify({ game_name: 'Cuenta de prueba', tagline: 'TEST' }),
};
const accessEvents = Array.from({ length: 50 }, (_, index) => {
  const year = index < 34 ? 2025 : 2024;
  const withinYear = index < 34 ? index : index - 34;
  const day = String((withinYear % 28) + 1).padStart(2, '0');
  return {
    event_time_utc: `${year}-${index < 34 ? '06' : '03'}-${day}T12:00:00Z`,
    event_type: withinYear % 2 === 0 ? 'Login' : 'Connected',
    product: 'League/TFT PC',
  };
});
const report = [
  account,
  {
    path: 'riotAccount/atlas_login_event_uc.json',
    content: JSON.stringify(accessEvents),
  },
];

const browser = await chromium.launch({ channel: 'chrome', headless: true });
try {
  const page = await browser.newPage();
  const writer = new ZipWriter(new Uint8ArrayWriter());
  for (const { path, content } of report) await writer.add(path, new TextReader(content));
  const buffer = Buffer.from(await writer.close());
  async function importReport() {
    await page
      .locator('input[accept*=".zip"]')
      .setInputFiles({ name: 'demo.zip', mimeType: 'application/zip', buffer });
    await page.locator('nav').waitFor();
  }
  await page.goto(baseURL);
  await importReport();
  await page.locator('nav').getByRole('link', { name: 'Accesos' }).click();
  await page.waitForURL((url) => url.pathname === '/accesos');

  const yearFilter = page.getByRole('combobox', { name: 'Todos los años' });
  const typeFilter = page.getByRole('combobox', { name: 'Todos los tipos' });
  await yearFilter.selectOption({ label: '2025' });
  await typeFilter.selectOption({ label: 'Inicio de sesión' });
  await page.getByRole('button', { name: 'Página siguiente' }).click();
  await page.waitForFunction(() => new URL(location.href).searchParams.has('pagina'));

  const filteredURL = new URL(page.url());
  assert.equal(filteredURL.searchParams.get('anio'), '2025');
  assert.ok(filteredURL.searchParams.get('tipo'), 'the selected type should be stored in the URL');
  assert.ok(filteredURL.searchParams.get('pagina'), 'the current page should be stored in the URL');
  const savedPage = filteredURL.searchParams.get('pagina');
  assert.equal(await yearFilter.inputValue(), '2025');
  assert.equal(await typeFilter.inputValue(), 'Inicio de sesión');

  await page.reload();
  await page.locator('.welcome').waitFor();
  assert.equal(await page.locator('.shell').count(), 0);
  await importReport();
  await page.getByRole('combobox', { name: 'Página' }).waitFor();
  assert.equal(await page.getByRole('combobox', { name: 'Todos los años' }).inputValue(), '2025');
  assert.equal(
    await page.getByRole('combobox', { name: 'Todos los tipos' }).inputValue(),
    'Inicio de sesión',
  );
  assert.equal(new URL(page.url()).searchParams.get('pagina'), savedPage);

  await page.locator('nav').getByRole('link', { name: 'Compras' }).click();
  await page.waitForURL((url) => url.pathname === '/compras');
  await page.goBack();
  await page.waitForURL((url) => url.pathname === '/accesos');
  assert.equal(page.url(), filteredURL.href);
  await page.goForward();
  await page.waitForURL((url) => url.pathname === '/compras');
  await page.getByRole('link', { name: 'Tienda de LoL' }).click();
  await page.waitForURL(
    (url) => url.pathname === '/compras' && url.searchParams.get('vista') === 'store',
  );

  await page.locator('nav a[href="/accesos"]').click();
  await page.waitForURL((url) => url.pathname === '/accesos');
  await yearFilter.waitFor();
  const search = page.locator('.filters input');
  await search.pressSequentially('inicio de sesion');
  await page.locator('.collection h2 small').filter({ hasText: /^25$/ }).waitFor({ timeout: 3000 });
  assert.equal(await search.inputValue(), 'inicio de sesion');
  assert.equal(new URL(page.url()).searchParams.get('q'), 'inicio de sesion');
  console.log('Navigation integration checks passed.');
} finally {
  await browser.close();
}
