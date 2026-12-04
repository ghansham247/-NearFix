import { useCallback, useEffect, useState } from 'react';
import api, { errMsg } from '../api.js';
import { clearServicesCache } from '../hooks/useServices.js';
import StatusBadge from '../components/StatusBadge.jsx';
import Alert from '../components/Alert.jsx';
import { fmtDateTime } from '../utils.js';

// Small helper: loads a list from an admin endpoint.
function useList(url, key) {
  const [items, setItems] = useState([]);
  const [error, setError] = useState('');
  const load = useCallback(() => {
    api.get(url).then((r) => setItems(r.data[key])).catch((e) => setError(errMsg(e)));
  }, [url, key]);
  useEffect(load, [load]);
  return { items, error, setError, load };
}

function Overview() {
  const [s, setS] = useState(null);
  const [error, setError] = useState('');
  useEffect(() => { api.get('/admin/stats').then((r) => setS(r.data)).catch((e) => setError(errMsg(e))); }, []);
  if (error) return <Alert>{error}</Alert>;
  if (!s) return <div className="center muted">Loading...</div>;
  const tiles = [
    ['Customers', s.customers], ['Providers', s.providers], ['Awaiting verification', s.pendingVerification],
    ['Total bookings', s.bookings.total], ['Pending', s.bookings.pending], ['Accepted', s.bookings.accepted],
    ['Completed', s.bookings.completed], ['Reviews', s.reviews],
  ];
  return <div className="grid grid-4">{tiles.map(([label, n]) => <div className="card stat" key={label}><div className="stat-n">{n}</div><div className="muted">{label}</div></div>)}</div>;
}

function Providers() {
  const { items, error, setError, load } = useList('/admin/providers', 'providers');
  const verify = async (id, verified) => {
    try { await api.put(`/admin/providers/${id}/verify`, { verified }); load(); } catch (e) { setError(errMsg(e)); }
  };
  return (
    <>
      <Alert onClose={() => setError('')}>{error}</Alert>
      <div className="table-wrap"><table>
        <thead><tr><th>Name</th><th>Email</th><th>Services</th><th>City</th><th>Rating</th><th>Status</th><th></th></tr></thead>
        <tbody>
          {items.map((p) => (
            <tr key={p._id}>
              <td>{p.user?.name}</td><td>{p.user?.email}</td>
              <td>{p.services.map((s) => s.name).join(', ')}</td><td>{p.city}</td>
              <td>{p.ratingCount ? `${p.ratingAvg} (${p.ratingCount})` : '-'}</td>
              <td>{p.verified ? <span className="badge badge-completed">verified</span> : <span className="badge badge-pending">unverified</span>}</td>
              <td>{p.verified
                ? <button className="btn btn-outline btn-sm" onClick={() => verify(p._id, false)}>Revoke</button>
                : <button className="btn btn-success btn-sm" onClick={() => verify(p._id, true)}>Verify</button>}</td>
            </tr>
          ))}
        </tbody>
      </table></div>
    </>
  );
}

function Users() {
  const { items, error, setError, load } = useList('/admin/users', 'users');
  const toggle = async (id) => {
    try { await api.put(`/admin/users/${id}/toggle`); load(); } catch (e) { setError(errMsg(e)); }
  };
  return (
    <>
      <Alert onClose={() => setError('')}>{error}</Alert>
      <div className="table-wrap"><table>
        <thead><tr><th>Name</th><th>Email</th><th>Role</th><th>Phone</th><th>Joined</th><th>Status</th><th></th></tr></thead>
        <tbody>
          {items.map((u) => (
            <tr key={u._id}>
              <td>{u.name}</td><td>{u.email}</td><td>{u.role}</td><td>{u.phone || '-'}</td><td>{fmtDateTime(u.createdAt)}</td>
              <td>{u.isActive ? <span className="badge badge-completed">active</span> : <span className="badge badge-cancelled">deactivated</span>}</td>
              <td>{u.role !== 'admin' && <button className="btn btn-outline btn-sm" onClick={() => toggle(u._id)}>{u.isActive ? 'Deactivate' : 'Activate'}</button>}</td>
            </tr>
          ))}
        </tbody>
      </table></div>
    </>
  );
}

function Categories() {
  const { items, error, setError, load } = useList('/services', 'services');
  const [form, setForm] = useState({ name: '', icon: '🛠️', description: '' });
  const add = async (e) => {
    e.preventDefault();
    try {
      await api.post('/services', form);
      setForm({ name: '', icon: '🛠️', description: '' });
      clearServicesCache();
      load();
    } catch (err) { setError(errMsg(err)); }
  };
  const remove = async (id) => {
    if (!window.confirm('Delete this category? It will be removed from all providers.')) return;
    try { await api.delete(`/services/${id}`); clearServicesCache(); load(); } catch (err) { setError(errMsg(err)); }
  };
  return (
    <>
      <Alert onClose={() => setError('')}>{error}</Alert>
      <form className="card inline-form" onSubmit={add}>
        <input value={form.icon} onChange={(e) => setForm({ ...form, icon: e.target.value })} style={{ width: 70 }} aria-label="Icon" />
        <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Category name" required />
        <input value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} placeholder="Short description" />
        <button className="btn btn-primary">Add category</button>
      </form>
      <div className="table-wrap"><table>
        <thead><tr><th></th><th>Name</th><th>Description</th><th></th></tr></thead>
        <tbody>{items.map((s) => (
          <tr key={s._id}><td>{s.icon}</td><td>{s.name}</td><td>{s.description}</td>
            <td><button className="btn btn-danger btn-sm" onClick={() => remove(s._id)}>Delete</button></td></tr>
        ))}</tbody>
      </table></div>
    </>
  );
}

function Bookings() {
  const { items, error } = useList('/admin/bookings', 'bookings');
  return (
    <>
      <Alert>{error}</Alert>
      <div className="table-wrap"><table>
        <thead><tr><th>Customer</th><th>Provider</th><th>Service</th><th>Scheduled</th><th>Status</th></tr></thead>
        <tbody>{items.map((b) => (
          <tr key={b._id}><td>{b.customer?.name}</td><td>{b.provider?.user?.name}</td><td>{b.service?.name}</td>
            <td>{fmtDateTime(b.scheduledAt)}</td><td><StatusBadge status={b.status} /></td></tr>
        ))}</tbody>
      </table></div>
    </>
  );
}

const TABS = { Overview, Providers, Users, Categories, Bookings };

export default function AdminPanel() {
  const [tab, setTab] = useState('Overview');
  const Tab = TABS[tab];
  return (
    <div className="container section">
      <h1>Admin panel</h1>
      <div className="tabs">
        {Object.keys(TABS).map((t) => <button key={t} className={tab === t ? 'active' : ''} onClick={() => setTab(t)}>{t}</button>)}
      </div>
      <Tab />
    </div>
  );
}
