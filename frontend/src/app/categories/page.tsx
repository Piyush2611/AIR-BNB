'use client';

import React, { useCallback, useEffect, useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { AdminShell } from '@/components/AdminShell';
import { adminFetch } from '@/lib/api';

interface Category {
  id: string;
  label: string;
  icon: string;
}

export default function CategoriesPage() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [id, setId] = useState('');
  const [label, setLabel] = useState('');
  const [icon, setIcon] = useState('sparkles-outline');

  const load = useCallback(async () => {
    const res = await adminFetch<{ categories: Category[] }>('/admin/categories');
    setCategories(res.categories);
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const add = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!id.trim() || !label.trim()) return;
    await adminFetch('/admin/categories', {
      method: 'POST',
      body: JSON.stringify({ id: id.trim(), label: label.trim(), icon: icon.trim() }),
    });
    setId('');
    setLabel('');
    await load();
  };

  const remove = async (catId: string) => {
    await adminFetch(`/admin/categories/${catId}`, { method: 'DELETE' });
    await load();
  };

  return (
    <AdminShell>
      <div className="pageHeader">
        <div>
          <h1 className="pageTitle">Categories</h1>
          <p className="pageSub">Controls the horizontal icon filter bar on the mobile Explore screen.</p>
        </div>
      </div>

      <div className="grid2">
        <div className="card">
          <h2 style={{ fontSize: 17, fontWeight: 700, marginBottom: 14 }}>
            Active Categories ({categories.length})
          </h2>
          <div className="tableWrap">
            <table className="table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Label</th>
                  <th>Ionicons Icon</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {categories.map((c) => (
                  <tr key={c.id}>
                    <td style={{ fontWeight: 600 }}>{c.id}</td>
                    <td>{c.label}</td>
                    <td style={{ color: 'var(--muted)', fontSize: 13 }}>{c.icon}</td>
                    <td>
                      <button className="btn btnDanger btnSm" onClick={() => remove(c.id)}>
                        <Trash2 size={13} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <form className="card" onSubmit={add} style={{ alignSelf: 'start' }}>
          <h2 style={{ fontSize: 17, fontWeight: 700, marginBottom: 14 }}>Add Category</h2>
          <div className="formGroup" style={{ marginBottom: 12 }}>
            <label className="label">Slug ID (e.g. mountains)</label>
            <input
              className="input"
              value={id}
              onChange={(e) => setId(e.target.value)}
              required
            />
          </div>
          <div className="formGroup" style={{ marginBottom: 12 }}>
            <label className="label">Label (e.g. Mountains)</label>
            <input
              className="input"
              value={label}
              onChange={(e) => setLabel(e.target.value)}
              required
            />
          </div>
          <div className="formGroup" style={{ marginBottom: 16 }}>
            <label className="label">Ionicons name (for Mobile)</label>
            <input
              className="input"
              value={icon}
              onChange={(e) => setIcon(e.target.value)}
              required
            />
          </div>
          <button className="btn btnBrand" style={{ width: '100%' }}>
            <Plus size={15} /> Add Category
          </button>
        </form>
      </div>
    </AdminShell>
  );
}
