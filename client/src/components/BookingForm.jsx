import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api, { errMsg } from '../api.js';
import { useAuth } from '../context/AuthContext.jsx';
import { nowLocalInput } from '../utils.js';
import Alert from './Alert.jsx';

export default function BookingForm({ provider }) {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ serviceId: provider.services?.[0]?._id || '', scheduledAt: '', address: '', notes: '' });
  const [error, setError] = useState('');
  const [done, setDone] = useState(false);
  const [busy, setBusy] = useState(false);

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  if (!user) {
    return (
      <div className="card booking-card">
        <h3>Book this provider</h3>
        <p className="muted">Please log in as a customer to send a booking request.</p>
        <Link to="/login" state={{ from: `/providers/${provider._id}` }} className="btn btn-primary">Log in</Link>{' '}
        <Link to="/register" className="btn btn-outline">Create account</Link>
      </div>
    );
  }
  if (user.role !== 'customer') {
    return <div className="card booking-card"><h3>Book this provider</h3><p className="muted">Only customer accounts can book services.</p></div>;
  }
  if (done) {
    return (
      <div className="card booking-card">
        <Alert type="success">Request sent! The provider will accept or reject it shortly.</Alert>
        <button className="btn btn-primary" onClick={() => navigate('/my-bookings')}>Go to My Bookings</button>
      </div>
    );
  }

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      await api.post('/bookings', { providerId: provider._id, ...form, scheduledAt: new Date(form.scheduledAt).toISOString() });
      setDone(true);
    } catch (err) {
      setError(errMsg(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <form className="card booking-card" onSubmit={submit}>
      <h3>Book this provider</h3>
      <Alert onClose={() => setError('')}>{error}</Alert>
      <label>Service
        <select value={form.serviceId} onChange={set('serviceId')} required>
          {(provider.services || []).map((s) => <option key={s._id} value={s._id}>{s.name}</option>)}
        </select>
      </label>
      <label>Date &amp; time
        <input type="datetime-local" min={nowLocalInput()} value={form.scheduledAt} onChange={set('scheduledAt')} required />
      </label>
      <label>Service address
        <input value={form.address} onChange={set('address')} placeholder="Flat / street / area" required maxLength={300} />
      </label>
      <label>Notes (optional)
        <textarea rows="3" value={form.notes} onChange={set('notes')} placeholder="Describe the problem" maxLength={500} />
      </label>
      <button className="btn btn-primary btn-block" disabled={busy || !provider.available}>
        {provider.available ? (busy ? 'Sending...' : 'Send booking request') : 'Provider is busy right now'}
      </button>
    </form>
  );
}
