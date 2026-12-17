'use client';
import { Section } from '@/components/records/Section';
import { useReport } from '@/components/ReportProvider';
import { num } from '@/lib/report';
export default function Page() {
  const { report } = useReport();
  const g = report.groups;
  return (
    <Section
      area="league"
      stats={[
        ['Movimientos en tienda', num(g.store.length)],
        ['Recargas de RP', num(g.rp.length)],
        ['Partidas con registro de chat', num(g.chats.length)],
      ]}
    />
  );
}
