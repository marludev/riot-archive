import Link from 'next/link';
import { routes } from '@/lib/routes';
import { useState } from 'react';
import { ChartPie, ChevronRight } from 'lucide-react';
import { type Row, family, num } from '@/lib/report';
const colors = ['#ff4b5d', '#a68afc', '#53cfbf', '#edb965'];
export function Breakdown({ rows }: { rows: Row[] }) {
  const [active, setActive] = useState(-1);
  let offset = 0;
  const groups = ['League / TFT', 'VALORANT', 'Cliente de Riot', 'Otros'].map((name, i) => {
    const n = rows.filter((r) => family(r) === name).length;
    const pct = (n / (rows.length || 1)) * 100;
    const start = offset;
    offset += pct;
    return { name, n, pct, start, color: colors[i] };
  });
  return (
    <section className="card breakdown">
      <div className="cardHead">
        <h2>
          <ChartPie />
          Actividad por producto
        </h2>
      </div>
      <div className="productBody">
        <div className="donut">
          <svg viewBox="0 0 120 120" aria-hidden>
            {groups.map(({ name, pct, start, color }, i) => (
              <circle
                key={name}
                cx="60"
                cy="60"
                r="51"
                fill="none"
                pathLength={100}
                stroke={color}
                strokeWidth={active === i ? 14 : 11}
                strokeDasharray={Math.max(0, pct - 0.55) + ' 100'}
                strokeDashoffset={-start}
                opacity={active === -1 || active === i ? 1 : 0.35}
              />
            ))}
          </svg>
          <div>
            <strong>{num(groups[active]?.n ?? rows.length)}</strong>
            <span>Eventos</span>
          </div>
        </div>
        <div className="keys">
          {groups.map(({ name, pct, color, n }, i) => (
            <Link
              key={name}
              href={{ pathname: routes.access, query: { producto: name } }}
              onPointerEnter={() => setActive(i)}
              onPointerLeave={() => setActive(-1)}
              onFocus={() => setActive(i)}
              onBlur={() => setActive(-1)}
              title={num(n) + ' eventos'}
            >
              <i style={{ background: color }} />
              {name}
              <b>{pct.toFixed(1).replace('.', ',')}%</b>
            </Link>
          ))}
        </div>
      </div>
      <Link className="footerLink" href={routes.access}>
        Ver todos los accesos <ChevronRight />
      </Link>
    </section>
  );
}
