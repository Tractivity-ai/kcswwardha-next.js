import Image from 'next/image';
import Link from 'next/link';
import { tc } from '@/lib/tc';
import Gallery from '@/components/Gallery';
import photoTour from '@/assets/img/hero-study-tour.jpg';
import photoGathering from '@/assets/img/hero-gathering.jpg';
import photoCounselling from '@/assets/img/photo-counselling.jpg';
import { SiteForm } from './SiteForm';
import photoAdmissions from '@/assets/img/photo-admissions.jpg';
import photoBus1 from '@/assets/img/photo-bus1.jpg';
import photoBsw from '@/assets/img/photo-bsw.jpg';
import photoMsw from '@/assets/img/photo-msw.jpg';
import photoBus2 from '@/assets/img/photo-bus2.jpg';
import photoToilet from '@/assets/img/photo-toilet.jpg';
import photoCricket from '@/assets/img/photo-cricket.jpg';
import photoNssTeam from '@/assets/img/life-nss-team.jpg';
import photoConvocation from '@/assets/img/photo-convocation.jpg';
import photoFaculty from '@/assets/img/photo-faculty.jpg';
import photoMou from '@/assets/img/photo-mou.jpg';
import gbPrincipal from '@/assets/img/gb-principal.jpg';
import gbPrakash from '@/assets/img/gb-prakash.jpg';
import gbVanita from '@/assets/img/gb-vanita.jpg';
import gbYugant from '@/assets/img/gb-yugant.jpg';
import gbRani from '@/assets/img/gb-rani.jpg';
import gbSonali from '@/assets/img/gb-sonali.jpg';
import gbRajesh from '@/assets/img/gb-rajesh.jpg';
import gbRavikant from '@/assets/img/gb-ravikant.jpg';

const portraits = { principal: gbPrincipal, prakash: gbPrakash, vanita: gbVanita, yugant: gbYugant, rani: gbRani, sonali: gbSonali, rajesh: gbRajesh, ravikant: gbRavikant } as const;
import { groupPages, groups, type Block, type GroupId } from '@/lib/pages';
import { site } from '@/lib/site';
import { social } from '@/lib/content';
import { Icon } from './Icon';
import { LeadForm } from './LeadForm';
import { SmartLink } from './SmartLink';
import { HIDE_DRAFT, isPh, ph } from '@/lib/draft';

const tel = (p: string) => { const d = p.replace(/[^\d+]/g, ''); return `tel:${d.startsWith('+') ? d : '+91' + d}`; };

