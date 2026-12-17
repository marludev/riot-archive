'use client';
import Link from 'next/link';
import { routes } from '@/lib/routes';
import { FileStack, FileJson, FileText, ChevronRight } from 'lucide-react';
import { product, normalize, num } from '@/lib/report';
import { useReport } from '@/components/ReportProvider';
import { useFilters } from '@/components/useFilters';
import { FilterSearch, Filter } from '@/components/records/Controls';

export default function Explorer() {
  const { report, open } = useReport();
  const { read, change } = useFilters();
  const products = [...new Set(report.sources.map((s) => product(s.path)))].sort();
  const q = read('q'),
    group = read('producto', products);
  const list = report.sources.filter(
    (s) => (!group || product(s.path) === group) && normalize(s.path).includes(normalize(q)),
  );
  return (
    <section className="card collection">
      <div className="cardHead">
        <h2>
          Archivos del reporte <small>{num(list.length)}</small>
        </h2>
        <Link className="link" href={routes.upload}>
          <FileStack />
          Importar reporte
        </Link>
      </div>
      <div className="filters">
        <FilterSearch query={q} change={change} placeholder="Buscar por nombre de archivo…" />
        <Filter
          title="Todos los productos"
          options={products}
          value={group}
          onChange={(v) => change('producto', v)}
        />
      </div>
      {list.map((s) => (
        <button className="file" key={s.path} onClick={() => open(s)}>
          {s.path.endsWith('csv') ? <FileText /> : <FileJson />}
          <span>{s.path}</span>
          <b>{s.count ? num(s.count) : 'Vacío'}</b>
          <ChevronRight />
        </button>
      ))}
      {!list.length && <div className="empty">No hay archivos con estos filtros.</div>}
    </section>
  );
}
