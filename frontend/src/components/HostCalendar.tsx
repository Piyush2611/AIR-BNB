'use client';
import React, { useEffect, useMemo, useState } from 'react';
import { adminFetch } from '@/lib/api';

interface Booking {
  id: string; listingId: string; hostId: string; hostName: string;
  checkInLabel: string; checkOutLabel: string; status: string; totalUsd: number;
}
interface Stay { id: string; title: string; hostId: string; pricePerNight: number; isActive: boolean; }
const iso = (d: Date) => d.toISOString().slice(0, 10);
export function HostCalendar({ refreshKey }: { refreshKey: unknown }) {
  const [month, setMonth] = useState(() => { const d = new Date(); return new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), 1)); });
  const [host, setHost] = useState('all');
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [stays, setStays] = useState<Stay[]>([]);
  const [error, setError] = useState('');
  useEffect(() => {
    let active = true;
    Promise.all([adminFetch<{ bookings: Booking[] }>('/admin/bookings'), adminFetch<{ items: Stay[] }>('/admin/listings')])
      .then(([b, s]) => { if (active) { setBookings(b.bookings); setStays(s.items); setError(''); } })
      .catch(() => { if (active) setError('Could not load the calendar.'); });
    return () => { active = false; };
  }, [refreshKey]);
  const next = new Date(Date.UTC(month.getUTCFullYear(), month.getUTCMonth() + 1, 1));
  const from = iso(month), until = iso(next);
  const selectedStays = stays.filter(s => s.isActive && (host === 'all' || s.hostId === host));
  const stayIds = new Set(selectedStays.map(s => s.id));
  const rows = bookings.filter(b => stayIds.has(b.listingId) && b.status !== 'cancelled' &&
    /^\d{4}-\d{2}-\d{2}$/.test(b.checkInLabel) && b.checkInLabel < until && b.checkOutLabel > from);
  const days = Math.round((next.getTime() - month.getTime()) / 86400000);
  const cells = useMemo(() => Array.from({ length: days }, (_, i) => iso(new Date(month.getTime() + i * 86400000))), [month, days]);
  const occupied = new Set<string>();
  for (const b of rows) for (const d of cells)
    if (b.status === 'confirmed' && b.checkInLabel <= d && b.checkOutLabel > d) occupied.add(b.listingId + ':' + d);
  const capacity = days * selectedStays.length;
  const occupancy = capacity ? Math.round(100 * occupied.size / capacity) : 0;
  const revenue = rows.filter(b => b.status === 'confirmed').reduce((sum, b) => sum + b.totalUsd, 0);
  const hosts = Array.from(new Set(stays.map(s => s.hostId)));
  const move = (delta: number) => setMonth(new Date(Date.UTC(month.getUTCFullYear(), month.getUTCMonth() + delta, 1)));
  return <div className="card" style={{ marginBottom: 20 }}>
    <h2 style={{ fontSize: 20, fontWeight: 700 }}>Host calendar</h2>
    <div className="toolbar">
      <button className="btn btnOutline" onClick={() => move(-1)}>Previous</button>
      <strong>{month.toLocaleDateString('en-GB', { month: 'long', year: 'numeric', timeZone: 'UTC' })}</strong>
      <button className="btn btnOutline" onClick={() => move(1)}>Next</button>
      <select className="select" value={host} onChange={e => setHost(e.target.value)} style={{ maxWidth: 220 }}>
        <option value="all">All hosts</option>
        {hosts.map(id => <option key={id} value={id}>{bookings.find(b => b.hostId === id)?.hostName ?? id}</option>)}
      </select>
    </div>
    {error && <p>{error}</p>}
    <p>Confirmed occupancy {occupancy}% · Pending requests {rows.filter(b => b.status === 'pending_host_approval').length} · Confirmed booking value ${revenue.toFixed(2)} USD</p>
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, minmax(0, 1fr))', gap: 5, marginTop: 12 }}>
      {Array.from({ length: (month.getUTCDay() + 6) % 7 }, (_, i) => <div key={'blank'+i} />)}
      {cells.map(d => {
        const active = rows.filter(b => b.checkInLabel <= d && b.checkOutLabel > d);
        return <div key={d} title={active.map(b => b.hostName + ' · ' + b.status).join(', ')}
          style={{ padding: 8, border: '1px solid var(--border)', borderRadius: 8, background: active.length ? 'var(--surface)' : undefined }}>
          <strong>{Number(d.slice(-2))}</strong><div style={{ fontSize: 11 }}>{active.length} stays</div>
        </div>;
      })}
    </div>
    <p className="pageSub" style={{ marginTop: 12 }}>Occupancy uses confirmed nights across live stays. Pending requests also hold dates. Booking value includes fees and is not a payout. Older bookings without ISO dates are excluded.</p>
    {host !== 'all' && selectedStays.map(s => {
      const nights = cells.filter(d => occupied.has(s.id + ':' + d)).length;
      const ratio = nights / days;
      const factor = ratio >= .7 ? 1.1 : ratio < .3 ? .9 : 1;
      return <p key={s.id} style={{ marginTop: 8 }}>{s.title} · {nights}/{days} confirmed nights · Suggested nightly base ${(s.pricePerNight * factor).toFixed(2)} USD</p>;
    })}
    {host !== 'all' && <p className="pageSub">Suggestions use occupancy only. Review and edit prices in Stays.</p>}
  </div>;
}
