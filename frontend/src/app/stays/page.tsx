'use client';

import React, { useCallback, useEffect, useState } from 'react';
import { Pencil, Plus, Trash2, X } from 'lucide-react';
import { AdminShell } from '@/components/AdminShell';
import { adminFetch } from '@/lib/api';
import { useLocalCurrency } from '@/lib/useLocalCurrency';

interface StayItem {
  id: string;
  title: string;
  subtitle: string;
  location: string;
  country: string;
  category: string;
  placeType: 'room' | 'entire_home';
  hostId: string;
  pricePerNight: number;
  cleaningFee: number;
  serviceFee: number;
  maxGuests: number;
  bedrooms: number;
  beds: number;
  bathrooms: number;
  isActive: boolean;
  isGuestFavourite: boolean;
  isRareFind: boolean;
  aboutSpace: string;
  images: string[];
  host?: { name: string } | null;
}

interface HostOption {
  id: string;
  name: string;
}

interface CatOption {
  id: string;
  label: string;
}

const EMPTY_FORM = {
  title: '',
  subtitle: '',
  location: '',
  country: '',
  category: 'omg',
  placeType: 'entire_home' as 'room' | 'entire_home',
  hostId: 'host-jan',
  pricePerNight: 220,
  cleaningFee: 25,
  serviceFee: 30,
  maxGuests: 4,
  bedrooms: 2,
  beds: 2,
  bathrooms: 1,
  isActive: true,
  isGuestFavourite: false,
  isRareFind: false,
  aboutSpace: '',
  imageUrl: 'https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=1200&q=85',
};

