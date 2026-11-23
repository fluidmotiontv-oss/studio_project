import { useEffect, useState } from 'react';
import SovereignDashboard from './components/dashboard/SovereignDashboard.jsx';

export default function App() {
  const [status, setStatus] = useState(null);
  const [audit, setAudit] = useState(null);
  const [loadingStatus, setLoadingStatus] = useState(true);
  const [loadingAudit, setLoadingAudit] = useState(false);

  const fetchStatus = () => {
    setLoadingStatus(true);
    fetch('/api/status')
      .then((res) => res.json())
      .then((data) => { setStatus(data); setLoadingStatus(false); })
      .catch((err) => { console.error('Status fetch error:', err); setLoadingStatus(false); });
  };

  const fetchAudit = () => {
    setLoadingAudit(true);
    fetch('/api/audit')
      .then((res) => res.json())
      .then((data) => { setAudit(data); setLoadingAudit(false); })
      .catch((err) => { console.error('Audit fetch error:', err); setLoadingAudit(false); });
  };

  useEffect(() => {
    fetchStatus();
    fetchAudit();
    const interval = setInterval(fetchStatus, 8000);
    return () => clearInterval(interval);
  }, []);

  return (
    <SovereignDashboard
      apiStatus={status}
      apiAudit={audit}
      loadingStatus={loadingStatus}
      loadingAudit={loadingAudit}
      onRescan={fetchAudit}
    />
  );
}
