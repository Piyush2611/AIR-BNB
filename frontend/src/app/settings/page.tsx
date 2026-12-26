'use client';

import React, { useCallback, useEffect, useState } from 'react';
import { RefreshCw, Trash2 } from 'lucide-react';
import { AdminShell } from '@/components/AdminShell';
import { API_URL, adminFetch } from '@/lib/api';

interface CacheStats {
  driver: string;
  connected: boolean;
  hits: number;
  misses: number;
  hitRate: number;
  ttlSeconds: number;
  keyCount: number;
  keys: string[];
}

interface HealthData {
  status: string;
  database: string;
  cache: string;
  cacheHitRate: number;
  timestamp: string;
}

export default function SettingsPage() {
  const [cache, setCache] = useState<CacheStats | null>(null);
  const [health, setHealth] = useState<HealthData | null>(null);
  const [flushing, setFlushing] = useState(false);

  const load = useCallback(async () => {
    const [cRes, hRes] = await Promise.all([
      adminFetch<CacheStats>('/admin/cache'),
      fetch(`${API_URL}/health`, { cache: 'no-store' }).then((r) => r.json() as Promise<HealthData>),
    ]);
    setCache(cRes);
    setHealth(hRes);
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const flush = async () => {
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
          <h1 className="pageTitle">Cache & System</h1>
          <p className="pageSub">Monitor PostgreSQL (Prisma) and Redis caching performance.</p>
        </div>
        <div style={{ display: 'flex', gap: 10 }}>
          <button className="btn btnOutline" onClick={load}>
            <RefreshCw size={15} /> Refresh
          </button>
          <button className="btn btnDanger" onClick={flush} disabled={flushing}>
            <Trash2 size={15} /> {flushing ? 'Flushing…' : 'Flush Cache'}
          </button>
        </div>
      </div>

      <div className="kpiGrid">
        <div className="card">
          <div className="kpiLabel">API Status</div>
          <div className="kpiValue" style={{ fontSize: 22 }}>{health?.status ?? '—'}</div>
          <div className="kpiHint">{API_URL}</div>
        </div>
        <div className="card">
          <div className="kpiLabel">Database Driver</div>
          <div className="kpiValue" style={{ fontSize: 22 }}>{health?.database ?? '—'}</div>
          <div className="kpiHint">Set DATABASE_URL to enable PostgreSQL</div>
        </div>
        <div className="card">
          <div className="kpiLabel">Cache Driver</div>
          <div className="kpiValue" style={{ fontSize: 22 }}>{cache?.driver ?? '—'}</div>
          <div className="kpiHint">TTL: {cache?.ttlSeconds ?? 60}s</div>
        </div>
        <div className="card">
          <div className="kpiLabel">Cache Hit Rate</div>
          <div className="kpiValue" style={{ fontSize: 22 }}>{cache?.hitRate ?? 0}%</div>
          <div className="kpiHint">
            {cache?.hits ?? 0} hits · {cache?.misses ?? 0} misses
          </div>
        </div>
      </div>

      <div className="card">
        <h2 style={{ fontSize: 17, fontWeight: 700, marginBottom: 12 }}>
          Cached Keys ({cache?.keyCount ?? 0})
        </h2>
        {cache && cache.keys.length > 0 ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {cache.keys.map((k) => (
              <code
                key={k}
                style={{
                  background: 'var(--surface)',
                  padding: '8px 12px',
                  borderRadius: 8,
                  fontSize: 12,
                  border: '1px solid var(--border)',
                }}
              >
                {k}
              </code>
            ))}
          </div>
        ) : (
          <p style={{ color: 'var(--muted)', fontSize: 14 }}>
            Cache is empty. Open the mobile app Explore feed or query /api/listings to populate keys.
          </p>
        )}
      </div>
    </AdminShell>
  );
}
