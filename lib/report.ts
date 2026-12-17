export type FileData = { path: string; content: string };
export const areas = {
  home: 'Resumen',
  profile: 'Mi cuenta',
  access: 'Accesos',
  payments: 'Compras',
  chats: 'Chats',
  safety: 'Reportes y sanciones',
  support: 'Soporte',
  league: 'League of Legends',
  valorant: 'VALORANT',
  files: 'Explorador',
  upload: 'Importar reporte',
};
export type Area = keyof typeof areas;
export const topics = {
  profile: 'Cuenta de Riot',
  summoner: 'Invocador',
  clash: 'Clash',
  audit: 'Cambios de cuenta',
  access: 'Eventos de acceso',
  rp: 'Pagos de RP',
  vp: 'Pagos de VP',
  store: 'Tienda de LoL',
  items: 'Tienda de VALORANT',
  matches: 'Partidas de VALORANT',
  chats: 'Chats de LoL',
  reports: 'Reportes',
  sanctions: 'Sanciones',
  support: 'Tickets de soporte',
  other: 'Otros archivos',
};
export type Topic = keyof typeof topics;
export const tabs: Record<Exclude<Area, 'home' | 'files' | 'upload'>, Topic[]> = {
  profile: ['profile', 'summoner', 'clash', 'audit'],
  access: ['access'],
  payments: ['rp', 'vp', 'store', 'items'],
  chats: ['chats'],
  safety: ['reports', 'sanctions'],
  support: ['support'],
  league: ['store', 'rp', 'chats', 'reports', 'sanctions', 'summoner', 'clash'],
  valorant: ['matches', 'items', 'vp', 'reports'],
};
const products: Record<string, string> = {
  leagueoflegends: 'League of Legends',
  league: 'League of Legends',
  riotAccount: 'Cuenta de Riot',
  valorant: 'VALORANT',
  wildrift: 'Wild Rift',
  teamfighttactics: 'Teamfight Tactics',
  legendsofruneterra: 'Legends of Runeterra',
  penalties: 'Sanciones',
  zendesk: 'Soporte',
  alphi: 'Alphi',
};
export function product(path: string) {
  const folder = path.split('/')[0];
  return products[folder] || (path.includes('/') ? folder : 'General');
}
function classify(path: string): Topic {
  if (path.includes('/chat_logs_v2_uc/')) return 'chats';
  if (path.endsWith('grouped_reports.json')) return 'reports';
  const filenames: Record<string, Topic> = {
    'account_info.json': 'profile',
    'summoner.json': 'summoner',
    'clash.json': 'clash',
    'account_audit_events_v1_uc.json': 'audit',
    'account_audit_events_v2_uc.json': 'audit',
    'atlas_login_event_uc.json': 'access',
    'rp_purchase_history_uc.json': 'rp',
    'store_transactions_uc.json': 'store',
    'valorant_match_history_uc.json': 'matches',
    'valorant_payment_event_uc.json': 'vp',
    'valorant_purchase_event_uc.json': 'items',
    'penalty_history.json': 'sanctions',
    'zendesk_tickets.json': 'support',
  };
  return filenames[path.split('/').pop()!] ?? 'other';
}
export type Value = string | number | boolean | null | Value[] | Fields;
export interface Fields {
  [key: string]: Value;
}
export type Source = FileData & { topic: Topic; parsed: Value; count: number };
export type Row = {
  source: Source;
  topic: Topic;
  data: Fields;
  date: string;
  title: string;
  subtitle: string;
  detail: string;
  search: string;
  index: number;
};
export type Report = ReturnType<typeof parse>;
export const num = (v: number) => new Intl.NumberFormat('es-VE', { useGrouping: true }).format(v);
export function dateText(s: string, time = false) {
  if (!s) return 'Sin fecha';
  const d = new Date(s.slice(0, 10) + 'T00:00:00Z');
  if (isNaN(d.valueOf())) return s;
  const str = d
    .toLocaleDateString('es-VE', { year: 'numeric', month: 'short', day: 'numeric', timeZone: 'UTC' })
    .replaceAll(' de ', ' ')
    .replace('.', '');
  return str + (time && s.length > 10 ? ' · ' + s.slice(11, 16) : '');
}
const names: Record<string, string> = {
  Login: 'Inicio de sesión',
  Authentication: 'Autenticación',
  Connected: 'Conexión',
  Disconnect: 'Desconexión',
  'Logout User': 'Cierre de sesión del usuario',
  Logout: 'Cierre de sesión',
  'Logout Deadpool': 'Cierre de sesión (Deadpool)',
  'Session Expired': 'Sesión expirada',
  Closed: 'Sesión cerrada',
  Purged: 'Sesión eliminada',
  Refresh: 'Actualización de sesión',
  'Logout Kick': 'Cierre forzado',
  'Login Kick': 'Inicio de sesión forzado',
  Expired: 'Sesión caducada',
  Replace: 'Reemplazo de sesión',
  'Max Sessions Exceeded': 'Límite de sesiones',
  riot_client: 'Cliente de Riot',
  'League/TFT PC': 'League / TFT PC',
  lol: 'League of Legends',
  PURCHASE: 'Compra',
  PURCHASE_BUNDLE_ITEM: 'Artículo de paquete',
  PROMO_REDEMPTION: 'Canje de promoción',
  MYSTERY_PURCHASE: 'Compra misteriosa',
  USER_PURCHASED_RP: 'Recarga de RP',
  REFUND: 'Reembolso',
  LEAVER_BUSTER: 'Abandono de partida',
  HONOR_RESTRICTION: 'Restricción de honor',
  DISRUPTIVE_COMMUNICATION: 'Comunicación inapropiada',
  LAPSED: 'Expirada',
  Win: 'Victoria',
  Loss: 'Derrota',
  paypalrest: 'PayPal',
  paypal: 'PayPal',
  PERK: 'Beneficio',
  ITEM_TRANSFER_SENT: 'Artículo enviado',
  ITEM_TRANSFER_RECEIVED: 'Artículo recibido',
  PURCHASED_MYSTERY_GIFT: 'Regalo misterioso',
  RP_TRANSFER_RECEIVED: 'RP recibidos',
  PURCHASED_GIFT: 'Compra de regalo',
  CSR_CREDIT: 'Crédito de soporte',
  COMMUNITY_REDEMPTION: 'Canje de la comunidad',
  LEAGUE_OF_LEGENDS: 'League of Legends',
  AUTH_FACTOR_CHANGE: 'Cambio de factor de autenticación',
  PASSWORD_CHANGE: 'Cambio de contraseña',
  PASSWORD_RESET: 'Restablecimiento de contraseña',
  FEDERATED_IDENTITY_CREATED: 'Cuenta externa conectada',
  LINKED_IDENTITY_CREATED: 'Cuenta vinculada',
  SEND_PASSCODE: 'Código de acceso enviado',
  EMAIL_VALIDATION_REQUESTED: 'Verificación de correo solicitada',
  SEND_VALIDATION_EMAIL: 'Correo de verificación enviado',
  closed: 'Cerrado',
  solved: 'Resuelto',
  open: 'Abierto',
  EMAIL: 'Correo electrónico',
  DEVICE_TRUST: 'Dispositivo de confianza',
  USER_FIELD_CHANGED: 'Cambio de datos',
  PASSWORD_CHANGED: 'Contraseña modificada',
  LEAVER_PENALTY: 'Sanción por abandono',
};
export const friendly = (v: Value) =>
  names[String(v)] || String(v ?? 'Sin especificar').replaceAll('_', ' ');
