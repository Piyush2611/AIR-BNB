'use client';

import React, { useCallback, useEffect, useState } from 'react';
import { Trash2 } from 'lucide-react';
import { AdminShell } from '@/components/AdminShell';
import { adminFetch } from '@/lib/api';

interface ReviewRow {
  id: string;
  reviewerName: string;
  reviewerLocation: string;
  rating: number;
  dateLabel: string;
  comment: string;
  listing?: { title: string; location: string };
}

export default function ReviewsPage() {
  const [reviews, setReviews] = useState<ReviewRow[]>([]);
  const [q, setQ] = useState('');

  const load = useCallback(async () => {
    const res = await adminFetch<{ reviews: ReviewRow[] }>('/admin/reviews');
    setReviews(res.reviews);
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const remove = async (id: string) => {
    if (!confirm('Remove this review?')) return;
    await adminFetch(`/admin/reviews/${id}`, { method: 'DELETE' });
    await load();
  };

  const visible = reviews.filter((r) =>
    `${r.reviewerName} ${r.comment} ${r.listing?.title ?? ''}`
      .toLowerCase()
      .includes(q.toLowerCase()),
  );

  return (
    <AdminShell>
      <div className="pageHeader">
        <div>
          <h1 className="pageTitle">Reviews Moderation</h1>
          <p className="pageSub">Inspect guest feedback and remove policy-violating reviews.</p>
        </div>
      </div>

      <div className="card">
        <div className="toolbar">
          <input
            className="input"
            placeholder="Search reviews by guest, comment, or stay…"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            style={{ maxWidth: 360 }}
          />
        </div>

        <div className="tableWrap">
          <table className="table">
            <thead>
              <tr>
                <th>Guest</th>
                <th>Stay</th>
                <th>Rating</th>
                <th>Comment</th>
                <th>Date</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {visible.map((r) => (
                <tr key={r.id}>
                  <td>
                    <div style={{ fontWeight: 600 }}>{r.reviewerName}</div>
                    <div style={{ fontSize: 12, color: 'var(--muted)' }}>{r.reviewerLocation}</div>
                  </td>
                  <td>{r.listing?.title ?? '—'}</td>
                  <td style={{ fontWeight: 700 }}>★ {r.rating}</td>
                  <td style={{ maxWidth: 360 }}>{r.comment}</td>
                  <td>{r.dateLabel}</td>
                  <td>
                    <button className="btn btnDanger btnSm" onClick={() => remove(r.id)}>
                      <Trash2 size={13} /> Delete
                    </button>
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
