import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api, { errMsg } from '../api.js';
import StatusBadge from '../components/StatusBadge.jsx';
import ReviewStars from '../components/ReviewStars.jsx';
import Alert from '../components/Alert.jsx';
import { fmtDateTime, inr } from '../utils.js';

function ReviewForm({ booking, onDone }) {
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      await api.post('/reviews', { bookingId: booking._id, rating, comment });
      onDone();
    } catch (err) {
      setError(errMsg(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <form className="review-form" onSubmit={submit}>
      <b>Rate this job</b>
      <ReviewStars value={rating} onChange={setRating} size={26} />
      <textarea rows="2" placeholder="Share your experience (optional)" value={comment} onChange={(e) => setComment(e.target.value)} maxLength={600} />
      <Alert>{error}</Alert>
      <button className="btn btn-primary btn-sm" disabled={busy}>{busy ? 'Submitting...' : 'Submit review'}</button>
    </form>
  );
}

export default function MyBookings() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filter, setFilter] = useState('all');

  const load = useCallback(() => {
    api.get('/bookings/my').then((r) => setBookings(r.data.bookings)).catch((e) => setError(errMsg(e))).finally(() => setLoading(false));
  }, []);
  useEffect(load, [load]);

  const cancel = async (id) => {
    if (!window.confirm('Cancel this booking?')) return;
    try {
      await api.put(`/bookings/${id}/status`, { status: 'cancelled' });
      load();
    } catch (e) {
      setError(errMsg(e));
    }
  };

  const shown = filter === 'all' ? bookings : bookings.filter((b) => b.status === filter);

  return (
    <div className="container section">
      <h1>My bookings</h1>
      <div className="tabs">
        {['all', 'pending', 'accepted', 'completed', 'rejected', 'cancelled'].map((s) => (
          <button key={s} className={filter === s ? 'active' : ''} onClick={() => setFilter(s)}>{s}</button>
        ))}
      </div>
      <Alert onClose={() => setError('')}>{error}</Alert>
      {loading ? <div className="center muted">Loading...</div> : shown.length === 0 ? (
        <div className="card center"><p className="muted">No bookings here yet.</p><Link to="/search" className="btn btn-primary">Find a provider</Link></div>
      ) : (
        <div className="list">
          {shown.map((b) => (
            <div className="card booking-item" key={b._id}>
              <div className="bi-head">
                <h3>{b.service?.icon} {b.service?.name} <span className="muted">with</span> <Link to={`/providers/${b.provider?._id}`}>{b.provider?.user?.name}</Link></h3>
                <StatusBadge status={b.status} />
              </div>
              <div className="bi-grid">
                <div><span className="muted small">When</span><b>{fmtDateTime(b.scheduledAt)}</b></div>
                <div><span className="muted small">Address</span><b>{b.address}</b></div>
                <div><span className="muted small">Rate</span><b>{inr(b.provider?.hourlyRate)} / hr</b></div>
                {b.status === 'accepted' && b.provider?.user?.phone && <div><span className="muted small">Provider phone</span><b>{b.provider.user.phone}</b></div>}
              </div>
              {b.notes && <p className="muted small">Notes: {b.notes}</p>}
              {['pending', 'accepted'].includes(b.status) && <button className="btn btn-outline btn-sm" onClick={() => cancel(b._id)}>Cancel booking</button>}
              {b.status === 'completed' && !b.reviewed && <ReviewForm booking={b} onDone={load} />}
              {b.status === 'completed' && b.reviewed && <p className="muted small">✔ You reviewed this job. Thank you!</p>}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
