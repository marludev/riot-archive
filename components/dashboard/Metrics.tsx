import Link from 'next/link';
import { routes, sectionHref } from '@/lib/routes';
import { type CSSProperties, useMemo } from 'react';
import { LogIn, Crosshair, ShoppingBag, MessagesSquare } from 'lucide-react';
import { type Report, messages, num } from '@/lib/report';
import { curve } from './curve';
function Spark({ dates, id }: { dates: string[]; id: string }) {
  const values = Array<number>(22).fill(0);
  const times = dates.map((s) => Date.parse(s.slice(0, 10))).filter(Number.isFinite);
  const low = times.reduce((a, b) => Math.min(a, b), Infinity),
    high = times.reduce((a, b) => Math.max(a, b), -Infinity);
  for (const t of times) values[Math.floor(((t - low) * 21) / (high - low || 1))]++;
  const d = curve(values, 100, 32, Math.max(1, ...values));
  return (
    <svg className="spark" aria-hidden viewBox="0 -2 100 42" preserveAspectRatio="none">
      <defs>
        <linearGradient id={id} x1="0" x2="0" y1="0" y2="1">
          <stop stopColor="currentColor" stopOpacity=".29" />
          <stop offset="1" stopColor="currentColor" stopOpacity="0" />
        </linearGradient>
      </defs>
      <path d={d + ' L100 40 H0Z'} fill={'url(#' + id + ')'} />
      <path
        d={d}
        fill="none"
        stroke="currentColor"
        strokeWidth="1.65"
        vectorEffect="non-scaling-stroke"
      />
    </svg>
  );
}
export function Metrics({ report }: { report: Report }) {
  const cards = useMemo(() => {
    const { access, matches, store, chats } = report.groups;
    return [
      {
        name: 'Inicios de sesión',
        icon: LogIn,
        color: 'var(--red)',
        dates: access.filter((x) => x.data.event_type === 'Login').map((x) => x.date),
        href: { pathname: routes.access, query: { tipo: 'Inicio de sesión' } },
      },
      {
        name: 'Partidas VALORANT',
        icon: Crosshair,
        color: '#ac8aff',
        dates: matches.map((x) => x.date),
        href: routes.valorant,
      },
      {
        name: 'Transacciones de LoL',
        icon: ShoppingBag,
        color: '#f5bd60',
        dates: store.map((x) => x.date),
        href: sectionHref('payments', 'store'),
      },
      {
        name: 'Mensajes de chat',
        icon: MessagesSquare,
        color: '#46d5be',
        dates: chats.flatMap((x) => messages(x.data).map(() => x.date)),
        href: routes.chats,
      },
    ];
  }, [report]);
  return (
    <section className="metrics">
      {cards.map(({ name, icon: Icon, color, dates, href }, i) => (
        <Link
          key={name}
          className="card metric"
          style={{ '--accent': color } as CSSProperties}
          href={href}
        >
          <span>
            <i>
              <Icon />
            </i>
            {name}
          </span>
          <strong>{num(dates.length)}</strong>
          <Spark dates={dates} id={'spark' + i} />
        </Link>
      ))}
    </section>
  );
}