export const normalize = (s: string) =>
  s
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();
export function sum(v: Value) {
  return Object.values((v || {}) as Fields).reduce<number>((a, x) => a + Number(x), 0);
}
export function messages(d: Fields) {
  return Object.values((d.chat_logs || {}) as Fields).flatMap((v) =>
    Array.isArray(v) ? (v as Fields[]) : [],
  );
}
export const money = (value: number, currency: Value) =>
  value.toLocaleString('es-VE', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + ' ' + currency;
export function payment(d: Fields) {
  return {
    value: d.amount != null ? Number(d.amount) : Number(d.real_currency_paid_x100) / 100,
    currency: String(d.currency_type ?? d.currency_code),
  };
}
function columns(t: Topic, d: Fields, path: string): string[] {
  switch (t) {
    case 'access':
      return [friendly(d.event_type), friendly(d.product), ''];
    case 'audit':
      return [friendly(d.event_type ?? d.action), 'Cuenta de Riot', ''];
    case 'profile':
      return [d.game_name + '#' + d.tagline, 'Riot ID', ''];
    case 'summoner':
      return [String(d.riot_id), 'Invocador', String(d.lol_platform)];
    case 'clash':
      return ['Verificación de Clash', 'Teléfono', ''];
    case 'rp':
    case 'vp': {
      const { value, currency } = payment(d);
      return [
        t === 'rp' ? 'Recarga de RP' : 'Recarga de ' + d.game_currency_granted + ' VP',
        friendly(d.payment_type ?? d.payment_method),
        money(value, currency),
      ];
    }
    case 'store':
      return [
        friendly(d.type),
        'Artículo ' + (d.item_id ?? '—'),
        [d.rp_delta ? num(+d.rp_delta) + ' RP' : '', d.ip_delta ? num(+d.ip_delta) + ' PI' : '']
          .filter(Boolean)
          .join(' · ') || '—',
      ];
    case 'items':
      return [
        String(d.item_name),
        String(d.transaction_source),
        d.spent_currency_amount ? d.spent_currency_amount + ' ' + d.spent_currency_name : '—',
      ];
    case 'matches':
      return [String(d.game_type), String(d.game_mode), friendly(d.game_outcome)];
    case 'reports':
      return [product(path), sum(d.reports_made) + ' enviados', sum(d.reports_received) + ' recibidos'];
    case 'chats':
      return ['Partida #' + d.game_id, String(d.platform_id), messages(d).length + ' mensajes'];
    case 'support':
      return [
        'Ticket #' + d.ticket_id,
        (d.comments as Value[]).length + ' comentarios',
        friendly(d.status),
      ];
    case 'sanctions':
      return [friendly(d.restriction_reason), friendly(d.scope), friendly(d.status)];
    default:
      return [path.split('/').pop()!, product(path), ''];
  }
}
export function parse(files: FileData[]) {
  const rows: Row[] = [];
  const sources = files.map((file) => {
    const topic = classify(file.path);
    const parsed: Value = file.path.toLowerCase().endsWith('.json')
      ? JSON.parse(file.content.replace(/^\uFEFF/, ''))
      : file.content;
    const entries = Array.isArray(parsed)
      ? parsed
      : topic === 'support'
        ? Object.values(parsed as Fields)
        : [parsed];
    const source: Source = { ...file, topic, parsed, count: entries.length };
    entries.forEach((entry, index) => {
      const data = entry && typeof entry === 'object' && !Array.isArray(entry) ? entry : { text: entry };
      const date = String(
        data.event_time_utc ??
          data.event_date ??
          data.created ??
          data.game_start_time_utc ??
          data.purchase_date ??
          data.payment_time_utc ??
          data.match_date_utc ??
          data.create_datetime ??
          data.date_issued ??
          '',
      )
        .replace('T', ' ')
        .slice(0, 19);
      const [title, subtitle, detail] = columns(topic, data, file.path);
      const search = normalize([title, subtitle, detail, topics[topic], JSON.stringify(data)].join(' '));
      rows.push({ data, date, source, index, topic, title, subtitle, detail, search });
    });
    return source;
  });
  rows.sort((a, b) => (a.date === b.date ? 0 : a.date > b.date ? -1 : 1));
  const groups = Object.fromEntries(
    Object.keys(topics).map((t) => [t, rows.filter((r) => r.topic === t)]),
  ) as Record<Topic, Row[]>;
  const profile = groups.profile[0]?.data;
  if (!profile) throw new Error('No se encontró el perfil de Riot');
  const first = rows.findLast((r) => r.date)?.date ?? '';
  const last = rows[0]?.date ?? '';
  return { rows, groups, sources, profile, first, last };
}
export function paymentTotals(rows: Row[]) {
  const totals: Record<string, number> = {};
  for (const row of rows) {
    const { currency, value } = payment(row.data);
    totals[currency] = (totals[currency] ?? 0) + Math.round(value * 100);
  }
  return Object.entries(totals).map(([currency, total]) => money(total / 100, currency));
}
export function family(r: Row) {
  const p = r.data.product;
  if (p === 'League/TFT PC' || p === 'lol' || p === 'TFT') return 'League / TFT';
  if (p === 'VALORANT') return 'VALORANT';
  return p === 'riot_client' ? 'Cliente de Riot' : 'Otros';
}
