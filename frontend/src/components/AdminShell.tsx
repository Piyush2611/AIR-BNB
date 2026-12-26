'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  Building2,
  CalendarCheck,
  Database,
  LayoutDashboard,
  LogOut,
  MessageSquareText,
  Tags,
  Users,
} from 'lucide-react';
import { clearAdminToken, getAdminToken } from '@/lib/api';

const NAV = [
  { href: '/', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/stays', label: 'Stays & Hotels', icon: Building2 },
  { href: '/bookings', label: 'Bookings', icon: CalendarCheck },
  { href: '/users', label: 'Hosts & Users', icon: Users },
  { href: '/reviews', label: 'Reviews', icon: MessageSquareText },
  { href: '/categories', label: 'Categories', icon: Tags },
  { href: '/settings', label: 'Cache & System', icon: Database },
];

export function AdminShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const token = getAdminToken();
    if (!token) {
      router.replace('/login');
      return;
    }
    setReady(true);
  }, [router]);

  if (!ready) {
    return (
      <div className="loginWrap">
        <p style={{ color: 'var(--muted)', fontSize: 14 }}>Loading Admin Panel…</p>
      </div>
    );
  }

  return (
    <div className="layout">
      <aside className="sidebar">
        <div className="brandRow">
          <span className="brandDot">A</span>
          <span>Airbnb Admin</span>
        </div>

        <nav className="navList">
          {NAV.map((item) => {
            const Icon = item.icon;
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`navLink ${active ? 'navLinkActive' : ''}`}
              >
                <Icon size={18} />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        <button
          className="navLink"
          style={{ border: 'none', background: 'transparent', cursor: 'pointer', width: '100%' }}
          onClick={() => {
            clearAdminToken();
            router.replace('/login');
          }}
        >
          <LogOut size={18} />
          <span>Sign out</span>
        </button>
      </aside>

      <main className="main">{children}</main>
    </div>
  );
}
