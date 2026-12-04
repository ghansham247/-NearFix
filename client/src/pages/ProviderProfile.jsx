import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import api, { errMsg } from '../api.js';
import ReviewStars from '../components/ReviewStars.jsx';
import BookingForm from '../components/BookingForm.jsx';
import Alert from '../components/Alert.jsx';
import { inr, fmtDate, mapsLink } from '../utils.js';

export default function ProviderProfile() {
  const { id } = useParams();
  const [data, setData] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    setData(null);
    api.get(`/providers/${id}`).then((res) => setData(res.data)).catch((e) => setError(errMsg(e)));
  }, [id]);

  if (error) return <div className="container section"><Alert>{error}</Alert><Link to="/search">← Back to search</Link></div>;
  if (!data) return <div className="center muted">Loading...</div>;

  const { provider: p, reviews } = data;
  const name = p.user?.name || 'Provider';

  return (
    <div className="container section">
      <Link to="/search" className="muted">← Back to search</Link>
      <div className="profile-grid">
        <div>
          <div className="card profile-head">
            {p.photo ? <img className="avatar avatar-lg" src={p.photo} alt={name} /> : <div className="avatar avatar-lg avatar-fallback">{name[0]}</div>}
            <div>
              <h1>{name} {p.verified && <span className="verified">✔ Verified</span>}</h1>
              <div className="muted">{p.headline}</div>
              <div className="pc-meta">
                <span><ReviewStars value={p.ratingAvg} /> <b>{p.ratingCount ? p.ratingAvg.toFixed(1) : 'New'}</b> {p.ratingCount > 0 && <span className="muted">({p.ratingCount} reviews)</span>}</span>
              </div>
            </div>
          </div>

          <div className="card">
            <h3>About</h3>
            <p>{p.bio || 'No description added yet.'}</p>
            <div className="chips">
              {p.services.map((s) => <span className="chip" key={s._id}>{s.icon} {s.name}</span>)}
            </div>
            <div className="facts">
              <div><span className="muted small">Rate</span><b>{inr(p.hourlyRate)} / hour</b></div>
              <div><span className="muted small">Experience</span><b>{p.experience} years</b></div>
              <div><span className="muted small">Working hours</span><b>{p.workingHours}</b></div>
              <div><span className="muted small">Availability</span><b>{p.available ? '🟢 Available' : '🔴 Busy'}</b></div>
              <div><span className="muted small">Area</span><b>{p.address || p.city || '-'}</b></div>
              <div><span className="muted small">Member since</span><b>{fmtDate(p.user?.createdAt || p.createdAt)}</b></div>
            </div>
            <a className="btn btn-outline btn-sm" href={mapsLink(p)} target="_blank" rel="noreferrer">📍 View on Google Maps</a>
          </div>

          <div className="card">
            <h3>Reviews ({reviews.length})</h3>
            {reviews.length === 0 && <p className="muted">No reviews yet. Be the first to book and review.</p>}
            {reviews.map((r) => (
              <div className="review" key={r._id}>
                <div className="review-head">
                  <b>{r.customer?.name || 'Customer'}</b>
                  <ReviewStars value={r.rating} size={14} />
                  <span className="muted small">{fmtDate(r.createdAt)}</span>
                </div>
                {r.comment && <p>{r.comment}</p>}
              </div>
            ))}
          </div>
        </div>

        <aside><BookingForm provider={p} /></aside>
      </div>
    </div>
  );
}
