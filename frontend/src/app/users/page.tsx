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
  bio: string;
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
  const [editing, setEditing] = useState<string | null>(null);
  const [form, setForm] = useState<{ name: string; fullName: string; avatar: string; livesIn: string; bio: string } | null>(null);
  const [error, setError] = useState('');
  const [guests, setGuests] = useState<GuestRow[]>([]);

  const load = useCallback(async () => {
    const res = await adminFetch<{ hosts: HostRow[]; guests: GuestRow[] }>('/admin/users');
    setHosts(res.hosts);
    setGuests(res.guests);
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const openHost = (host?: HostRow) => {
    setEditing(host?.id ?? null);
    setForm(host ? { name: host.name, fullName: host.fullName, avatar: host.avatar, livesIn: host.livesIn, bio: host.bio } :
      { name: '', fullName: '', avatar: '', livesIn: '', bio: '' });
    setError('');
  };

  const saveHost = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!form) return;
    try {
      await adminFetch(editing ? `/admin/hosts/${editing}` : '/admin/hosts', {
        method: editing ? 'PATCH' : 'POST', body: JSON.stringify(form),
      });
      setForm(null);
      await load();
    } catch (err) { setError(err instanceof Error ? err.message : 'Unable to save host'); }
  };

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
          <p className="pageSub">Manage host profiles and Superhost badges.</p>
        </div>
        <button className="btn btnBrand" onClick={() => openHost()}>Add host</button>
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
                <th>Actions</th>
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
                  <td><button className="btn btnOutline btnSm" onClick={() => openHost(h)}>Edit</button></td>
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
      {form && (
        <div className="modalBackdrop"><div className="modal">
          <h2>{editing ? 'Edit host' : 'Add host'}</h2>
          <form className="formGrid" onSubmit={saveHost}>
            {(['name', 'fullName', 'avatar', 'livesIn', 'bio'] as const).map(field => (
              <label key={field} className="formGroup formGroupFull">
                <span className="label">{{ name: 'Display name', fullName: 'Full name', avatar: 'Avatar URL', livesIn: 'Lives in', bio: 'Bio' }[field]}</span>
                <input className="input" required={field !== 'avatar' && field !== 'bio'} value={form[field]}
                  onChange={e => setForm({ ...form, [field]: e.target.value })} />
              </label>
            ))}
            {error && <p>{error}</p>}
            <button type="button" className="btn btnOutline" onClick={() => setForm(null)}>Cancel</button>
            <button type="submit" className="btn btnBrand">Save host</button>
          </form>
        </div></div>
      )}
    </AdminShell>
  );
}
