import Link from 'next/link';
import { routes } from '@/lib/routes';
import { useState } from 'react';
import { ArrowRight, CalendarDays, Check, Copy, Globe2 } from 'lucide-react';
import { type Report, dateText } from '@/lib/report';
export function Hero({ report }: { report: Report }) {
  const [art, setArt] = useState(0);
  const [copied, setCopied] = useState(false);
  const heroes = ['Yone', 'Yasuo', 'Jinx'];
  const { game_name, tagline } = report.profile;
  const region = String(report.groups.summoner[0]?.data.lol_platform ?? '');
  async function copy() {
    try {
      await navigator.clipboard.writeText(game_name + '#' + tagline);
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch {
      window.prompt('Copia tu Riot ID', game_name + '#' + tagline);
    }
  }
  return (
    <section className={'hero art' + art}>
      <div className="cover" style={{ backgroundImage: 'url(/' + heroes[art] + '_0.jpg)' }} />
      <div className="heroContent">
        <div className="eyebrow">
          <i /> PERFIL DE JUGADOR
        </div>
        <div className="riotid">
          <h1>{String(game_name)}</h1>
          <strong>#{String(tagline)}</strong>
          <button className="icon copy" title="Copiar Riot ID" onClick={copy}>
            {copied ? <Check /> : <Copy />}
            {copied && <small>Copiado</small>}
          </button>
        </div>
        <div className="metadata">
          {region && (
            <>
              <Globe2 />
              {region === 'LA1' ? 'Latinoamérica Norte (LAN)' : region}
              <b />
            </>
          )}
          <CalendarDays />
          Primer registro el {dateText(report.first)}
        </div>
        <Link className="heroLink" href={routes.profile}>
          Ver mi cuenta <ArrowRight />
        </Link>
      </div>
      <div className="switches">
        {heroes.map((h, i) => (
          <button
            key={h}
            aria-pressed={art === i}
            aria-label={'Portada de ' + h}
            onClick={() => setArt(i)}
          />
        ))}
      </div>
    </section>
  );
}
