import { useEffect, useState } from 'react';
import api from '../api';

let cache = null;

// Loads the list of service categories once and shares it between components.
export default function useServices() {
  const [services, setServices] = useState(cache || []);
  useEffect(() => {
    if (cache) return;
    api.get('/services').then((res) => {
      cache = res.data.services;
      setServices(cache);
    }).catch(() => {});
  }, []);
  return services;
}

export const clearServicesCache = () => {
  cache = null;
};
