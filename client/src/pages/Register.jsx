import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { errMsg } from '../api.js';
import { getPosition } from '../utils.js';
import Alert from '../components/Alert.jsx';
import ServicePicker from '../components/ServicePicker.jsx';

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const [role, setRole] = useState(params.get('role') === 'provider' ? 'provider' : 'customer');
  const [form, setForm] = useState({ name: '', email: '', password: '', phone: '', city: '', headline: '', bio: '', experience: 1, hourlyRate: 300, address: '' });
  const [services, setServices] = useState([]);
  const [coords, setCoords] = useState(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const useMyLocation = async () => {
    try {
      setCoords(await getPosition());
    } catch (e) {
      setError(e.message);
    }
  };

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    if (role === 'provider' && services.length === 0) return setError('Please select at least one service you offer');
    setBusy(true);
    try {
      const payload = { ...form, role, ...(coords || {}) };
      if (role === 'provider') payload.services = services;
      const user = await register(payload);
      navigate(user.role === 'provider' ? '/dashboard' : '/search', { replace: true });
    } catch (err) {
      setError(errMsg(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="container narrow section">
      <form className="card form-card" onSubmit={submit}>
        <h1>Create your account</h1>
        <div className="tabs">
          <button type="button" className={role === 'customer' ? 'active' : ''} onClick={() => setRole('customer')}>I need a service</button>
          <button type="button" className={role === 'provider' ? 'active' : ''} onClick={() => setRole('provider')}>I am a provider</button>
        </div>
        <Alert onClose={() => setError('')}>{error}</Alert>
        <label>Full name<input value={form.name} onChange={set('name')} required maxLength={80} /></label>
        <label>Email<input type="email" value={form.email} onChange={set('email')} required /></label>
        <label>Password (min 6 characters)<input type="password" value={form.password} onChange={set('password')} required minLength={6} /></label>
        <div className="row">
          <label>Phone<input value={form.phone} onChange={set('phone')} placeholder="10-digit mobile" /></label>
          <label>City<input value={form.city} onChange={set('city')} placeholder="e.g. Pune" required /></label>
        </div>

        {role === 'provider' && (
          <>
            <label>Headline<input value={form.headline} onChange={set('headline')} placeholder="e.g. Expert plumber for leaks and fittings" maxLength={120} /></label>
            <div>
              <div className="label-text">Services you offer</div>
              <ServicePicker value={services} onChange={setServices} />
            </div>
            <div className="row">
              <label>Experience (years)<input type="number" min="0" max="60" value={form.experience} onChange={set('experience')} /></label>
              <label>Hourly rate (₹)<input type="number" min="0" value={form.hourlyRate} onChange={set('hourlyRate')} /></label>
            </div>
            <label>Area / address<input value={form.address} onChange={set('address')} placeholder="e.g. Narhe, Pune" /></label>
            <label>About you<textarea rows="3" value={form.bio} onChange={set('bio')} maxLength={1000} /></label>
            <button type="button" className={`btn ${coords ? 'btn-success' : 'btn-outline'}`} onClick={useMyLocation}>
              {coords ? '📍 Location saved ✓' : '📍 Use my current location (for "near me" search)'}
            </button>
          </>
        )}

        <button className="btn btn-primary btn-block" disabled={busy}>{busy ? 'Creating account...' : 'Sign up'}</button>
        <p className="muted center">Already registered? <Link to="/login">Log in</Link></p>
      </form>
    </div>
  );
}
