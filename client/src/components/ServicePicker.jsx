import useServices from '../hooks/useServices.js';

// Checkbox list used for choosing which services a provider offers.
export default function ServicePicker({ value = [], onChange }) {
  const services = useServices();
  const toggle = (id) => onChange(value.includes(id) ? value.filter((v) => v !== id) : [...value, id]);
  return (
    <div className="chips picker">
      {services.map((s) => (
        <label key={s._id} className={`chip chip-select ${value.includes(s._id) ? 'active' : ''}`}>
          <input type="checkbox" checked={value.includes(s._id)} onChange={() => toggle(s._id)} />
          {s.icon} {s.name}
        </label>
      ))}
    </div>
  );
}
