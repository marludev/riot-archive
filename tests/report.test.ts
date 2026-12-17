import { test } from 'node:test';
import assert from 'node:assert/strict';
import { messages, parse, paymentTotals, family } from '../lib/report';
const file = (path: string, data: unknown) => ({ path, content: JSON.stringify(data) });
const account = file('riotAccount/account_info.json', { game_name: 'Demo', tagline: 'TEST' });

test('Preserva archivos vacíos, chats y tickets sin confundir partidas con mensajes', () => {
  const result = parse([
    account,
    file('wildrift/empty.json', []),
    file('leagueoflegends/chat_logs_v2_uc/successes/123.json', {
      match_date_utc: '2025-04-11',
      chat_logs: { pre_game: [], in_game: [{ chat: 'gg' }, { chat: 'hola' }], post_game: [] },
    }),
    file('zendesk/zendesk_tickets.json', {
      '111': { ticket_id: '111', comments: [], create_datetime: '2016-05-01 15:44:34' },
    }),
  ]);
  assert.equal(result.groups.chats.length, 1);
  assert.equal(messages(result.groups.chats[0].data).length, 2);
  assert.equal(result.sources[1].count, 0);
  assert.equal(result.groups.support.length, 1);
  assert.equal(result.first, '2016-05-01 15:44:34');
  assert.equal(result.last, '2025-04-11');
});
test('Separa divisas y convierte centésimas de VALORANT', () => {
  const r = parse([
    account,
    file('leagueoflegends/rp_purchase_history_uc.json', [
      { currency_type: 'USD', amount: '10.99' },
      { currency_type: 'MXN', amount: '100' },
    ]),
    file('valorant/valorant_payment_event_uc.json', [
      { currency_code: 'USD', real_currency_paid_x100: 799 },
    ]),
  ]);
  assert.deepEqual(paymentTotals([...r.groups.rp, ...r.groups.vp]), ['18,98 USD', '100,00 MXN']);
});
test('Distingue el inicio de sesión de conexiones y desconexiones', () => {
  const { groups } = parse([
    account,
    file('riotAccount/atlas_login_event_uc.json', [
      { event_type: 'Login', product: 'lol' },
      { event_type: 'Connected', product: 'VALORANT' },
      { event_type: 'Disconnect', product: 'riot_client' },
    ]),
  ]);
  assert.equal(groups.access.filter((r) => r.title === 'Inicio de sesión').length, 1);
  assert.deepEqual(groups.access.map(family), ['League / TFT', 'VALORANT', 'Cliente de Riot']);
});
