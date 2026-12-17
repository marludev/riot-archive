'use client';
import { Section } from '@/components/records/Section';
import { useReport } from '@/components/ReportProvider';
import { dateText } from '@/lib/report';
export default function Page() {
  const { report } = useReport();

  return (
    <Section
      area="profile"
      stats={[
        ['Riot ID', report.profile.game_name + '#' + report.profile.tagline],
        ['Primer registro', dateText(report.first)],
        ['Último registro', dateText(report.last)],
      ]}
    />
  );
}
