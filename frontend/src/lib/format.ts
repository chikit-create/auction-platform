const currency = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  maximumFractionDigits: 0,
});

export const formatPrice = (n: number): string => currency.format(n);

export const formatDate = (ms: number): string =>
  new Date(ms).toLocaleString(undefined, {
    dateStyle: 'medium',
    timeStyle: 'short',
  });

/** Breaks a remaining duration into a compact, human string. */
export function formatRemaining(endsAt: number, now = Date.now()): string {
  const diff = endsAt - now;
  if (diff <= 0) return 'Ended';
  const s = Math.floor(diff / 1000);
  const d = Math.floor(s / 86400);
  const h = Math.floor((s % 86400) / 3600);
  const m = Math.floor((s % 3600) / 60);
  const sec = s % 60;
  if (d > 0) return `${d}d ${h}h ${m}m`;
  if (h > 0) return `${h}h ${m}m ${sec}s`;
  if (m > 0) return `${m}m ${sec}s`;
  return `${sec}s`;
}

export const isEndingSoon = (endsAt: number, now = Date.now()): boolean =>
  endsAt - now > 0 && endsAt - now < 60 * 60 * 1000; // under an hour