function Table({ head, rows, caption }: { head: string[]; rows: string[][]; caption?: string }) {
  return (
    <div className={`tbl${head.filter((h) => h !== 'No.').length >= 4 ? ' tbl--w' : ''}`}>
      <table>
        {caption && <caption>{caption}</caption>}
        <thead>
          <tr>{head.map((h) => <th key={h} scope="col">{h}</th>)}</tr>
        </thead>
        <tbody>
          {rows.map((r, i) => (
            <tr key={i}>
              {r.map((c, j) => (
                <td key={j} data-label={head[j]} className={j === (head[0] === 'No.' ? 1 : 0) ? 'tc-first' : undefined}>
                  {c.startsWith('/') ? <Link className="lnk lnk--u" href={c}>Open page</Link> : c}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function Hub({ group }: { group: GroupId }) {
  const items = groupPages(group).filter((p) => p.path !== groups[group].href && p.blocks[0]?.t !== 'hub');
  return (
    <ul className="hub">
      {items.map((p) => (
        <li key={p.path}>
          <Link href={p.path}>
            <span className="serif">{p.title}</span>
            <Icon name="arr" className="arr" />
          </Link>
        </li>
      ))}
    </ul>
  );
}

function Contact() {
  return (
    <div className="contact">
      <div className="contact__g">
        <div className="cbox">
          <p className="eyebrow">Address</p>
          <p>Kumbhalkar College of Social Work<br />{site.address[0]}<br />{site.address[1]}</p>
          <a className="lnk lnk--u" href={site.mapsUrl} target="_blank" rel="noopener noreferrer"><Icon name="pin" />Open in Maps</a>
        </div>
        <div className="cbox">
          <p className="eyebrow">Phone</p>
          {site.allPhones.map((p) => <a key={p} className="cl" href={tel(p)}><Icon name="phone" />{p}</a>)}
        </div>
        <div className="cbox">
          <p className="eyebrow">Email</p>
          {site.emails.map((m, k) => <span key={m}><small className="cl__l">{k === 0 ? 'For information' : 'For official'}</small><a className="cl" href={`mailto:${m}`}><Icon name="mail" />{m}</a></span>)}
        </div>
        <div className="cbox">
          <p className="eyebrow">Follow</p>
          {social.map((s) => <a key={s.label} className="cl" href={s.href} target="_blank" rel="noopener noreferrer">{s.label}</a>)}
        </div>
      </div>
      {!HIDE_DRAFT && <p className="todo"><b>To confirm</b>Office hours and a map embed.</p>}
      <div className="contact__form"><LeadForm /></div>
    </div>
  );
}

const PHOTOS = { bsw: photoBsw, msw: photoMsw, tour: photoTour, gathering: photoGathering, counselling: photoCounselling, admissions: photoAdmissions, bus1: photoBus1, bus2: photoBus2, toilet: photoToilet, cricket: photoCricket, nssTeam: photoNssTeam, convocation: photoConvocation, faculty: photoFaculty, mou: photoMou } as const;

/** At launch, a heading whose content is only a hidden "To confirm" box would be left empty, so it is dropped too. */
function dropEmptyHeadings(blocks: Block[]): Block[] {
  if (!HIDE_DRAFT) return blocks;
  return blocks.filter((b, i) => {
    if (b.t !== 'h') return true;
    const next = blocks.slice(i + 1).find((n) => n.t !== 'todo');
    const nextIsTodo = blocks[i + 1]?.t === 'todo';
    return !(nextIsTodo && (!next || next.t === 'h')) && !(blocks[i + 1] === undefined);
  });
}

export function Blocks({ blocks: all }: { blocks: Block[] }) {
  const blocks = dropEmptyHeadings(all);
  return (
    <>
      {blocks.map((b, i) => {
        switch (b.t) {
          case 'p':
            return <p className="pg__p" key={i}>{b.strong ? <strong>{b.text}</strong> : b.text}</p>;
          case 'h':
            return b.sub
              ? <h3 className="pg__h pg__h--sub" key={i}>{b.text}</h3>
              : <h2 className="pg__h" id={b.id} key={i}>{b.text}</h2>;
          case 'toc':
            return (
              <nav className="toc" aria-label="On this page" key={i}>
                {blocks.filter((x): x is Extract<Block, { t: 'h' }> => x.t === 'h' && !x.sub && !!x.id).map((x) => (
                  <a href={`#${x.id}`} key={x.id}>{x.text}</a>
                ))}
              </nav>
            );
          case 'list': {
            const Tag = b.ordered ? 'ol' : 'ul';
            return (
              <Tag className={`pg__list${b.ordered ? ' is-ol' : ''}`} key={i}>
                {b.items.map((it) => <li key={it}>{it}</li>)}
              </Tag>
            );
          }
          case 'table':
            return <Table key={i} head={b.head} rows={HIDE_DRAFT ? b.rows.filter((r) => !(r.length > 1 && r.slice(1).every(isPh))).map((r) => r.map((c) => (isPh(c) ? '-' : c))) : b.rows} caption={b.caption} />;
          case 'docs':
            return (
              <div className="pg__docs" key={i}>
                {b.title && <p className="eyebrow">{b.title}</p>}
                <div className="dlist">
                  {b.items.map((d) => (
                    <SmartLink className="drow" href={d.href} key={d.label}>
                      <Icon name="doc" />
                      <span className="rt">{d.label}{d.note && <small>{d.note}</small>}</span>
                      <span className="tag">PDF</span>
                    </SmartLink>
                  ))}
                </div>
              </div>
            );
          case 'facts':
            return (
              <dl className="facts" key={i}>
                {b.items.map(([k, v]) => (
                  <div key={k}><dt>{k}</dt><dd>{v}</dd></div>
                ))}
              </dl>
            );
          case 'bars': {
            const max = Math.max(...b.items.map(([, v]) => v));
            return (
              <figure className="bars" key={i}>
                <figcaption>{b.title}</figcaption>
                {b.items.map(([k, v]) => (
                  <div className="bars__r" key={k}>
                    <span className="bars__k">{k}</span>
                    <span className="bars__t"><span className="bars__f" style={{ width: `${(v / max) * 100}%` }} /></span>
                    <span className="bars__v">{v}</span>
                  </div>
                ))}
              </figure>
            );
          }
          case 'sems':
            return (
              <div className="sems" key={i}>
                {b.items.map((s) => (
                  <section className="sem" key={s.title}>
                    <h3 className="serif">{s.title}</h3>
                    <ol>{s.papers.map((p) => <li key={p}>{p}</li>)}</ol>
                  </section>
                ))}
              </div>
            );
          case 'todo':
            return HIDE_DRAFT ? null : <p className="todo" key={i}><b>To confirm</b>{b.text}</p>;
          case 'embed':
            return (
              <div className="embed" key={i}>
                <iframe src={b.href} title={b.title} loading="lazy" />
                <SmartLink className="btn btn--maroon embed__btn" href={b.href}><span>Open {b.title}</span></SmartLink>
              </div>
            );
          case 'photo':
            return (
              <figure className="pfig" key={i}>
                <Image src={PHOTOS[b.key]} alt={b.alt} sizes="(min-width: 900px) 820px, 100vw" />
                {b.caption && <figcaption>{b.caption}</figcaption>}
              </figure>
            );
          case 'form':
            return <SiteForm kind={b.kind} key={i} />;
          case 'related':
            return (
              <nav className="rel" aria-label="Related pages" key={i}>
                <h2 className="pg__h">Related pages</h2>
                <ul>
                  {b.links.map((l) => <li key={l.href}><Link href={l.href}>{l.label}</Link></li>)}
                </ul>
              </nav>
            );
          case 'quote':
            return (
              <figure className="sign" key={i}>
                <p className="serif">{b.text}</p>
                {b.by && <figcaption>{b.by}</figcaption>}
              </figure>
            );
          case 'gallery':
            return <Gallery key={i} groups={b.groups} />;
          case 'people':
            return (
              <ul className="people" key={i}>
                {b.items.map((m) => (
                  <li key={m.name}>
                    <Image src={portraits[m.photo]} alt={`Portrait of ${m.name}`} sizes="(min-width: 900px) 200px, 45vw" quality={85} />
                    <b>{m.name}</b>
                    <span>{m.role}</span>
                  </li>
                ))}
              </ul>
            );
          case 'cta':
            return (
              <p key={i} className="pg__cta">
                <SmartLink className="btn btn--maroon" href={b.href}><span>{tc(b.label)}</span></SmartLink>
              </p>
            );
          case 'hub':
            return <Hub key={i} group={b.group as GroupId} />;
          case 'contact':
            return <Contact key={i} />;
        }
      })}
    </>
  );
}
