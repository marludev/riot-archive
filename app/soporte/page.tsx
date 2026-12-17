'use client';
import { Section } from '@/components/records/Section';
import { useReport } from '@/components/ReportProvider';
import { num, type Fields } from '@/lib/report';
export default function Page() {
  const { report } = useReport();
  const g = report.groups;
  return (
    <Section
      area="support"
      stats={[
        ['Tickets', num(g.support.length)],
        ['Comentarios', num(g.support.reduce((a, r) => a + (r.data.comments as Fields[]).length, 0))],
      ]}
    />
  );
}
