'use client';

import React, { useCallback, useEffect, useState } from 'react';
import { Award } from 'lucide-react';
import { AdminShell } from '@/components/AdminShell';
import { adminFetch } from '@/lib/api';

interface HostRow {
  id: string;
  name: string;
  fullName: string;
  avatar: string;
  isSuperhost: boolean;
  yearsHosting: number;
  reviewCount: number;
  rating: number;
  livesIn: string;
  _count?: { listings: number };
}

interface GuestRow {
  id: string;
  name: string;
  email: string;
  countryCode: string;
  phoneNumber: string;
  verified: boolean;
}

export default function UsersPage() {
  const [hosts, setHosts] = useState<HostRow[]>([]);
  const [guests, setGuests] = useState<GuestRow[]>([]);

  const load = useCallback(async () => {
    const res = await adminFetch<{ hosts: HostRow[]; guests: GuestRow[] }>('/admin/users');
    setHosts(res.hosts);
    setGuests(res.guests);
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const toggleSuperhost = async (host: HostRow) => {
    await adminFetch(`/admin/hosts/${host.id}`, {
      method: 'PATCH',
      body: JSON.stringify({ isSuperhost: !host.isSuperhost }),
    });
    await load();
  };

  return (
    <AdminShell>
      <div className="pageHeader">
        <div>
          <h1 className="pageTitle">Hosts & Users</h1>
          <p className="pageSub">Manage Superhost badges and inspect registered travellers.</p>
        </div>
      </div>

      <div className="card" style={{ marginBottom: 20 }}>
        <h2 style={{ fontSize: 17, fontWeight: 700, marginBottom: 14 }}>Hosts ({hosts.length})</h2>
        <div className="tableWrap">
          <table className="table">
            <thead>
              <tr>
                <th>Host</th>
                <th>Lives in</th>
                <th>Stays</th>
                <th>Rating</th>
                <th>Reviews</th>
                <th>Superhost</th>
              </tr>
            </thead>
            <tbody>
              {hosts.map((h) => (
                <tr key={h.id}>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                      <img
                        src={h.avatar}
                        alt=""
                        style={{ width: 38, height: 38, borderRadius: '50%', objectFit: 'cover' }}
                      />
                      <div>
                        <div style={{ fontWeight: 600 }}>{h.fullName}</div>
                        <div style={{ fontSize: 12, color: 'var(--muted)' }}>
                          {h.yearsHosting} yrs hosting
                        </div>
                      </div>
                    </div>
                  </td>
                  <td>{h.livesIn}</td>
                  <td>{h._count?.listings ?? 0}</td>
                  <td>★ {h.rating.toFixed(1)}</td>
                  <td>{h.reviewCount}</td>
                  <td>
                    <button
                      className={`badge ${h.isSuperhost ? 'badgeSuccess' : 'badgeNeutral'}`}
                      style={{ cursor: 'pointer' }}
                      onClick={() => toggleSuperhost(h)}
                    >
                      <Award size={12} /> {h.isSuperhost ? 'Superhost' : 'Standard'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="card">
        <h2 style={{ fontSize: 17, fontWeight: 700, marginBottom: 14 }}>Guests ({guests.length})</h2>
        <div className="tableWrap">
          <table className="table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Email</th>
                <th>Phone</th>
                <th>Verification</th>
              </tr>
            </thead>
            <tbody>
              {guests.map((g) => (
                <tr key={g.id}>
                  <td style={{ fontWeight: 600 }}>{g.name}</td>
                  <td>{g.email}</td>
                  <td>
                    {g.countryCode} {g.phoneNumber}
                  </td>
                  <td>
                    <span className={`badge ${g.verified ? 'badgeSuccess' : 'badgeWarn'}`}>
                      {g.verified ? 'OTP Verified' : 'Unverified'}
                    </span>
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
