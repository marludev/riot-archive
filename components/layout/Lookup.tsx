import Link from 'next/link';
import { useState } from 'react';
import { ArrowRight, FileJson } from 'lucide-react';
import {
  areas,
  topics,
  num,
  normalize,
  dateText,
  type Area,
  type Report,
  type Row,
  type Source,
} from '@/lib/report';
import { routes } from '@/lib/routes';
import { Modal } from '../records/Modal';
import { Find } from '../records/Controls';
export function Lookup({
  report,
  close,

  open,
}: {
  report: Report;
  close: () => void;

  open: (i: Row | Source) => void;
}) {
  const [query, setQuery] = useState('');
  const q = normalize(query.trim());
  const links = (Object.keys(areas) as Area[]).filter((k) => !q || normalize(areas[k]).includes(q));
  const hits = q ? report.rows.filter((r) => r.search.includes(q)) : [];
  const files = q ? report.sources.filter((s) => normalize(s.path).includes(q)) : [];
  const [limit, setLimit] = useState(20);
  return (
    <Modal close={close} title="Buscar en el archivo">
      <Find
        value={query}
        set={(s) => {
          setQuery(s);
          setLimit(20);
        }}
        focus
        placeholder="Busca una sección, un archivo o un registro…"
      />
      <div className="results">
        {links.map((k) => (
          <Link key={k} href={routes[k]} onNavigate={close}>
            {areas[k]}
            <ArrowRight />
          </Link>
        ))}
        {!!files.length && <h3>Archivos · {files.length}</h3>}
        {files.slice(0, limit).map((s) => (
          <button key={s.path} onClick={() => open(s)}>
            <FileJson />
            {s.path}
          </button>
        ))}
        {!!hits.length && <h3>Registros · {num(hits.length)}</h3>}
        {hits.slice(0, limit).map((r) => (
          <button key={r.source.path + r.index} onClick={() => open(r)}>
            <div>
              {r.title}
              <small>
                {topics[r.topic]} · {r.subtitle}
              </small>
            </div>
            <time>{dateText(r.date)}</time>
          </button>
        ))}
        {Math.max(files.length, hits.length) > limit && (
          <button className="link" onClick={() => setLimit(limit + 50)}>
            Mostrar más
          </button>
        )}
        {!(links.length + files.length + hits.length) && (
          <div className="empty">Sin coincidencias. Prueba con otro término.</div>
        )}
      </div>
    </Modal>
  );
}
