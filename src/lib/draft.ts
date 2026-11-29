/**
 * Launch switch for the visible placeholders ("To confirm" boxes and [bracketed] text).
 * Set NEXT_PUBLIC_HIDE_PLACEHOLDERS=1 in Vercel and redeploy to hide them all.
 * Leave it unset while the college is still supplying the missing facts.
 */
export const HIDE_DRAFT = process.env.NEXT_PUBLIC_HIDE_PLACEHOLDERS === '1';

/** True for a cell that holds only a bracketed placeholder, e.g. "[to confirm]". */
export const isPh = (s: string) => /^\s*\[[^\]]*\]\s*$/.test(s);

/** Removes bracketed placeholders from a sentence when the switch is on. */
export const ph = (s: string) => (HIDE_DRAFT ? s.replace(/\s*\[[^\]]*\]/g, '').trim() : s);
