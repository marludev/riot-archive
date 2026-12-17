'use client';
import { useSearchParams } from 'next/navigation';

type Key = 'anio' | 'producto' | 'tipo' | 'orden' | 'pagina' | 'q';

export function useFilters() {
  const params = useSearchParams();
  function read(key: Key, allowed?: string[]) {
    const value = params.get(key) ?? '';
    return !allowed || allowed.includes(value) ? value : '';
  }

  // Filter the in-memory export without fetching the route again.
  function change(key: Key, value: string) {
    const url = new URL(window.location.href);
    if (key !== 'pagina') url.searchParams.delete('pagina');
    if (value) url.searchParams.set(key, value);
    else url.searchParams.delete(key);
    if (url.href === window.location.href) return;
    if (key === 'q') window.history.replaceState(null, '', url);
    else window.history.pushState(null, '', url);
  }
  return { params, read, change };
}
