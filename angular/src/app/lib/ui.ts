export const containerClass = 'mx-auto w-full max-w-6xl px-4 sm:px-6';
export const eyebrowClass = 'text-[0.72rem] font-semibold uppercase tracking-[0.16em] text-mist';
export const pageTitleClass = 'font-display text-4xl leading-none tracking-tight text-ink sm:text-5xl';
export const cardClass = 'overflow-hidden rounded-3xl border border-line bg-card';
export const primaryClass =
  'inline-flex items-center justify-center gap-2 rounded-full bg-clay px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-ink disabled:cursor-not-allowed disabled:bg-mist/40';
export const secondaryClass =
  'inline-flex items-center justify-center gap-2 rounded-full border border-ink/15 bg-card px-4 py-2.5 text-sm font-medium text-ink transition hover:border-ink';
export const textLinkClass = 'font-medium text-ink underline decoration-clay/60 underline-offset-4 hover:decoration-clay';

export function inputClass(invalid = false): string {
  return [
    'w-full rounded-2xl border bg-card px-3.5 py-2.5 text-sm text-ink outline-none placeholder:text-mist/70',
    invalid
      ? 'border-danger focus:ring-2 focus:ring-danger/25'
      : 'border-line focus:border-clay focus:ring-2 focus:ring-clay/20',
  ].join(' ');
}

export function chipClass(active: boolean): string {
  return [
    'rounded-full border px-3 py-1.5 text-sm transition',
    active ? 'border-clay bg-clay text-white' : 'border-line bg-card text-ink hover:border-ink/40',
  ].join(' ');
}
