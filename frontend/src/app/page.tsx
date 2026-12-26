'use client';

import React, { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { RefreshCw, Trash2 } from 'lucide-react';
import { AdminShell } from '@/components/AdminShell';
import { adminFetch } from '@/lib/api';

interface DashboardData {
  kpis: {
    totalListings: number;
    activeListings: number;
    totalBookings: number;
    pendingBookings: number;
    confirmedBookings: number;
    totalRevenue: number;
    totalHosts: number;
    totalUsers: number;
    totalReviews: number;
    categoriesCount: number;
  };
  recentBookings: {
    id: string;
    confirmationCode: string;
    listingTitle: string;
    hostName: string;
    dateRangeLabel: string;
    totalUsd: number;
    status: string;
  }[];
  infra: {
    database: string;
    databaseConnected: boolean;
    cache: {
      driver: string;
      connected: boolean;
      hits: number;
      misses: number;
      hitRate: number;
      keyCount: number;
    };
  };
}

export default function DashboardPage() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [flushing, setFlushing] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await adminFetch<DashboardData>('/admin/dashboard');
      setData(res);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const flushCache = async () => {
    setFlushing(true);
    try {
      await adminFetch('/admin/cache/flush', { method: 'POST' });
      await load();
    } finally {
      setFlushing(false);
    }
  };

  return (
    <AdminShell>
      <div className="pageHeader">
        <div>
          <h1 className="pageTitle">Dashboard</h1>
          <p className="pageSub">Real-time control center synced with NestJS & Mobile App</p>
        </div>
        <div style={{ display: 'flex', gap: 10 }}>
          <button className="btn btnOutline" onClick={load}>
            <RefreshCw size={15} /> Refresh
          </button>
          <Link href="/stays" className="btn btnBrand">
            Manage Stays
          </Link>
        </div>
      </div>

      {loading && !data ? (
        <div className="card">Loading overview…</div>
      ) : data ? (
        <>
          <div className="kpiGrid">
            <div className="card">
              <div className="kpiLabel">Total Stays / Hotels</div>
              <div className="kpiValue">{data.kpis.totalListings}</div>
              <div className="kpiHint">{data.kpis.activeListings} live on mobile app</div>
            </div>
            <div className="card">
              <div className="kpiLabel">Total Bookings</div>
              <div className="kpiValue">{data.kpis.totalBookings}</div>
              <div className="kpiHint">{data.kpis.pendingBookings} pending approval</div>
            </div>
            <div className="card">
              <div className="kpiLabel">Gross Revenue</div>
              <div className="kpiValue">${data.kpis.totalRevenue.toLocaleString('en-US')}</div>
              <div className="kpiHint">{data.kpis.confirmedBookings} confirmed stays</div>
            </div>
            <div className="card">
              <div className="kpiLabel">Hosts & Reviews</div>
              <div className="kpiValue">{data.kpis.totalHosts}</div>
              <div className="kpiHint">
                {data.kpis.totalReviews} reviews · {data.kpis.categoriesCount} categories
              </div>
            </div>
          </div>

          <div className="grid2">
            <div className="card">
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 14 }}>
                <h2 style={{ fontSize: 17, fontWeight: 700 }}>Recent Bookings</h2>
                <Link href="/bookings" style={{ fontSize: 13, color: 'var(--brand-deep)', fontWeight: 600 }}>
                  View all →
                </Link>
              </div>
              <div className="tableWrap">
                <table className="table">
                  <thead>
                    <tr>
                      <th>Code</th>
                      <th>Stay</th>
                      <th>Dates</th>
                      <th>Total</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {data.recentBookings.map((b) => (
                      <tr key={b.id}>
                        <td style={{ fontWeight: 600 }}>{b.confirmationCode}</td>
                        <td>{b.listingTitle}</td>
                        <td>{b.dateRangeLabel}</td>
                        <td>${b.totalUsd.toLocaleString('en-US')}</td>
                        <td>
                          <span
                            className={`badge ${
                              b.status === 'confirmed'
                                ? 'badgeSuccess'
                                : b.status === 'cancelled'
                                ? 'badgeDanger'
                                : 'badgeWarn'
                            }`}
                          >
                            {b.status === 'pending_host_approval' ? 'Pending' : b.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="card">
              <h2 style={{ fontSize: 17, fontWeight: 700, marginBottom: 14 }}>Infrastructure</h2>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div>
                    <div style={{ fontWeight: 600, fontSize: 14 }}>Database</div>
                    <div style={{ fontSize: 12, color: 'var(--muted)' }}>Prisma ORM</div>
                  </div>
                  <span className={`badge ${data.infra.databaseConnected ? 'badgeSuccess' : 'badgeWarn'}`}>
                    {data.infra.databaseConnected ? 'PostgreSQL Live' : 'Memory Fallback'}
                  </span>
                </div>

                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div>
                    <div style={{ fontWeight: 600, fontSize: 14 }}>Cache Layer</div>
                    <div style={{ fontSize: 12, color: 'var(--muted)' }}>
                      {data.infra.cache.keyCount} keys · {data.infra.cache.hitRate}% hit rate
                    </div>
                  </div>
                  <span className={`badge ${data.infra.cache.connected ? 'badgeSuccess' : 'badgeNeutral'}`}>
                    {data.infra.cache.connected ? 'Redis Live' : 'Memory TTL'}
                  </span>
                </div>

                <button className="btn btnOutline" onClick={flushCache} disabled={flushing}>
                  <Trash2 size={15} /> {flushing ? 'Flushing…' : 'Flush Cache Now'}
                </button>
              </div>
            </div>
          </div>
        </>
      ) : null}
    </AdminShell>
  );
}
