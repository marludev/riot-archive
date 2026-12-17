import { Suspense } from 'react';
import { ReportProvider } from '@/components/ReportProvider';
import { Shell } from '@/components/layout/Shell';
import '@fontsource-variable/inter';
import '@fontsource/barlow-condensed/latin-700.css';
import './style.css';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Riot Archive · Tu historial de Riot',
  description: 'Explora tu reporte personal de Riot Games en este dispositivo.',
  robots: { index: false, follow: false },
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es">
      <body>
        <ReportProvider>
          <Suspense fallback={<main className="welcome">Cargando…</main>}>
            <Shell>{children}</Shell>
          </Suspense>
        </ReportProvider>
      </body>
    </html>
  );
}
