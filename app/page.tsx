'use client';
import Link from 'next/link';
import { routes } from '@/lib/routes';
import { ArrowRight } from 'lucide-react';
import { useReport } from '@/components/ReportProvider';
import { Hero } from '@/components/dashboard/Hero';
import { Metrics } from '@/components/dashboard/Metrics';
import { Breakdown } from '@/components/dashboard/Breakdown';
import { Timeline } from '@/components/dashboard/Timeline';
import { Records } from '@/components/records/Rows';

export default function Dashboard() {
  const { report, open, privateMode } = useReport();
  return (
    <div className="dashboard">
      <Hero report={report} />
      <Metrics report={report} />
      <div className="charts">
        <Timeline rows={report.groups.access} />
        <Breakdown rows={report.groups.access} />
      </div>
      <section className="card recent">
        <div className="cardHead">
          <h2>Accesos recientes</h2>
          <Link className="link" href={routes.access}>
            Ver todos <ArrowRight />
          </Link>
        </div>
        <Records privateMode={privateMode} rows={report.groups.access.slice(0, 5)} open={open} />
      </section>
    </div>
  );
}
