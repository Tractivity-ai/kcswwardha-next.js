'use client';

import { useRef } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { nav } from '@/lib/content';
import { T } from '@/lib/i18n';
import { Arrow, Icon } from './Icon';
import { SmartLink } from './SmartLink';
import { site } from '@/lib/site';

const dial = (p: string) => {
  const d = p.replace(/[^\d+]/g, '');
  return `tel:${d.startsWith('+') ? d : '+91' + d}`;
};
import crest from '@/assets/img/crest.png';

/** Menu button plus the full screen sheet. A native <dialog> gives focus trapping and Esc for free. */
export function MobileMenu() {
  const ref = useRef<HTMLDialogElement>(null);

  const open = () => {
    const d = ref.current;
    if (!d) return;
    d.showModal();
    document.documentElement.style.overflow = 'hidden';
  };
  const close = () => {
    ref.current?.close();
    document.documentElement.style.overflow = '';
  };

  return (
    <>
      <button className="menu-btn" type="button" aria-label="Open menu" aria-haspopup="dialog" onClick={open}>
        <Icon name="menu" style={{ width: 22, height: 22 }} />
      </button>
      <dialog className="sheet" ref={ref} aria-label="Main menu" onClose={() => { document.documentElement.style.overflow = ''; }}>
        <div className="sheet__top">
          <span className="brand">
            <Image src={crest} alt="" width={48} height={48} quality={100} />
            <span className="brand__t">
              <span className="brand__a">Kumbhalkar</span>
              <span className="brand__b">College of Social Work</span>
            </span>
          </span>
          <button className="sheet__close" type="button" aria-label="Close menu" onClick={close}>
            <Icon name="close" style={{ width: 22, height: 22 }} />
          </button>
        </div>
        <nav aria-label="Menu">
          {nav.map((n) => (
            <details className="sheet__grp" key={n.label} name="menu">
              <summary>
                <span className="serif">{n.label}</span>
                <Icon name="down" />
              </summary>
              <div className="sheet__sub">
                {n.items.map(([label, href, sub]) => (
                  <SmartLink key={label} href={href} className={sub ? 'is-sub' : undefined} onClick={close}>{label}</SmartLink>
                ))}
              </div>
            </details>
          ))}
          <Link className="sheet__one" href="/contact" onClick={close}><span className="serif">Contact</span><Arrow /></Link>
        </nav>
        <div className="sheet__foot">
          <div className="sheet__contact">
            {site.phones.map((p) => <a key={p} href={dial(p)}><Icon name="phone" />{p}</a>)}
            {site.emails.map((m) => <a key={m} href={`mailto:${m}`}><Icon name="mail" />{m}</a>)}
          </div>
          <a className="btn btn--ghost" href="https://kcsw.fedena.com/" target="_blank" rel="noopener noreferrer" onClick={close}><span>Login</span></a>
          <Link className="btn btn--gold" href="/#callback" onClick={close}>
            <span><T k="submit" /></span>
          </Link>
        </div>
      </dialog>
    </>
  );
}