export default function StaysPage() {
  const { formatPrice, currency, rate, hasRate } = useLocalCurrency();
  const [localPrice, setLocalPrice] = useState<string | null>(null);
  const [items, setItems] = useState<StayItem[]>([]);
  const [hosts, setHosts] = useState<HostOption[]>([]);
  const [categories, setCategories] = useState<CatOption[]>([]);
  const [q, setQ] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    const qs = new URLSearchParams();
    if (q.trim()) qs.set('q', q.trim());
    if (statusFilter !== 'all') qs.set('status', statusFilter);
    const [listRes, usersRes, catRes] = await Promise.all([
      adminFetch<{ items: StayItem[] }>(`/admin/listings?${qs.toString()}`),
      adminFetch<{ hosts: HostOption[] }>('/admin/users'),
      adminFetch<{ categories: CatOption[] }>('/admin/categories'),
    ]);
    setItems(listRes.items);
    setHosts(usersRes.hosts);
    setCategories(catRes.categories);
  }, [q, statusFilter]);

  useEffect(() => {
    load();
  }, [load]);

  const openCreate = () => {
    setLocalPrice(null);
    setEditingId(null);
    setForm({ ...EMPTY_FORM, hostId: hosts[0]?.id ?? 'host-jan' });
    setModalOpen(true);
  };

  const openEdit = (stay: StayItem) => {
    setLocalPrice(null);
    setEditingId(stay.id);
    setForm({
      title: stay.title,
      subtitle: stay.subtitle,
      location: stay.location,
      country: stay.country,
      category: stay.category,
      placeType: stay.placeType,
      hostId: stay.hostId,
      pricePerNight: stay.pricePerNight,
      cleaningFee: stay.cleaningFee,
      serviceFee: stay.serviceFee,
      maxGuests: stay.maxGuests,
      bedrooms: stay.bedrooms,
      beds: stay.beds,
      bathrooms: stay.bathrooms,
      isActive: stay.isActive,
      isGuestFavourite: stay.isGuestFavourite,
      isRareFind: stay.isRareFind,
      aboutSpace: stay.aboutSpace,
      imageUrl: stay.images[0] ?? '',
    });
    setModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        title: form.title,
        subtitle: form.subtitle,
        location: form.location,
        country: form.country,
        category: form.category,
        placeType: form.placeType,
        hostId: form.hostId,
        pricePerNight: Number(form.pricePerNight),
        cleaningFee: Number(form.cleaningFee),
        serviceFee: Number(form.serviceFee),
        maxGuests: Number(form.maxGuests),
        bedrooms: Number(form.bedrooms),
        beds: Number(form.beds),
        bathrooms: Number(form.bathrooms),
        isActive: form.isActive,
        isGuestFavourite: form.isGuestFavourite,
        isRareFind: form.isRareFind,
        aboutSpace: form.aboutSpace,
        images: form.imageUrl.trim() ? [form.imageUrl.trim()] : undefined,
      };
      if (editingId) {
        await adminFetch(`/admin/listings/${editingId}`, {
          method: 'PATCH',
          body: JSON.stringify(payload),
        });
      } else {
        await adminFetch('/admin/listings', {
          method: 'POST',
          body: JSON.stringify(payload),
        });
      }
      setModalOpen(false);
      await load();
    } finally {
      setSaving(false);
    }
  };

  const toggleFlag = async (stay: StayItem, field: 'isActive' | 'isGuestFavourite') => {
    await adminFetch(`/admin/listings/${stay.id}`, {
      method: 'PATCH',
      body: JSON.stringify({ [field]: !stay[field] }),
    });
    await load();
  };

  const deleteStay = async (id: string) => {
    if (!confirm('Delete this stay permanently? This also clears cached feed data.')) return;
    await adminFetch(`/admin/listings/${id}`, { method: 'DELETE' });
    await load();
  };

  return (
    <AdminShell>
      <div className="pageHeader">
        <div>
          <h1 className="pageTitle">Stays & Hotels</h1>
          <p className="pageSub">Prices display in the stay's local currency when rates are available. Rates by <a href="https://www.exchangerate-api.com" target="_blank" rel="noreferrer">ExchangeRate-API</a>.</p>
        </div>
        <button className="btn btnBrand" onClick={openCreate}>
          <Plus size={16} /> Add Stay
        </button>
      </div>

      <div className="card">
        <div className="toolbar">
          <input
            className="input"
            placeholder="Search by title, city, or country…"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            style={{ maxWidth: 320 }}
          />
          <select
            className="select"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            style={{ maxWidth: 160 }}
          >
            <option value="all">All status</option>
            <option value="active">Live only</option>
            <option value="hidden">Hidden only</option>
          </select>
        </div>

        <div className="tableWrap">
          <table className="table">
            <thead>
              <tr>
                <th>Stay</th>
                <th>Location</th>
                <th>Host</th>
                <th>Price / night</th>
                <th>Capacity</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {items.map((stay) => (
                <tr key={stay.id}>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                      <img src={stay.images[0]} alt="" className="thumb" />
                      <div>
                        <div style={{ fontWeight: 600 }}>{stay.title}</div>
                        <div style={{ fontSize: 12, color: 'var(--muted)' }}>
                          {stay.category} · {stay.placeType === 'room' ? 'Room' : 'Entire home'}
                        </div>
                      </div>
                    </div>
                  </td>
                  <td>{stay.location}</td>
                  <td>{stay.host?.name ?? stay.hostId}</td>
                  <td style={{ fontWeight: 600 }}>{formatPrice(stay.pricePerNight, stay.country)}</td>
                  <td>
                    {stay.maxGuests}g · {stay.bedrooms}br
                  </td>
                  <td>
                    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                      <button
                        className={`badge ${stay.isActive ? 'badgeSuccess' : 'badgeDanger'}`}
                        style={{ border: 'none', cursor: 'pointer' }}
                        onClick={() => toggleFlag(stay, 'isActive')}
                      >
                        {stay.isActive ? 'Live' : 'Hidden'}
                      </button>
                      <button
                        className={`badge ${stay.isGuestFavourite ? 'badgeWarn' : 'badgeNeutral'}`}
                        style={{ cursor: 'pointer' }}
                        onClick={() => toggleFlag(stay, 'isGuestFavourite')}
                      >
                        {stay.isGuestFavourite ? '★ Fav' : 'Fav'}
                      </button>
                    </div>
                  </td>
                  <td>
                    <div style={{ display: 'flex', gap: 6 }}>
                      <button className="btn btnOutline btnSm" onClick={() => openEdit(stay)}>
                        <Pencil size={13} /> Edit
                      </button>
                      <button className="btn btnDanger btnSm" onClick={() => deleteStay(stay.id)}>
                        <Trash2 size={13} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {modalOpen ? (
        <div className="modalBackdrop">
          <div className="modal">
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 18 }}>
              <h2 style={{ fontSize: 20, fontWeight: 700 }}>
                {editingId ? 'Edit Stay / Hotel' : 'Create New Stay'}
              </h2>
              <button
                className="btn btnOutline btnSm"
                onClick={() => setModalOpen(false)}
                type="button"
              >
                <X size={16} />
              </button>
            </div>

            <form className="formGrid" onSubmit={handleSave}>
              <div className="formGroup formGroupFull">
                <label className="label">Title</label>
                <input
                  className="input"
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  required
                />
              </div>

              <div className="formGroup formGroupFull">
                <label className="label">Subtitle</label>
                <input
                  className="input"
                  placeholder="Entire cabin in Stege, Denmark"
                  value={form.subtitle}
                  onChange={(e) => setForm({ ...form, subtitle: e.target.value })}
                  required
                />
              </div>

              <div className="formGroup">
                <label className="label">Location</label>
                <input
                  className="input"
                  value={form.location}
                  onChange={(e) => setForm({ ...form, location: e.target.value })}
                  required
                />
              </div>

              <div className="formGroup">
                <label className="label">Country</label>
                <input
                  className="input"
                  value={form.country}
                  onChange={(e) => { setLocalPrice(null); setForm({ ...form, country: e.target.value }); }}
                  required
                />
              </div>

              <div className="formGroup">
                <label className="label">Category</label>
                <select
                  className="select"
                  value={form.category}
                  onChange={(e) => setForm({ ...form, category: e.target.value })}
                >
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.label}
                    </option>
                  ))}
                </select>
              </div>

              <div className="formGroup">
                <label className="label">Host</label>
                <select
                  className="select"
                  value={form.hostId}
                  onChange={(e) => setForm({ ...form, hostId: e.target.value })}
                >
                  {hosts.map((h) => (
                    <option key={h.id} value={h.id}>
                      {h.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="formGroup">
                <label className="label">Place Type</label>
                <select
                  className="select"
                  value={form.placeType}
                  onChange={(e) =>
                    setForm({ ...form, placeType: e.target.value as 'room' | 'entire_home' })
                  }
                >
                  <option value="entire_home">Entire home</option>
                  <option value="room">Room</option>
                </select>
              </div>

              <div className="formGroup">
                <label className="label">Price per night (USD base)</label>
                <input
                  className="input"
                  type="number"
                  min={1}
                  step="any"
                  value={form.pricePerNight}
                  onChange={(e) => { setLocalPrice(null); setForm({ ...form, pricePerNight: Number(e.target.value) }); }}
                  required
                />
              </div>

              {hasRate(form.country) && currency(form.country) !== 'USD' && (
                <div className="formGroup formGroupFull">
                  <label className="label">Local price per night ({currency(form.country)})</label>
                  <input className="input" type="number" min={0.01} step="any"
                    value={localPrice ?? (form.pricePerNight * rate(form.country)).toFixed(2)}
                    onChange={e => {
                      setLocalPrice(e.target.value);
                      const value = Number(e.target.value);
                      if (value > 0) setForm({ ...form, pricePerNight: Number((value / rate(form.country)).toFixed(6)) });
                    }} />
                </div>
              )}
              <div className="formGroup">
                <label className="label">Max guests</label>
                <input
                  className="input"
                  type="number"
                  min={1}
                  value={form.maxGuests}
                  onChange={(e) => setForm({ ...form, maxGuests: Number(e.target.value) })}
                  required
                />
              </div>

              <div className="formGroup">
                <label className="label">Bedrooms</label>
                <input
                  className="input"
                  type="number"
                  min={1}
                  value={form.bedrooms}
                  onChange={(e) => setForm({ ...form, bedrooms: Number(e.target.value) })}
                  required
                />
              </div>

              <div className="formGroup">
                <label className="label">Beds</label>
                <input
                  className="input"
                  type="number"
                  min={1}
                  value={form.beds}
                  onChange={(e) => setForm({ ...form, beds: Number(e.target.value) })}
                  required
                />
              </div>

              <div className="formGroup">
                <label className="label">Bathrooms</label>
                <input
                  className="input"
                  type="number"
                  min={1}
                  value={form.bathrooms}
                  onChange={(e) => setForm({ ...form, bathrooms: Number(e.target.value) })}
                  required
                />
              </div>

              <div className="formGroup formGroupFull">
                <label className="label">Cover Image URL</label>
                <input
                  className="input"
                  value={form.imageUrl}
                  onChange={(e) => setForm({ ...form, imageUrl: e.target.value })}
                />
              </div>

              <div className="formGroup formGroupFull">
                <label className="label">About this space</label>
                <textarea
                  className="textarea"
                  rows={3}
                  value={form.aboutSpace}
                  onChange={(e) => setForm({ ...form, aboutSpace: e.target.value })}
                />
              </div>

              <div className="formGroup formGroupFull" style={{ flexDirection: 'row', gap: 18 }}>
                <label style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 13 }}>
                  <input
                    type="checkbox"
                    checked={form.isActive}
                    onChange={(e) => setForm({ ...form, isActive: e.target.checked })}
                  />
                  Live on app
                </label>
                <label style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 13 }}>
                  <input
                    type="checkbox"
                    checked={form.isGuestFavourite}
                    onChange={(e) => setForm({ ...form, isGuestFavourite: e.target.checked })}
                  />
                  Guest favourite
                </label>
                <label style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 13 }}>
                  <input
                    type="checkbox"
                    checked={form.isRareFind}
                    onChange={(e) => setForm({ ...form, isRareFind: e.target.checked })}
                  />
                  Rare find
                </label>
              </div>

              <div className="formGroupFull" style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 8 }}>
                <button type="button" className="btn btnOutline" onClick={() => setModalOpen(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn btnBrand" disabled={saving}>
                  {saving ? 'Saving…' : editingId ? 'Save Changes' : 'Create Stay'}
                </button>
              </div>
            </form>
          </div>
        </div>
      ) : null}
    </AdminShell>
  );
}
