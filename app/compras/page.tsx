'use client';
import { Section } from '@/components/records/Section';
import { useReport } from '@/components/ReportProvider';
import { num, paymentTotals } from '@/lib/report';
export default function Page() {
  const { report } = useReport();
  const g = report.groups;
  return (
    <Section
      area="payments"
      stats={[
        ['Pagos de RP y VP', num(g.rp.length + g.vp.length)],
        ...paymentTotals([...g.rp, ...g.vp]).map((v): [string, string] => [
          'Total en ' + v.split(' ').at(-1),
          v,
        ]),
      ]}
    />
  );
}
