import { useState } from 'react';
import { Activity, ChevronDown } from 'lucide-react';
import { type Row, num } from '@/lib/report';
import { useFilters } from '../useFilters';
import { curve } from './curve';
const months = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic'];
export function Timeline({ rows }: { rows: Row[] }) {
  const { read, change } = useFilters();
  const [active, setActive] = useState<number | null>(null);
  const years = [...new Set(rows.map((r) => r.date.slice(0, 4)))].sort();
  const year = read('anio', years);
  const labels = year ? months : years;
  const values = labels.map(() => 0);
  for (const row of rows) {
    if (year && !row.date.startsWith(year)) continue;
    const idx = year ? +row.date.slice(5, 7) - 1 : years.indexOf(row.date.slice(0, 4));
    values[idx]++;
  }
  const peak = Math.max(...values, 1);
  const base = Math.pow(10, Math.floor(Math.log10(peak / 4)));
  const step = Math.max(1, Math.ceil(peak / 4 / base) * base);
  const limit = step * 4;
  const d = curve(values, 600, 180, limit);
  return (
    <section className="card graph">
      <div className="cardHead">
        <h2>
          <Activity />
          Actividad de la cuenta
        </h2>
        <div className="select">
          <select
            aria-label="Periodo de actividad"
            value={year}
            onChange={(e) => {
              change('anio', e.target.value);
              setActive(null);
            }}
          >
            <option value="">Todo el historial</option>
            {years.toReversed().map((y) => (
              <option key={y}>{y}</option>
            ))}
          </select>
          <ChevronDown />
        </div>
      </div>
      <div className="legend">
        <i />
        Eventos de acceso {year ? 'por mes' : 'por año'}
      </div>
      {!rows.length ? (
        <p>Sin actividad</p>
      ) : (
        <div className="plot" onPointerLeave={() => setActive(null)}>
          {[4, 3, 2, 1, 0].map((n) => (
            <div key={n} className="tick" style={{ top: (4 - n) * 25 + '%' }}>
              <span>{num(n * step)}</span>
            </div>
          ))}
          <svg viewBox="0 0 600 180" preserveAspectRatio="none" aria-hidden>
            <defs>
              <linearGradient id="area" x1="0" x2="0" y1="0" y2="1">
                <stop stopColor="var(--red)" stopOpacity=".36" />
                <stop offset="1" stopColor="var(--red)" stopOpacity=".012" />
              </linearGradient>
            </defs>
            <path d={d + ' L600 180 H0Z'} fill="url(#area)" />
            <path
              d={d}
              vectorEffect="non-scaling-stroke"
              fill="none"
              stroke="var(--red)"
              strokeWidth="2.6"
            />
          </svg>
          {labels.map((l, i) => (
            <button
              key={l}
              aria-label={l + ' · ' + num(values[i]) + ' eventos'}
              className={'pt ' + (active === i ? 'on' : '')}
              onPointerEnter={() => setActive(i)}
              onFocus={() => setActive(i)}
              onBlur={() => setActive(null)}
              onClick={() => setActive(i)}
              style={{
                width: 100 / Math.max(labels.length - 1, 1) + '%',
                left: (i * 100) / Math.max(labels.length - 1, 1) + '%',
              }}
            >
              <i style={{ bottom: (values[i] / limit) * 100 + '%' }} />
              {active === i && (
                <b style={{ bottom: (values[i] / limit) * 100 + '%' }}>
                  {l} · {num(values[i])}
                </b>
              )}
              <span>{l}</span>
            </button>
          ))}
        </div>
      )}
    </section>
  );
}
