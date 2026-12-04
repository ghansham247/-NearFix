import { useCallback, useEffect, useState } from 'react';
import api, { errMsg } from '../api.js';
import StatusBadge from '../components/StatusBadge.jsx';
import ServicePicker from '../components/ServicePicker.jsx';
import ReviewStars from '../components/ReviewStars.jsx';
import Alert from '../components/Alert.jsx';
import { fmtDateTime, getPosition } from '../utils.js';
import { useAuth } from '../context/AuthContext.jsx';

function Requests() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = useCallback(() => {
    api.get('/bookings/my').then((r) => setBookings(r.data.bookings)).catch((e) => setError(errMsg(e))).finally(() => setLoading(false));
  }, []);
  useEffect(load, [load]);

  const act = async (id, status) => {
    try {
      await api.put(`/bookings/${id}/status`, { status });
      load();
    } catch (e) {
      setError(errMsg(e));
    }
  };

  if (loading) return <div className="center muted">Loading...</div>;
  return (
    <>
      <Alert onClose={() => setError('')}>{error}</Alert>
      {bookings.length === 0 && <div className="card center muted">No booking requests yet. Complete your profile so customers can find you.</div>}
      <div className="list">
        {bookings.map((b) => (
          <div className="card booking-item" key={b._id}>
            <div className="bi-head">
              <h3>{b.service?.icon} {b.service?.name} for {b.customer?.name}</h3>
              <StatusBadge status={b.status} />
            </div>
            <div className="bi-grid">
              <div><span className="muted small">When</span><b>{fmtDateTime(b.scheduledAt)}</b></div>
              <div><span className="muted small">Address</span><b>{b.address}</b></div>
              <div><span className="muted small">Customer phone</span><b>{b.customer?.phone || '-'}</b></div>
            </div>
            {b.notes && <p className="muted small">Notes: {b.notes}</p>}
            <div className="actions">
              {b.status === 'pending' && (
                <>
                  <button className="btn btn-success btn-sm" onClick={() => act(b._id, 'accepted')}>Accept</button>
                  <button className="btn btn-danger btn-sm" onClick={() => act(b._id, 'rejected')}>Reject</button>
                </>
              )}
              {b.status === 'accepted' && <button className="btn btn-primary btn-sm" onClick={() => act(b._id, 'completed')}>Mark completed</button>}
            </div>
          </div>
        ))}
      </div>
    </>
  );
}

function ProfileEditor() {
  const [form, setForm] = useState(null);
  const [services, setServices] = useState([]);
  const [meta, setMeta] = useState({});
  const [coords, setCoords] = useState(null);
  const [msg, setMsg] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    api.get('/providers/me/profile').then((r) => {
      const p = r.data.provider;
      setForm({
        name: p.user?.name || '', headline: p.headline || '', bio: p.bio || '', experience: p.experience, hourlyRate: p.hourlyRate,
        workingHours: p.workingHours || '', city: p.city || '', address: p.address || '', photo: p.photo || '', available: p.available,
      });
      setServices(p.services.map((s) => s._id));
      setMeta({ verified: p.verified, ratingAvg: p.ratingAvg, ratingCount: p.ratingCount, hasLocation: Boolean(p.location) });
    }).catch((e) => setError(errMsg(e)));
  }, []);

  if (!form) return error ? <Alert>{error}</Alert> : <div className="center muted">Loading...</div>;
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const save = async (e) => {
    e.preventDefault();
    setBusy(true);
    setMsg('');
    setError('');
    try {
      await api.put('/providers/me/profile', { ...form, services, ...(coords || {}) });
      setMsg('Profile saved');
    } catch (err) {
      setError(errMsg(err));
    } finally {
      setBusy(false);
    }
  };

  const locate = async () => {
    try {
      setCoords(await getPosition());
    } catch (e) {
      setError(e.message);
    }
  };

  return (
    <form className="card form-card wide" onSubmit={save}>
      <div className="pc-meta">
        <span className={`badge ${meta.verified ? 'badge-completed' : 'badge-pending'}`}>{meta.verified ? '✔ Verified' : 'Verification pending'}</span>
        <span><ReviewStars value={meta.ratingAvg} size={15} /> {meta.ratingCount} review{meta.ratingCount === 1 ? '' : 's'}</span>
      </div>
      <Alert type="success" onClose={() => setMsg('')}>{msg}</Alert>
      <Alert onClose={() => setError('')}>{error}</Alert>
      <div className="row">
        <label>Name<input value={form.name} onChange={set('name')} required /></label>
        <label>Headline<input value={form.headline} onChange={set('headline')} maxLength={120} /></label>
      </div>
      <label>About you<textarea rows="3" value={form.bio} onChange={set('bio')} maxLength={1000} /></label>
      <div><div className="label-text">Services you offer</div><ServicePicker value={services} onChange={setServices} /></div>
      <div className="row">
        <label>Experience (years)<input type="number" min="0" max="60" value={form.experience} onChange={set('experience')} /></label>
        <label>Hourly rate (₹)<input type="number" min="0" value={form.hourlyRate} onChange={set('hourlyRate')} /></label>
        <label>Working hours<input value={form.workingHours} onChange={set('workingHours')} /></label>
      </div>
      <div className="row">
        <label>City<input value={form.city} onChange={set('city')} /></label>
        <label>Area / address<input value={form.address} onChange={set('address')} /></label>
      </div>
      <label>Photo URL (optional)<input value={form.photo} onChange={set('photo')} placeholder="https://..." /></label>
      <label className="check"><input type="checkbox" checked={form.available} onChange={(e) => setForm({ ...form, available: e.target.checked })} /> I am available for new bookings</label>
      <button type="button" className={`btn ${coords || meta.hasLocation ? 'btn-success' : 'btn-outline'}`} onClick={locate}>
        {coords ? '📍 New location captured (save to apply)' : meta.hasLocation ? '📍 Location set - click to update' : '📍 Set my location (needed for "near me" search)'}
      </button>
      <button className="btn btn-primary" disabled={busy}>{busy ? 'Saving...' : 'Save profile'}</button>
    </form>
  );
}

export default function ProviderDashboard() {
  const { user } = useAuth();
  const [tab, setTab] = useState('requests');
  return (
    <div className="container section">
      <h1>Provider dashboard</h1>
      <p className="muted">Welcome, {user.name}. Accept jobs and keep your profile up to date.</p>
      <div className="tabs">
        <button className={tab === 'requests' ? 'active' : ''} onClick={() => setTab('requests')}>Booking requests</button>
        <button className={tab === 'profile' ? 'active' : ''} onClick={() => setTab('profile')}>My profile</button>
      </div>
      {tab === 'requests' ? <Requests /> : <ProfileEditor />}
    </div>
  );
}
