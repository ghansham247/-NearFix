import { Link, useNavigate } from 'react-router-dom';
import SearchBar from '../components/SearchBar.jsx';
import useServices from '../hooks/useServices.js';

const STEPS = [
  ['🔍', 'Search', 'Pick a service and your area to see nearby professionals.'],
  ['✅', 'Compare', 'Check verified profiles, rates and customer ratings.'],
  ['📅', 'Book', 'Choose a time slot and send a request to the provider.'],
  ['⭐', 'Review', 'Rate the work so the next customer can decide faster.'],
];

export default function Home() {
  const navigate = useNavigate();
  const services = useServices();

  const onSearch = (values) => {
    const params = new URLSearchParams();
    Object.entries(values).forEach(([k, v]) => v !== '' && v !== null && params.set(k, v));
    navigate(`/search?${params.toString()}`);
  };

  return (
    <>
      <section className="hero">
        <div className="container">
          <h1>Find trusted home-service professionals <span>near you</span></h1>
          <p>Plumbers, electricians, carpenters and more - compare ratings and rates, then book online in a few clicks.</p>
          <SearchBar onSearch={onSearch} />
        </div>
      </section>

      <section className="container section">
        <h2>Popular services</h2>
        <div className="grid grid-4">
          {services.map((s) => (
            <Link key={s._id} to={`/search?service=${s.slug}`} className="card service-card">
              <div className="service-icon">{s.icon}</div>
              <h3>{s.name}</h3>
              <p className="muted small">{s.description}</p>
            </Link>
          ))}
          {services.length === 0 && <p className="muted">No services yet. Run <code>npm run seed</code> to add demo data.</p>}
        </div>
      </section>

      <section className="section alt">
        <div className="container">
          <h2>How NearFix works</h2>
          <p className="muted">From problem to fixed in four simple steps.</p>
          <div className="grid grid-4">
            {STEPS.map(([icon, title, text], i) => (
              <div className="card step" key={title}>
                <div className="step-no">Step {i + 1}</div>
                <div className="service-icon">{icon}</div>
                <h3>{title}</h3>
                <p className="muted small">{text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="container section cta">
        <div className="card cta-card">
          <div>
            <h2>Are you a skilled professional?</h2>
            <p className="muted">Create a free profile, receive requests from nearby customers and grow through ratings.</p>
          </div>
          <Link to="/register?role=provider" className="btn btn-primary">Join as a provider</Link>
        </div>
      </section>
    </>
  );
}
