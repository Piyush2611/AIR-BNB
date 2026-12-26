'use client';

import React, { useCallback, useEffect, useState } from 'react';
import { Check, X } from 'lucide-react';
import { HostCalendar } from '@/components/HostCalendar';
import { AdminShell } from '@/components/AdminShell';
import { adminFetch } from '@/lib/api';

interface Booking {
  id: string;
  confirmationCode: string;
  listingTitle: string;
  hostName: string;
  checkInLabel: string;
  checkOutLabel: string;
  guests: number;
  totalUsd: number;
  status: 'confirmed' | 'pending_host_approval' | 'cancelled';
  messageToHost?: string;
}

export default function BookingsPage() {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [status, setStatus] = useState('all');

  const load = useCallback(async () => {
    const res = await adminFetch<{ bookings: Booking[] }>(`/admin/bookings?status=${status}`);
    setBookings(res.bookings);
  }, [status]);

  useEffect(() => {
    load();
  }, [load]);

  const updateStatus = async (id: string, next: Booking['status']) => {
    await adminFetch(`/admin/bookings/${id}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status: next }),
    });
    await load();
  };

  return (
    <AdminShell>
      <div className="pageHeader">
        <div>
          <h1 className="pageTitle">Bookings</h1>
          <p className="pageSub">Approve, monitor, or cancel guest reservation requests.</p>
        </div>
        <select
          className="select"
          value={status}
          onChange={(e) => setStatus(e.target.value)}
          style={{ maxWidth: 200 }}
        >
          <option value="all">All reservations</option>
          <option value="pending_host_approval">Pending approval</option>
          <option value="confirmed">Confirmed</option>
          <option value="cancelled">Cancelled</option>
        </select>
      </div>

      <HostCalendar refreshKey={bookings} />
      <div className="card">
        <div className="tableWrap">
          <table className="table">
            <thead>
              <tr>
                <th>Code</th>
                <th>Stay</th>
                <th>Host</th>
                <th>Dates</th>
                <th>Guests</th>
                <th>Total</th>
                <th>Status</th>
                <th>Control</th>
              </tr>
            </thead>
            <tbody>
              {bookings.map((b) => (
                <tr key={b.id}>
                  <td style={{ fontWeight: 700 }}>{b.confirmationCode}</td>
                  <td>
                    <div style={{ fontWeight: 600 }}>{b.listingTitle}</div>
                    {b.messageToHost ? (
                      <div style={{ fontSize: 12, color: 'var(--muted)' }}>&ldquo;{b.messageToHost}&rdquo;</div>
                    ) : null}
                  </td>
                  <td>{b.hostName}</td>
                  <td>
                    {b.checkInLabel} → {b.checkOutLabel}
                  </td>
                  <td>{b.guests}</td>
                  <td style={{ fontWeight: 600 }}>${b.totalUsd.toLocaleString('en-US')}</td>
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
                  <td>
                    <div style={{ display: 'flex', gap: 6 }}>
                      {b.status !== 'confirmed' ? (
                        <button
                          className="btn btnDark btnSm"
                          onClick={() => updateStatus(b.id, 'confirmed')}
                        >
                          <Check size={13} /> Approve
                        </button>
                      ) : null}
                      {b.status !== 'cancelled' ? (
                        <button
                          className="btn btnDanger btnSm"
                          onClick={() => updateStatus(b.id, 'cancelled')}
                        >
                          <X size={13} /> Cancel
                        </button>
                      ) : null}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </AdminShell>
  );
}
