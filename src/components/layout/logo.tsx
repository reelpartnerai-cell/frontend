import Link from 'next/link';
import { cn } from '@/lib/utils';

export function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" className={cn('size-8', className)} aria-hidden>
      <defs>
        <linearGradient id="rp-g" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#23c8ff" />
          <stop offset="0.45" stopColor="#2455ff" />
          <stop offset="0.75" stopColor="#8545ff" />
          <stop offset="1" stopColor="#f653ff" />
        </linearGradient>
      </defs>
      <rect width="32" height="32" rx="8" fill="#060322" />
      <rect x="3" y="3" width="26" height="26" rx="6" fill="none" stroke="url(#rp-g)" strokeWidth="2" />
      <g fill="url(#rp-g)">
        {[7, 11.4, 15.8, 20.2].flatMap((y) => [5.2, 24.8].map((x) => <rect key={`${x}-${y}`} x={x} y={y} width="2" height="2.4" rx="0.5" />))}
        <path d="M12.4 9.9v12.2a1 1 0 0 0 1.5.86l9.7-6.1a1 1 0 0 0 0-1.72l-9.7-6.1a1 1 0 0 0-1.5.86Z" />
      </g>
    </svg>
  );
}

export function Logo({ className }: { className?: string }) {
  return (
    <Link href="/" className={cn('flex items-center gap-2.5 font-display text-lg font-bold tracking-tight text-foreground', className)} aria-label="ReelPartner.ai home">
      <LogoMark />
      <span>
        ReelPartner<span className="text-brand-purple">.ai</span>
      </span>
    </Link>
  );
}
