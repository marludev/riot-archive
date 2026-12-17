'use client';

import { ImportPanel } from '@/components/import/ImportPanel';
import { useReport } from '@/components/ReportProvider';

export default function ImportPage() {
  const { activate } = useReport();
  return <ImportPanel onReady={activate} />;
}
