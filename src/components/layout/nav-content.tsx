"use client";

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Logo } from './logo';
import { cn } from '@/lib/utils';
import { Home, Pill } from 'lucide-react';

const navItems = [
  { href: '/', label: 'Input Data', icon: Home },
  { href: '/rekap', label: 'Rekap Obat & Kasus', icon: Pill },
];

export function NavContent({ onLinkClick }: { onLinkClick: () => void }) {
    const pathname = usePathname();
    return (
      <div className="flex h-full flex-col">
        <div className="p-4 border-b">
          <Logo />
        </div>
        <nav className="flex-1 space-y-2 p-4">
          {navItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              onClick={onLinkClick}
              className={cn(
                "flex items-center gap-3 rounded-lg px-3 py-2 text-base font-medium transition-all",
                pathname === item.href
                  ? 'bg-primary text-primary-foreground'
                  : 'text-muted-foreground hover:bg-accent/50 hover:text-accent-foreground'
              )}
            >
              <item.icon className="h-5 w-5" />
              {item.label}
            </Link>
          ))}
        </nav>
      </div>
    );
  }
