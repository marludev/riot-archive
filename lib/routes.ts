import { tabs, type Area, type Topic } from './report';

export const routes = {
  home: '/',
  profile: '/cuenta',
  access: '/accesos',
  payments: '/compras',
  chats: '/chats',
  safety: '/reportes',
  support: '/soporte',
  league: '/juegos/league-of-legends',
  valorant: '/juegos/valorant',
  files: '/explorador',
  upload: '/importar',
} satisfies Record<Area, string>;

export type Section = keyof typeof tabs;

export function areaForPath(path: string) {
  return (Object.keys(routes) as Area[]).find((key) => routes[key] === path);
}

export function sectionHref(area: Section, topic: Topic) {
  return routes[area] + (tabs[area][0] === topic ? '' : '?vista=' + topic);
}

export function activeTopic(area: Section, value: string | null) {
  return tabs[area].find((topic) => topic === value) ?? tabs[area][0];
}

export function pageIndex(raw: string | null, total: number, size: number) {
  const number = Number(raw);
  if (!Number.isSafeInteger(number) || number < 1) return 0;
  return Math.min(number - 1, Math.max(0, Math.ceil(total / size) - 1));
}
