import { useState } from 'react';
import useServices from '../hooks/useServices.js';
import { getPosition } from '../utils.js';

// Search by service + area/keyword, optionally using the browser's location.
export default function SearchBar({ initial = {}, onSearch }) {
  const services = useServices();
  const [service, setService] = useState(initial.service || '');
  const [q, setQ] = useState(initial.q || '');
  const [coords, setCoords] = useState(initial.lat && initial.lng ? { lat: initial.lat, lng: initial.lng } : null);
  const [locating, setLocating] = useState(false);
  const [locError, setLocError] = useState('');

  const toggleLocation = async () => {
    if (coords) return setCoords(null);
    setLocating(true);
    setLocError('');
    try {
      setCoords(await getPosition());
    } catch (e) {
      setLocError(e.message);
    } finally {
      setLocating(false);
    }
  };

  const submit = (e) => {
    e.preventDefault();
    onSearch({ service, q, lat: coords ? coords.lat : '', lng: coords ? coords.lng : '' });
  };

  return (
    <form className="searchbar" onSubmit={submit}>
      <select value={service} onChange={(e) => setService(e.target.value)} aria-label="Service">
        <option value="">All services</option>
        {services.map((s) => (
          <option key={s._id} value={s.slug}>{s.icon} {s.name}</option>
        ))}
      </select>
      <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Area, city or keyword (e.g. Narhe)" aria-label="Area or keyword" />
      <button type="button" className={`btn ${coords ? 'btn-success' : 'btn-outline'}`} onClick={toggleLocation} disabled={locating}>
        {locating ? 'Locating...' : coords ? '📍 Near me ✓' : '📍 Near me'}
      </button>
      <button type="submit" className="btn btn-primary">Search</button>
      {locError && <div className="form-error">{locError}</div>}
    </form>
  );
}
