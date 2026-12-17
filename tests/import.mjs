import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { TextReader, Uint8ArrayWriter, ZipWriter } from '@zip.js/zip.js';

const baseURL = process.env.BASE_URL ?? 'http://127.0.0.1:3000';
async function makeZip() {
  const writer = new ZipWriter(new Uint8ArrayWriter());
  await writer.add(
    'Demo/riotAccount/account_info.json',
    new TextReader(JSON.stringify({ game_name: 'Nuevo', tagline: 'TEST' })),
  );
  await writer.add(
    'Demo/riotAccount/atlas_login_event_uc.json',
    new TextReader(
      JSON.stringify([
        {
          event_time_utc: '2025-06-01T12:00:00Z',
          event_type: 'Login',
          product: 'League/TFT PC',
        },
      ]),
    ),
  );
  return writer.close();
}

const browser = await chromium.launch({ channel: 'chrome', headless: true });
try {
  const page = await browser.newPage();

  const serverRequests = [];
  page.on('request', (request) => {
    serverRequests.push({
      url: request.url(),
      method: request.method(),
      body: request.postData() ?? '',
    });
  });
  async function expectImportOnly() {
    await page.getByRole('heading', { name: 'Abre tu reporte de Riot' }).waitFor();
    assert.equal(
      await page.locator('.shell,nav,header,aside,.dashboard,.collection,.stats,.account').count(),
      0,
    );
  }
  page.setDefaultTimeout(7000);
  for (const path of [
    '/',
    '/cuenta',
    '/accesos',
    '/compras',
    '/chats',
    '/reportes',
    '/soporte',
    '/juegos/league-of-legends',
    '/juegos/valorant',
    '/explorador',
    '/importar',
  ]) {
    await page.goto(new URL(path, baseURL).href);
    await expectImportOnly();
  }
  await page.keyboard.press('Control+k');
  assert.equal(await page.locator('dialog').count(), 0);
  const zipInput = page.locator('input[type="file"][accept*=".zip"]');
  await zipInput.waitFor({ state: 'attached' });
  await zipInput.setInputFiles({
    name: 'invalido.zip',
    mimeType: 'application/zip',
    buffer: Buffer.from('esto no es un ZIP'),
  });
  await page.getByRole('alert').waitFor();
  await expectImportOnly();

  const zip = await makeZip();
  await zipInput.setInputFiles({
    name: 'riot-demo.zip',
    mimeType: 'application/zip',
    buffer: Buffer.from(zip),
  });
  await page.waitForURL((url) => url.pathname === '/');
  await page.locator('.riotid h1').waitFor();
  assert.equal(await page.locator('.riotid h1').textContent(), 'Nuevo');
  await page.locator('.metrics').getByText('Inicios de sesión').waitFor();
  assert.equal(
    await page
      .locator('.metric')
      .filter({ hasText: 'Inicios de sesión' })
      .locator('strong')
      .textContent(),
    '1',
    'the imported ZIP should populate the dashboard metrics',
  );

  await page.locator('nav').getByRole('link', { name: 'Accesos' }).click();
  await page.waitForURL((url) => url.pathname === '/accesos');
  await page.locator('.collection').waitFor();
  await page.reload();
  await expectImportOnly();
  assert.equal(
    serverRequests.some((r) => r.url.includes('/api/report')),
    false,
  );
  const oldEndpoint = await page.request.get(new URL('/api/report', baseURL).href, {
    headers: { 'x-riot-local': '1' },
  });
  assert.equal(oldEndpoint.status(), 404);
  assert.ok(
    serverRequests.every((request) => request.method !== 'POST'),
    'the ZIP should be processed locally without a POST upload',
  );
  assert.ok(
    serverRequests.every((request) => !/riot-demo\.zip|invalido\.zip/.test(request.body)),
    'no request body should contain either selected ZIP filename',
  );
  console.log('Import integration checks passed.');
} finally {
  await browser.close();
}
