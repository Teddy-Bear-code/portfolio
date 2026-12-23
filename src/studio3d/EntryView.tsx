import { Link } from '../lib/Link';
import { UI, type Entry, type Lang } from './content';

const Tags = ({ list }: { list: string[] }) => <ul className="tags">{list.map((t) => <li key={t}>{t}</li>)}</ul>;

/** 一筆介紹。房間裡的卡片和完整履歷共用。 */
export function EntryView({ entry: e, lang, level }: { entry: Entry; lang: Lang; level: 2 | 3 }) {
  const Title = level === 2 ? 'h2' : 'h3';
  const Sub = level === 2 ? 'h3' : 'h4';
  return (
    <>
      <p className="kind">{e.kind}</p>
      <Title>{e.title}</Title>
      {e.text?.map((p) => <p key={p}>{p}</p>)}
      {e.images && (
        <div className={e.images.length === 1 ? 'shots one' : 'shots'}>
          {e.images.map((i) => <img key={i.src} src={i.src} alt={i.alt} width={i.w} height={i.h} loading="lazy" decoding="async" />)}
        </div>
      )}
      {e.stats && (
        <dl className="stats">
          {e.stats.map(([v, c]) => <div key={c}><dt>{c}</dt><dd>{v}</dd></div>)}
        </dl>
      )}
      {e.bars && (
        <>
          <p className="cap">{e.bars.title}</p>
          <div className="bars">
            {e.bars.rows.map(([n, v, w]) => <div key={n}><span>{n}</span><b>{v}</b><i style={{ width: `${w}%` }} /></div>)}
          </div>
        </>
      )}
      {e.jobs?.map((j) => (
        <div className="part" key={j.when}>
          <p className="kind">{j.when}</p>
          <Sub>{j.title}</Sub>
          <ul>{j.items.map((x) => <li key={x}>{x}</li>)}</ul>
        </div>
      ))}
      {e.groups?.map((g) => (
        <div className="part" key={g.title}>
          <Sub>{g.title}</Sub>
          <p>{g.text}</p>
          {g.tags && <Tags list={g.tags} />}
        </div>
      ))}
      {e.how && <p><b>{UI[lang].how}</b>{e.how}</p>}
      {e.tags && <Tags list={e.tags} />}
      {e.links && (
        <div className="links">
          {e.links.map(([n, href]) => href.startsWith('/')
            ? <Link key={href} to={href}>{n}</Link>
            : <a key={href} href={href} target="_blank" rel="noopener">{n}<span className="sr">{UI[lang].newTab}</span></a>)}
        </div>
      )}
    </>
  );
}
