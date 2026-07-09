import { useEffect, useState } from 'react';
import { formatRemaining, isEndingSoon } from '../lib/format';

interface Props {
  endsAt: number;
  className?: string;
}

/** Ticks every second; renders "Ended" once the deadline passes. */
export function Countdown({ endsAt, className = '' }: Props) {
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, []);

  const ended = endsAt - now <= 0;
  const soon = isEndingSoon(endsAt, now);

  return (
    <span
      className={`tnum ${soon ? 'text-accent' : ended ? 'text-muted' : ''} ${className}`}
    >
      {formatRemaining(endsAt, now)}
    </span>
  );
}
