'use client';
import { createContext, useContext, useState, useEffect, type ReactNode } from 'react';
import { useRouter } from 'next/navigation';
import { CircleCheck } from 'lucide-react';
import { ImportPanel } from './import/ImportPanel';
import { routes } from '@/lib/routes';
import type { Report, Row, Source } from '@/lib/report';
import { Logo } from './layout/Logo';
import { Detail } from './records/Detail';

type ReportContextValue = {
  report: Report;
  privateMode: boolean;
  togglePrivacy: () => void;
  activate: (next: Report) => void;
  open: (item: Row | Source) => void;
  detailOpen: boolean;
};
const ReportContext = createContext<ReportContextValue | null>(null);
export function useReport() {
  const value = useContext(ReportContext);
  if (!value) throw new Error('Falta ReportProvider');
  return value;
}
export function ReportProvider({ children }: { children: ReactNode }) {
  const router = useRouter();
  const [privateMode, setPrivate] = useState(true);
  const [report, setReport] = useState<Report>();
  const [imported, setImported] = useState(false);
  useEffect(() => {
    if (!imported) return;
    const timer = setTimeout(() => setImported(false), 4500);
    return () => clearTimeout(timer);
  }, [imported, report]);
  const [item, setItem] = useState<Row | Source>();
  useEffect(() => {
    function closeDetail() {
      setItem(undefined);
    }
    window.addEventListener('popstate', closeDetail);
    return () => window.removeEventListener('popstate', closeDetail);
  }, []);

  function activate(next: Report) {
    setItem(undefined);
    setPrivate(true);
    setReport(next);
    setImported(true);
    // On first import, keep the requested section and its filters.
    if (window.location.pathname === routes.upload) router.replace(routes.home);
  }

  if (!report)
    return (
      <main className="welcome">
        <Logo />
        <ImportPanel onReady={activate} />
      </main>
    );

  return (
    <ReportContext.Provider
      value={{
        report,
        privateMode,
        togglePrivacy: () => setPrivate((v) => !v),
        activate,
        open: setItem,
        detailOpen: !!item,
      }}
    >
      {children}
      {imported && (
        <div role="status" className="importSuccess">
          <CircleCheck />
          Reporte importado · {report.sources.length}{' '}
          {report.sources.length === 1 ? 'archivo' : 'archivos'}
        </div>
      )}
      {item && <Detail item={item} close={() => setItem(undefined)} privateMode={privateMode} />}
    </ReportContext.Provider>
  );
}
