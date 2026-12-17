import { useOptimistic, startTransition } from 'react';
import { Search, ChevronLeft, ChevronRight, ChevronDown } from 'lucide-react';
import { num } from '@/lib/report';
export function Pager({
  total,
  size,
  page,
  change,
}: {
  total: number;
  size: number;
  page: number;
  change: (n: number) => void;
}) {
  const pages = Math.ceil(total / size);
  return (
    <div className="pager">
      <span>
        {num(page * size + 1)}–{num(Math.min(total, (page + 1) * size))} de {num(total)}
      </span>
      <button
        className="control"
        aria-label="Página anterior"
        disabled={!page}
        onClick={() => change(page - 1)}
      >
        <ChevronLeft />
      </button>
      <select aria-label="Página" value={page} onChange={(e) => change(+e.target.value)}>
        {Array.from({ length: pages }, (_, i) => (
          <option key={i} value={i}>
            {i + 1} / {pages}
          </option>
        ))}
      </select>
      <button
        className="control"
        aria-label="Página siguiente"
        disabled={page >= pages - 1}
        onClick={() => change(page + 1)}
      >
        <ChevronRight />
      </button>
    </div>
  );
}
export function Find({
  value,
  set,
  placeholder = 'Buscar en estos registros…',
  focus = false,
}: {
  value: string;
  set: (v: string) => void;
  placeholder?: string;
  focus?: boolean;
}) {
  return (
    <div className="find">
      <Search />
      <input
        type="search"
        value={value}
        autoFocus={focus}
        aria-label={placeholder}
        placeholder={placeholder}
        onChange={(e) => set(e.target.value)}
      />
    </div>
  );
}
export function Filter({
  options,
  value,
  onChange,
  title,
}: {
  options: string[];
  value: string;
  onChange: (v: string) => void;
  title: string;
}) {
  return (
    <div className="select">
      <select value={value} aria-label={title} onChange={(e) => onChange(e.target.value)}>
        <option value="">{title}</option>
        {options.map((o) => (
          <option key={o}>{o}</option>
        ))}
      </select>
      <ChevronDown />
    </div>
  );
}

// Next updates useSearchParams in a transition. Keep the input in sync with
// every keystroke while the filtered list catches up.
export function FilterSearch({
  query,
  change,
  placeholder,
}: {
  query: string;
  change: (key: 'q', value: string) => void;
  placeholder?: string;
}) {
  const [draft, setDraft] = useOptimistic(query);
  return (
    <Find
      placeholder={placeholder}
      value={draft}
      set={(text) =>
        startTransition(() => {
          setDraft(text);
          change('q', text);
        })
      }
    />
  );
}
