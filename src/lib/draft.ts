/**
 * Launch switch for the visible placeholders ("To confirm" boxes and [bracketed] text).
 * Hidden by default, so the live site never shows them.
 * Set NEXT_PUBLIC_HIDE_PLACEHOLDERS=0 to show them again while reviewing what is still missing.
 */
export const HIDE_DRAFT = process.env.NEXT_PUBLIC_HIDE_PLACEHOLDERS !== '0';

/** True for a cell that holds only a bracketed placeholder, e.g. "[to confirm]". */
export const isPh = (s: string) => /^\s*\[[^\]]*\]\s*$/.test(s);

/** Removes bracketed placeholders from a sentence when the switch is on. */
export const ph = (s: string) => (HIDE_DRAFT ? s.replace(/\s*\[[^\]]*\]/g, '').trim() : s);
