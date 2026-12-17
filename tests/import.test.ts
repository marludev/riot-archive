import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ZipWriter, Uint8ArrayWriter, TextReader } from '@zip.js/zip.js';
import { readZip, PasswordRequired, ImportError } from '../lib/importReport';

const profile = 'riotAccount/account_info.json';
const info = JSON.stringify({ game_name: 'Demo', tagline: 'TEST' });
async function makeZip(entries: Record<string, string>, password?: string) {
  const writer = new ZipWriter(new Uint8ArrayWriter(), { useWebWorkers: false, password });
  for (const [path, text] of Object.entries(entries)) await writer.add(path, new TextReader(text));
  return new File([await writer.close()], 'export.ZIP');
}
const load = (file: File, password = '') =>
  readZip(file, password, () => {}, new AbortController().signal);

test('Reconoce la raíz de Riot y descarta metadatos de macOS y archivos ajenos', async () => {
  const report = await load(
    await makeZip({
      ['raiz/reporte/' + profile]: info,
      'raiz/reporte/leagueoflegends/chat_logs_v2_uc/successes/1.json': '{"chat_logs":{},"game_id":1}',
      'raiz/reporte/readme.csv': 'texto',
      'raiz/reporte/.DS_Store': 'no',
      'raiz/reporte/._datos.json': 'no',
      ['__MACOSX/' + profile]: 'no',
      'otro.json': 'no',
    }),
  );
  assert.equal(report.sources.length, 3);
  assert.equal(report.groups.chats.length, 1);
  assert.equal(report.groups.profile[0].source.path, profile);
});
test('Permite reintentar la contraseña de un ZIP protegido', async () => {
  const zip = await makeZip({ [profile]: info }, 'clave-de-prueba');
  await assert.rejects(load(zip), PasswordRequired);
  await assert.rejects(load(zip, 'clave-incorrecta'), PasswordRequired);
  assert.equal((await load(zip, 'clave-de-prueba')).profile.game_name, 'Demo');
});
test('Rechaza ZIP dañados, datos inválidos y cuentas mezcladas', async () => {
  await assert.rejects(load(new File(['no'], 'archivo.zip')), ImportError);
  const invalid: Record<string, string>[] = [
    { [profile]: '{' },
    { [profile]: '{}' },
    { 'solo.csv': 'test' },
    { [profile]: info, ['otro/' + profile]: info },
  ];
  for (const entries of invalid) {
    await assert.rejects(load(await makeZip(entries)), ImportError);
  }
});
test('Cancelar detiene la lectura sin devolver un reporte parcial', async () => {
  const zip = await makeZip({ [profile]: info, 'readme.csv': 'texto' });
  const controller = new AbortController();
  await assert.rejects(
    readZip(
      zip,
      '',
      (done) => {
        if (done === 1) controller.abort();
      },
      controller.signal,
    ),
    { name: 'AbortError' },
  );
});
