'use client';
import { usePathname } from 'next/navigation';
import { useEffect, useState, type ReactNode } from 'react';
import { PanelLeft, EyeOff, Eye, Search, Menu } from 'lucide-react';
import { areas } from '@/lib/report';
import { areaForPath } from '@/lib/routes';
import { useReport } from '../ReportProvider';
import { Lookup } from './Lookup';
import { Sidebar } from './Sidebar';

export function Shell({ children }: { children: ReactNode }) {
  const { report, privateMode, togglePrivacy, open, detailOpen } = useReport();
  const area = areaForPath(usePathname());
  const [lookup, setLookup] = useState(false);
  const [collapsed, setCollapsed] = useState(false),
    [mobile, setMobile] = useState(false);
  useEffect(() => {
    function key(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        if (detailOpen) return;
        setMobile(false);
        setLookup((v) => !v);
      }
      if (e.key === 'Escape') setMobile(false);
    }
    function closeMenus() {
      setLookup(false);
      setMobile(false);
    }
    window.addEventListener('popstate', closeMenus);
    window.addEventListener('keydown', key);
    return () => {
      window.removeEventListener('popstate', closeMenus);
      window.removeEventListener('keydown', key);
    };
  }, [detailOpen]);

  if (!area) return children;
  return (
    <div className={'shell' + (collapsed ? ' collapsed' : '') + (mobile ? ' mobile' : '')}>
      {mobile && (
        <button aria-label="Cerrar menú" className="backdrop" onClick={() => setMobile(false)} />
      )}

      <Sidebar area={area} close={() => setMobile(false)} />
      <main>
        <header>
          <button
            className="icon desktopOnly"
            aria-label="Alternar barra lateral"
            onClick={() => setCollapsed(!collapsed)}
          >
            <PanelLeft />
          </button>
          <button className="icon mobileOnly" aria-label="Abrir menú" onClick={() => setMobile(true)}>
            <Menu />
          </button>
          <b />
          {areas[area]}
          <button
            className="searchBtn"
            aria-label="Buscar en el archivo"
            onClick={() => setLookup(true)}
          >
            <Search />
            <span>Buscar en el archivo...</span>
            <kbd>⌘ K</kbd>
          </button>
          <button
            className={'privacy' + (privateMode ? ' locked' : '')}
            aria-pressed={privateMode}
            aria-label="Modo privado"
            title={privateMode ? 'Mostrar información sensible' : 'Ocultar información sensible'}
            onClick={togglePrivacy}
          >
            {privateMode ? <EyeOff /> : <Eye />}
            <span>{privateMode ? 'Modo privado' : 'Datos visibles'}</span>
          </button>
        </header>

        <div className="content">{children}</div>
      </main>
      {lookup && !detailOpen && <Lookup report={report} close={() => setLookup(false)} open={open} />}
    </div>
  );
}
