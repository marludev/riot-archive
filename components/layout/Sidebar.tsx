import Link from 'next/link';
import {
  LayoutDashboard,
  UserRound,
  LogIn,
  ShoppingBag,
  MessagesSquare,
  ShieldAlert,
  LifeBuoy,
  FolderOpen,
  FileUp,
  ChevronRight,
  ShieldCheck,
  X,
} from 'lucide-react';
import { areas, type Area } from '@/lib/report';
import { routes } from '@/lib/routes';
import { useReport } from '../ReportProvider';
import { Logo, Mark } from './Logo';
const nav = {
  home: LayoutDashboard,
  profile: UserRound,
  access: LogIn,
  payments: ShoppingBag,
  chats: MessagesSquare,
  safety: ShieldAlert,
  support: LifeBuoy,
};

export function Sidebar({ area, close }: { area: Area; close: () => void }) {
  const { report } = useReport();
  function entry(key: Area, icon: React.ReactNode) {
    return (
      <Link
        key={key}
        href={routes[key]}
        onNavigate={close}
        title={areas[key]}
        className={area === key ? 'active' : ''}
        aria-current={area === key ? 'page' : undefined}
      >
        {icon}
        <span>{areas[key]}</span>
        {key === 'files' && <small>{report.sources.length}</small>}
      </Link>
    );
  }
  return (
    <aside>
      <Link className="brand" aria-label="Ir al resumen" href={routes.home} onNavigate={close}>
        <Logo />
      </Link>
      <button className="icon mobileOnly closeNav" aria-label="Cerrar" onClick={close}>
        <X />
      </button>
      <nav>
        <h3>General</h3>
        {(Object.keys(nav) as (keyof typeof nav)[]).map((k) => {
          const Icon = nav[k];
          return entry(k, <Icon />);
        })}
        <h3>Juegos</h3>
        {entry('league', <Mark name="league" />)}
        {entry('valorant', <Mark name="valorant" />)}
        <h3>Archivo</h3>
        {entry('files', <FolderOpen />)}
        {entry('upload', <FileUp />)}
      </nav>
      <div className="sideBottom">
        <div className="local">
          <ShieldCheck />
          <span>Datos locales</span>
          <i />
        </div>
        <Link className="account" title="Mi cuenta" href={routes.profile} onNavigate={close}>
          <i />
          <span>
            {String(report.profile.game_name)}
            <small>#{String(report.profile.tagline)}</small>
          </span>
          <ChevronRight />
        </Link>
      </div>
    </aside>
  );
}
