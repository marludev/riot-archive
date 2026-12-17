'use client';
import Link from 'next/link';
import { useMemo } from 'react';
import { ChevronRight, ArrowDownUp } from 'lucide-react';
import { type Row, type Topic, tabs, topics, num, family, normalize, messages } from '@/lib/report';
import { activeTopic, pageIndex, sectionHref, type Section as SectionName } from '@/lib/routes';
import { useReport } from '../ReportProvider';
import { useFilters } from '../useFilters';
import { FieldsView } from './FieldsView';
import { FilterSearch, Filter, Pager } from './Controls';
import { Records } from './Rows';
function Summary({ values }: { values: [string, string][] }) {
  return (
    <div className="stats">
      {values.map(([k, v]) => (
        <div key={k} className="card">
          <span>{k}</span>
          <strong>{v}</strong>
        </div>
      ))}
    </div>
  );
}

export function Section({ area, stats }: { area: SectionName; stats: [string, string][] }) {
  const { report, privateMode, open } = useReport();
  const { params } = useFilters();
  const topic = activeTopic(area, params.get('vista'));
  const rows = useMemo(
    () =>
      report.groups[topic].filter(
        (r) =>
          topic !== 'reports' ||
          area === 'safety' ||
          r.source.path.startsWith(area === 'league' ? 'leagueoflegends/' : 'valorant/'),
      ),
    [report, area, topic],
  );

  const single = ['profile', 'summoner', 'clash', 'reports'].includes(topic);
  return (
    <div className="browser">
      <Summary values={stats} />
      {tabs[area].length > 1 && (
        <div className="tabs">
          {tabs[area].map((t) => (
            <Link
              key={t}
              className={topic === t ? 'active' : ''}
              aria-current={topic === t ? 'page' : undefined}
              href={sectionHref(area, t)}
              scroll={false}
            >
              {topics[t]}
            </Link>
          ))}
        </div>
      )}
      {single && !!rows.length ? (
        rows.map((r) => (
          <section key={r.source.path} className="card info">
            <div className="cardHead">
              <h2>{topic === 'reports' ? r.title : topics[topic]}</h2>
              <button className="link" onClick={() => open(r)}>
                Ver detalle <ChevronRight />
              </button>
            </div>
            <FieldsView value={r.data} hide={privateMode} />
          </section>
        ))
      ) : (
        <Collection key={topic} rows={rows} topic={topic} />
      )}
    </div>
  );
}

function Collection({ rows, topic }: { rows: Row[]; topic: Topic }) {
  const { open, privateMode } = useReport();
  const { read, change } = useFilters();
  const size = 15;
  const attr = (r: Row) =>
    topic === 'matches'
      ? r.detail
      : topic === 'chats'
        ? messages(r.data).length
          ? 'Con mensajes'
          : 'Sin mensajes'
        : r.title;
  const facets = [...new Set(rows.map(attr))].sort();
  const years = [...new Set(rows.map((r) => r.date.slice(0, 4)).filter(Boolean))];

  const products = topic === 'access' ? [...new Set(rows.map(family))] : [];
  const filterTypes = facets.length > 1 && facets.length <= 30 && topic !== 'support';
  const query = read('q'),
    year = read('anio', years),
    prod = read('producto', products),
    facet = filterTypes ? read('tipo', facets) : '';
  const reverse = read('orden') === 'asc';
  const q = normalize(query.trim());
  const selected = rows.filter(
    (r) =>
      (!q || r.search.includes(q)) &&
      (!year || r.date.startsWith(year)) &&
      (!facet || attr(r) === facet) &&
      (!prod || family(r) === prod),
  );
  if (reverse) selected.reverse();

  const page = pageIndex(read('pagina'), selected.length, size);
  return (
    <section className="card collection">
      <div className="cardHead">
        <h2>
          {topics[topic]} <small>{num(selected.length)}</small>
        </h2>
        {years.length > 0 && (
          <button
            className="link"
            onClick={() => {
              change('orden', reverse ? '' : 'asc');
            }}
          >
            <ArrowDownUp />
            {reverse ? 'Más antiguos' : 'Más recientes'}
          </button>
        )}
      </div>
      <div className="filters">
        <FilterSearch query={query} change={change} />
        {topic === 'access' && (
          <Filter
            title="Todos los productos"
            options={products}
            value={prod}
            onChange={(v) => change('producto', v)}
          />
        )}
        {filterTypes && (
          <Filter
            title={topic === 'matches' ? 'Resultados' : 'Todos los tipos'}
            options={facets}
            value={facet}
            onChange={(v) => change('tipo', v)}
          />
        )}
        {!!years.length && (
          <Filter
            title="Todos los años"
            options={years}
            value={year}
            onChange={(v) => change('anio', v)}
          />
        )}
      </div>
      <Records
        rows={selected.slice(page * size, (page + 1) * size)}
        open={open}
        privateMode={privateMode}
      />
      {!selected.length ? (
        <div className="empty">
          {rows.length
            ? 'No hay coincidencias con estos filtros.'
            : 'Riot no incluyó registros en este archivo.'}
        </div>
      ) : (
        <Pager
          total={selected.length}
          size={size}
          page={page}
          change={(n) => {
            change('pagina', n ? String(n + 1) : '');
            window.scrollTo(0, 0);
          }}
        />
      )}
    </section>
  );
}
