import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import api, { errMsg } from '../api.js';
import SearchBar from '../components/SearchBar.jsx';
import ProviderCard from '../components/ProviderCard.jsx';
import Alert from '../components/Alert.jsx';

export default function Search() {
  const [params, setParams] = useSearchParams();
  const [providers, setProviders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const query = Object.fromEntries(params.entries());
  const hasCoords = Boolean(query.lat && query.lng);

  useEffect(() => {
    setLoading(true);
    setError('');
    api
      .get('/providers', { params: Object.fromEntries(new URLSearchParams(params.toString())) })
      .then((res) => setProviders(res.data.providers))
      .catch((e) => setError(errMsg(e)))
      .finally(() => setLoading(false));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [params.toString()]);

  const update = (patch) => {
    const next = new URLSearchParams(params);
    Object.entries(patch).forEach(([k, v]) => (v === '' || v === null || v === undefined ? next.delete(k) : next.set(k, v)));
    setParams(next);
  };

  return (
    <div className="container section">
      <h1>Find service providers</h1>
      <SearchBar key={params.toString()} initial={query} onSearch={update} />

      <div className="filters">
        <label>Sort by
          <select value={query.sort || (hasCoords ? 'distance' : 'rating')} onChange={(e) => update({ sort: e.target.value })}>
            <option value="rating">Top rated</option>
            <option value="price">Lowest price</option>
            <option value="experience">Most experienced</option>
            {hasCoords && <option value="distance">Nearest</option>}
          </select>
        </label>
        <label>Min rating
          <select value={query.minRating || ''} onChange={(e) => update({ minRating: e.target.value })}>
            <option value="">Any</option>
            <option value="3">3+ ★</option>
            <option value="4">4+ ★</option>
            <option value="4.5">4.5+ ★</option>
          </select>
        </label>
        {hasCoords && (
          <label>Radius
            <select value={query.radius || '25'} onChange={(e) => update({ radius: e.target.value })}>
              {[5, 10, 25, 50, 100].map((r) => <option key={r} value={r}>{r} km</option>)}
            </select>
          </label>
        )}
        <label className="check">
          <input type="checkbox" checked={query.verified === 'true'} onChange={(e) => update({ verified: e.target.checked ? 'true' : '' })} />
          Verified only
        </label>
      </div>

      <Alert>{error}</Alert>
      {loading ? (
        <div className="center muted">Searching...</div>
      ) : providers.length === 0 ? (
        <div className="card center">
          <h3>No providers found</h3>
          <p className="muted">Try a different service, widen the radius or remove some filters.</p>
        </div>
      ) : (
        <>
          <p className="muted">{providers.length} provider{providers.length > 1 ? 's' : ''} found</p>
          <div className="grid grid-3">
            {providers.map((p) => <ProviderCard key={p._id} provider={p} />)}
          </div>
        </>
      )}
    </div>
  );
}
