'use client';

import Link from 'next/link';
import { Clapperboard } from 'lucide-react';

interface ReelLeafLogoProps {
  href?: string;
  badge?: string;
}

export function ReelLeafLogo({ href = '/', badge }: ReelLeafLogoProps) {
  const content = (
    <>
      <span className="w-9 h-9 rounded-full bg-light-primary text-light-on-primary inline-flex items-center justify-center shrink-0">
        <Clapperboard className="w-[18px] h-[18px]" aria-hidden="true" />
      </span>
      <span className="font-headline text-[22px] leading-[28px] font-semibold tracking-tight text-light-on-surface whitespace-nowrap shrink-0">
        ReelLeaf
      </span>
      {badge && (
        <span className="px-2.5 py-0.5 rounded-full bg-light-secondary text-light-on-secondary text-xs font-medium whitespace-nowrap shrink-0">
          {badge}
        </span>
      )}
    </>
  );

  if (!href) {
    return <div className="inline-flex items-center gap-2">{content}</div>;
  }

  return (
    <Link
      href={href}
      className="inline-flex items-center gap-2 text-light-on-surface focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary rounded-md whitespace-nowrap shrink-0"
    >
      {content}
    </Link>
  );
}
