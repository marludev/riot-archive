'use client';
import { Section } from '@/components/records/Section';
import { useReport } from '@/components/ReportProvider';
import { num } from '@/lib/report';
export default function Page() {
  const { report } = useReport();
  const g = report.groups;
  return (
    <Section
      area="access"
      stats={[
        ['Eventos de acceso', num(g.access.length)],
        ['Inicios de sesión', num(g.access.filter((r) => r.data.event_type === 'Login').length)],
        [
          'Direcciones IP únicas',
          num(new Set(g.access.map((r) => r.data.ip_address).filter(Boolean)).size),
        ],
      ]}
    />
  );
}
