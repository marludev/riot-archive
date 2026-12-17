import { useState } from 'react';
import { LockKeyhole, Eye, EyeOff, Download, CodeXml } from 'lucide-react';
import { type Row, type Source, type Value, type Fields, num, dateText } from '@/lib/report';
import { label } from '@/lib/labels';
import { FieldsView } from './FieldsView';
import { Modal } from './Modal';
import { Pager } from './Controls';
function Conversation({ row, hide }: { row: Row; hide: boolean }) {
  const ticket = row.topic === 'support';
  const { comments, chat_logs, ...metadata } = row.data;
  const threads = ticket
    ? [
        {
          name: 'Conversación',
          entries: [...(comments as Fields[])].sort((a, b) =>
            String(a.create_datetime).localeCompare(String(b.create_datetime)),
          ),
        },
      ]
    : ['pre_game', 'in_game', 'post_game'].map((k) => ({
        name: label(k),
        entries: [...(((chat_logs as Fields)[k] ?? []) as Fields[])].sort(
          (a, b) => Number(a.timestamp) - Number(b.timestamp),
        ),
      }));
  return (
    <>
      <FieldsView value={metadata} hide={hide} />
      {threads.map(({ name, entries }) => (
        <section className="thread" key={name}>
          <h3>
            {name} · {num(entries.length)}
          </h3>
          {!entries.length ? (
            <p>Sin mensajes</p>
          ) : hide ? (
            <p className="masked">
              <LockKeyhole />
              Activa «Mostrar datos privados» para leer los mensajes.
            </p>
          ) : (
            entries.map((entry, i) => {
              const time = ticket
                ? dateText(String(entry.create_datetime), true)
                : new Date(Number(entry.timestamp)).toISOString().slice(11, 19) + ' UTC';
              return (
                <article key={i}>
                  <div>
                    <strong>{String(ticket ? entry.author : entry.riot_id)}</strong>
                    {!ticket && <small>{entry.sent_to === 'TEAM' ? 'Equipo' : 'Todos'}</small>}
                    <time>{time}</time>
                  </div>
                  <p>{String(ticket ? entry.comment : entry.chat)}</p>
                </article>
              );
            })
          )}
        </section>
      ))}
    </>
  );
}
export function Detail({
  item,
  close,
  privateMode,
}: {
  item: Row | Source;
  close: () => void;
  privateMode: boolean;
}) {
  const row = 'source' in item ? item : null;
  const src = 'source' in item ? item.source : item;
  const [hide, setHide] = useState(privateMode);
  const [raw, setRaw] = useState(!row);
  const [page, setPage] = useState(0);
  const batch = 50;
  const many = !row && Array.isArray(src.parsed) && src.count > batch;
  const data = row
    ? row.data
    : many
      ? (src.parsed as Value[]).slice(page * batch, (page + 1) * batch)
      : src.parsed;
  function download() {
    const url = URL.createObjectURL(new Blob([src.content], { type: 'text/plain;charset=utf-8' }));
    const a = document.createElement('a');
    a.href = url;
    a.download = src.path.split('/').pop()!;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
  return (
    <Modal close={close} title={row?.title || src.path.split('/').pop()!} wide={!row}>
      <div className="sourceInfo">{src.path}</div>
      <div className="actions">
        {row && (
          <button className="control" onClick={() => setRaw(!raw)}>
            <CodeXml />
            {raw ? 'Ver detalle' : 'Ver original'}
          </button>
        )}
        <button className="control" onClick={() => setHide(!hide)}>
          {hide ? <Eye /> : <EyeOff />}
          {hide ? 'Mostrar datos privados' : 'Ocultar datos privados'}
        </button>
        {!row && !hide && (
          <button className="control" onClick={download}>
            <Download />
            Descargar original
          </button>
        )}
      </div>
      {raw && hide && src.path !== 'readme.csv' && src.count > 0 ? (
        <div className="empty">
          <LockKeyhole />
          El original puede contener información privada. Activa «Mostrar datos privados» para
          consultarlo.
        </div>
      ) : (
        <>
          {many && <Pager total={src.count} size={batch} page={page} change={setPage} />}
          {raw ? (
            <pre>{typeof data === 'string' ? data : JSON.stringify(data, null, 2)}</pre>
          ) : row && (row.topic === 'support' || row.topic === 'chats') ? (
            <Conversation row={row} hide={hide} />
          ) : (
            <FieldsView value={data} hide={hide} />
          )}
        </>
      )}
    </Modal>
  );
}
