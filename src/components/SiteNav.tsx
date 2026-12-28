'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useRef } from 'react';
import { SearchDialog } from '@/components/SearchDialog';

const LINKS = [
  { href: '/', label: 'Calendar' },
  { href: '/drivers/', label: 'Drivers' },
  { href: '/teams/', label: 'Teams' },
  { href: '/circuits/', label: 'Circuits' },
  { href: '/champions/', label: 'Champions' },
  { href: '/records/', label: 'Records' },
];

export function SiteNav() {
  const pathname = usePathname() ?? '/';
  const nav = useRef<HTMLElement>(null);

  useEffect(() => {
    const current = nav.current?.querySelector<HTMLElement>('[aria-current]');
    if (nav.current && current) {
      nav.current.scrollLeft = current.offsetLeft - nav.current.clientWidth / 3;
    }
  }, [pathname]);

  const isCurrent = (href: string) => (href === '/' ? pathname === '/' : pathname.startsWith(href));

  return (
    <div className="sticky top-0 z-20 border-b border-white/10 bg-black/80 backdrop-blur-md">
      <div className="flex items-center gap-4 px-4 lg:px-8">
        <nav ref={nav} aria-label="Main" className="nav-scroll relative flex-1 overflow-x-auto">
          <ul className="flex gap-1">
            {LINKS.map(({ href, label }) => (
              <li key={href}>
                <Link
                  href={href}
                  aria-current={isCurrent(href) ? 'page' : undefined}
                  className="nav-link"
                >
                  {label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <SearchDialog />
      </div>
    </div>
  );
}
