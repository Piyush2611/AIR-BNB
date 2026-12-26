'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { adminFetch, setAdminToken } from '@/lib/api';

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState('admin@airbnb.local');
  const [password, setPassword] = useState('admin123');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await adminFetch<{ token: string }>('/admin/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email, password }),
      });
      setAdminToken(res.token);
      router.replace('/');
    } catch {
      setError('Invalid credentials or NestJS backend is not running on port 3000.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="loginWrap">
      <form className="loginCard" onSubmit={onSubmit}>
        <div className="brandRow" style={{ paddingLeft: 0, paddingBottom: 12 }}>
          <span className="brandDot">A</span>
          <span>Airbnb Admin</span>
        </div>
        <p style={{ color: 'var(--muted)', fontSize: 14, marginBottom: 22 }}>
          Sign in to control stays, hotels, bookings, hosts, and Redis cache.
        </p>

        <div className="formGroup" style={{ marginBottom: 14 }}>
          <label className="label">Admin Email</label>
          <input
            className="input"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
        </div>

        <div className="formGroup" style={{ marginBottom: 18 }}>
          <label className="label">Password</label>
          <input
            className="input"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
        </div>

        {error ? (
          <p style={{ color: 'var(--danger)', fontSize: 13, marginBottom: 14 }}>{error}</p>
        ) : null}

        <button className="btn btnBrand" style={{ width: '100%' }} disabled={loading}>
          {loading ? 'Signing in…' : 'Sign in to Admin Panel'}
        </button>

        <p style={{ fontSize: 12, color: 'var(--muted)', marginTop: 14, textAlign: 'center' }}>
          Dev default: admin@airbnb.local / admin123
        </p>
      </form>
    </div>
  );
}
