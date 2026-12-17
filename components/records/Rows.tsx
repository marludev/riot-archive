import {
  ChevronRight,
  FileJson,
  MessagesSquare,
  KeyRound,
  Receipt,
  LifeBuoy,
  LogIn,
  LogOut,
  Shield,
  Crosshair,
  UserRound,
} from 'lucide-react';
import { type Row, topics, dateText } from '@/lib/report';
type Open = (r: Row) => void;
const icons = {
  access: KeyRound,
  audit: KeyRound,
  rp: Receipt,
  vp: Receipt,
  items: Receipt,
  store: Receipt,
  support: LifeBuoy,
  matches: Crosshair,
  chats: MessagesSquare,
  reports: Shield,
  sanctions: Shield,
  profile: UserRound,
  summoner: UserRound,
  clash: UserRound,
  other: FileJson,
};
export function Records({
  rows,
  open,
  privateMode = true,
}: {
  rows: Row[];
  open: Open;
  privateMode?: boolean;
}) {
  return (
    <div className="records">
      {rows.map((r) => {
        const Icon =
          r.data.event_type === 'Login' ? LogIn : r.title.includes('Cierre') ? LogOut : icons[r.topic];
        return (
          <button className="row" key={r.source.path + r.index} onClick={() => open(r)}>
            <span className="rowTitle">
              <i>
                <Icon />
              </i>
              <b>{r.topic === 'support' && !privateMode ? String(r.data.subject) : r.title}</b>
            </span>
            <span>{r.subtitle}</span>
            <strong
              className={
                r.data.game_outcome === 'Win' ? 'green' : r.data.game_outcome === 'Loss' ? 'red' : ''
              }
            >
              {r.topic === 'access'
                ? privateMode
                  ? '•••.•••.•••.•••'
                  : String(r.data.ip_address ?? '—')
                : r.detail}
            </strong>
            <time>{r.date ? dateText(r.date, true) : topics[r.topic]}</time>
            <ChevronRight />
          </button>
        );
      })}
    </div>
  );
}
