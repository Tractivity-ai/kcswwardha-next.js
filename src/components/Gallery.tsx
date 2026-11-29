'use client';

import { useCallback, useEffect, useRef, useState } from 'react';

type Img = { src: string; w: number; h: number; alt?: string };
type Group = { title: string; text: string; alt: string; images: Img[] };

export default function Gallery({ groups }: { groups: Group[] }) {
  const [tab, setTab] = useState(0);
  const [open, setOpen] = useState<number | null>(null);
  const touch = useRef<number | null>(null);
  const closeBtn = useRef<HTMLButtonElement>(null);
  const lastFocus = useRef<HTMLElement | null>(null);

  const g = groups[tab];
  const n = g.images.length;

  const step = useCallback((d: number) => setOpen((i) => (i === null ? i : (i + d + n) % n)), [n]);
  const close = useCallback(() => {
    setOpen(null);
    lastFocus.current?.focus();
  }, []);

  useEffect(() => {
    if (open === null) return;
    const key = (e: KeyboardEvent) => {
      if (e.key === 'Escape') close();
      else if (e.key === 'ArrowRight') step(1);
      else if (e.key === 'ArrowLeft') step(-1);
    };
    document.addEventListener('keydown', key);
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    closeBtn.current?.focus();
    return () => {
      document.removeEventListener('keydown', key);
      document.body.style.overflow = prev;
    };
  }, [open, close, step]);

  const cur = open === null ? null : g.images[open];

  return (
    <div className="gv">
      <div className="gv__tabs" role="tablist" aria-label="Gallery categories">
        {groups.map((x, i) => (
          <button
            key={x.title}
            role="tab"
            id={`gv-tab-${i}`}
            aria-selected={i === tab}
            aria-controls="gv-panel"
            className="gv__tab"
            onClick={() => setTab(i)}
          >
            <span>{x.title}</span>
            <em>{x.images.length}</em>
          </button>
        ))}
      </div>

      <div className="gv__panel" id="gv-panel" role="tabpanel" aria-labelledby={`gv-tab-${tab}`}>
        <h3 className="pg__h pg__h--sub">{g.title}</h3>
        <p className="gv__text">{g.text}</p>
        <ul className="gv__grid">
          {g.images.map((m, i) => (
            <li key={m.src}>
              <button
                type="button"
                onClick={(e) => {
                  lastFocus.current = e.currentTarget;
                  setOpen(i);
                }}
                aria-label={`Open photograph ${i + 1} of ${n}`}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={m.src} width={m.w} height={m.h} alt={m.alt ?? `${g.alt}, photograph ${i + 1}`} loading="lazy" decoding="async" style={{ aspectRatio: `${m.w} / ${m.h}` }} />
              </button>
            </li>
          ))}
        </ul>
      </div>

      {cur && open !== null && (
        <div
          className="lb"
          role="dialog"
          aria-modal="true"
          aria-label={`${g.title}, photograph ${open + 1} of ${n}`}
          onClick={close}
          onTouchStart={(e) => (touch.current = e.touches[0].clientX)}
          onTouchEnd={(e) => {
            if (touch.current === null) return;
            const dx = e.changedTouches[0].clientX - touch.current;
            touch.current = null;
            if (Math.abs(dx) > 50) step(dx < 0 ? 1 : -1);
          }}
        >
          <button ref={closeBtn} type="button" className="lb__x" onClick={close} aria-label="Close">×</button>
          {n > 1 && (
            <>
              <button type="button" className="lb__nav lb__nav--p" onClick={(e) => { e.stopPropagation(); step(-1); }} aria-label="Previous photograph">‹</button>
              <button type="button" className="lb__nav lb__nav--n" onClick={(e) => { e.stopPropagation(); step(1); }} aria-label="Next photograph">›</button>
            </>
          )}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={cur.src} width={cur.w} height={cur.h} alt={cur.alt ?? `${g.alt}, photograph ${open + 1}`} onClick={(e) => e.stopPropagation()} />
          <p className="lb__cap" onClick={(e) => e.stopPropagation()}>{g.title} · {open + 1} / {n}</p>
        </div>
      )}
    </div>
  );
}
