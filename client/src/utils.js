export const inr = (n) => `₹${Number(n || 0).toLocaleString('en-IN')}`;

export const fmtDateTime = (d) =>
  new Date(d).toLocaleString('en-IN', { day: 'numeric', month: 'short', year: 'numeric', hour: 'numeric', minute: '2-digit' });

export const fmtDate = (d) => new Date(d).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });

// Value for <input type="datetime-local" min=...> in local time.
export const nowLocalInput = () => {
  const d = new Date(Date.now() - new Date().getTimezoneOffset() * 60000);
  return d.toISOString().slice(0, 16);
};

export const getPosition = () =>
  new Promise((resolve, reject) => {
    if (!navigator.geolocation) return reject(new Error('Geolocation is not supported by this browser'));
    navigator.geolocation.getCurrentPosition(
      (pos) => resolve({ lat: pos.coords.latitude, lng: pos.coords.longitude }),
      () => reject(new Error('Could not get your location. Please allow location access.')),
      { enableHighAccuracy: false, timeout: 10000 }
    );
  });

export const mapsLink = (provider) => {
  const c = provider?.location?.coordinates;
  if (c) return `https://www.google.com/maps/search/?api=1&query=${c[1]},${c[0]}`;
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(provider?.address || provider?.city || '')}`;
};
