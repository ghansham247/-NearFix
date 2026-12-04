import { Link } from 'react-router-dom';
import ReviewStars from './ReviewStars.jsx';
import { inr } from '../utils.js';

export default function ProviderCard({ provider: p }) {
  const name = p.user?.name || 'Provider';
  return (
    <article className="card provider-card">
      <div className="pc-top">
        {p.photo ? <img className="avatar" src={p.photo} alt={name} /> : <div className="avatar avatar-fallback">{name[0]}</div>}
        <div>
          <h3>
            {name} {p.verified && <span className="verified" title="Verified by NearFix">✔ Verified</span>}
          </h3>
          <div className="muted small">{p.headline || 'Local service professional'}</div>
        </div>
      </div>
      <div className="chips">
        {(p.services || []).map((s) => <span className="chip" key={s._id}>{s.icon} {s.name}</span>)}
      </div>
      <div className="pc-meta">
        <span><ReviewStars value={p.ratingAvg} size={15} /> <b>{p.ratingCount ? p.ratingAvg.toFixed(1) : 'New'}</b> {p.ratingCount > 0 && <span className="muted">({p.ratingCount})</span>}</span>
        <span>{p.experience} yrs exp</span>
        <span>📍 {p.city || '-'}{p.distanceKm !== undefined && ` · ${p.distanceKm} km`}</span>
      </div>
      <div className="pc-bottom">
        <div><span className="price">{inr(p.hourlyRate)}</span><span className="muted small"> / hour</span></div>
        {!p.available && <span className="badge badge-cancelled">Busy</span>}
        <Link to={`/providers/${p._id}`} className="btn btn-primary btn-sm">View profile</Link>
      </div>
    </article>
  );
}
