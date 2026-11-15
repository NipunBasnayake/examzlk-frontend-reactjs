import { useEffect, useState } from 'react';
import { getLiveHealth } from '../services/api/endpoints';
export function App() {
  const [status, setStatus] = useState('Checking API…');
  useEffect(() => { getLiveHealth().then(() => setStatus('API connected')).catch(() => setStatus('API unavailable')); }, []);
  return <main className="shell"><section className="card"><p className="eyebrow">EXAMINATION OPERATIONS PLATFORM</p><h1>Build better assessments with <span>EXAMZ.LK</span></h1><p className="lead">The foundation for flexible, reliable examination management across every classroom.</p><div className="status"><i />{status}</div></section></main>;
}
