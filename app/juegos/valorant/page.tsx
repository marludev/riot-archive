'use client';
import { Section } from '@/components/records/Section';
import { useReport } from '@/components/ReportProvider';
import { num } from '@/lib/report';
export default function Page() {
  const { report } = useReport();
  const g = report.groups;
  const matches = g.matches.length,
    wins = g.matches.filter((r) => r.data.game_outcome === 'Win').length;
  return (
    <Section
      area="valorant"
      stats={[
        ['Partidas registradas', num(g.matches.length)],
        ['Victorias', num(wins)],
        ['Derrotas', num(matches - wins)],
        [
          'Porcentaje de victorias',
          matches ? ((100 * wins) / matches).toFixed(1).replace('.', ',') + ' %' : '—',
        ],
      ]}
    />
  );
}
