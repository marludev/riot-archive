import { LockKeyhole } from 'lucide-react';
import { type Value } from '@/lib/report';
import { label } from '@/lib/labels';
export function FieldsView({ value, hide }: { value: Value; hide: boolean }) {
  if (value === null) return <span>Sin datos</span>;
  if (typeof value !== 'object')
    return (
      <span className="fieldText">
        {typeof value === 'boolean' ? (value ? 'Sí' : 'No') : String(value) || '—'}
      </span>
    );
  if (!Object.keys(value).length) return <span>Sin registros</span>;
  if (Array.isArray(value))
    return (
      <div className="nested">
        {value.map((item, i) => (
          <div key={i}>
            <FieldsView value={item} hide={hide} />
          </div>
        ))}
      </div>
    );
  return (
    <dl>
      {Object.entries(value).map(([k, v]) => {
        const sensitive =
          /^(email|phone_number|date_of_birth|username|ip_address|user_ip|description|comment|subject|author|chat|.*_id|id|transaction_number)$/.test(
            k,
          ) &&
          k !== 'riot_id' &&
          k !== 'platform_id';
        return (
          <div key={k} className={v && typeof v === 'object' ? 'block' : ''}>
            <dt title={k}>{label(k)}</dt>
            <dd>
              {hide && sensitive && v != null ? (
                <span className="masked">
                  <LockKeyhole /> Oculto
                </span>
              ) : k === 'timestamp' && typeof v === 'number' ? (
                new Date(v).toISOString().replace('T', ' ').replace('Z', ' UTC')
              ) : (
                <FieldsView value={v} hide={hide} />
              )}
            </dd>
          </div>
        );
      })}
    </dl>
  );
}
