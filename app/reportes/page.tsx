'use client';
import { Section } from '@/components/records/Section';
import { useReport } from '@/components/ReportProvider';
import { num, sum } from '@/lib/report';
export default function Page() {
  const { report } = useReport();
  const g = report.groups;
  return (
    <Section
      area="safety"
      stats={[
        ['Reportes recibidos', num(g.reports.reduce((a, r) => a + sum(r.data.reports_received), 0))],
        ['Reportes enviados', num(g.reports.reduce((a, r) => a + sum(r.data.reports_made), 0))],
        ['Sanciones', num(g.sanctions.length)],
      ]}
    />
  );
}
