'use client';
import { Section } from '@/components/records/Section';
import { useReport } from '@/components/ReportProvider';
import { num, messages } from '@/lib/report';
export default function Page() {
  const { report } = useReport();
  const g = report.groups;
  return (
    <Section
      area="chats"
      stats={[
        ['Partidas registradas', num(g.chats.length)],
        ['Partidas con mensajes', num(g.chats.filter((r) => messages(r.data).length).length)],
        ['Mensajes', num(g.chats.reduce((n, r) => n + messages(r.data).length, 0))],
      ]}
    />
  );
}
