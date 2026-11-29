/** Title Case for menu items, tab names and page titles. Small joining words stay lower case, and acronyms and abbreviations are kept as written. */
const SMALL = new Set(['a', 'an', 'and', 'as', 'at', 'but', 'by', 'for', 'from', 'in', 'of', 'on', 'or', 'the', 'to', 'with', 'nor']);

const cap = (w: string) => {
  // keep acronyms (BSW, NAAC), abbreviations with dots (Ph.D., Dr.) and words with digits as written
  if (/[0-9]/.test(w) || /^[A-Z.&()/-]{2,}$/.test(w) || /\./.test(w) || /^[A-Z][a-z]*[A-Z]/.test(w)) return w;
  const i = w.search(/[A-Za-z]/);
  if (i < 0) return w;
  return w.slice(0, i) + w[i].toUpperCase() + w.slice(i + 1);
};

export function tc(input: string): string {
  const words = input.split(' ');
  return words
    .map((raw, idx) => {
      // a word after a colon starts a new phrase, so it is capitalised like the first word
      const first = idx === 0 || words[idx - 1].endsWith(':');
      const last = idx === words.length - 1;
      return raw
        .split(/(?<=-)/) // hyphenated words: Anti-Ragging, E-Library, Three-Year
        .map((part, pi) => {
          const bare = part.replace(/^[("']+|[)"',.;:]+$/g, '').replace(/-$/, '');
          const lower = bare.toLowerCase();
          if (pi === 0 && !first && !last && SMALL.has(lower)) return part.toLowerCase() === part ? part : part;
          return cap(part);
        })
        .join('');
    })
    .join(' ');
}
