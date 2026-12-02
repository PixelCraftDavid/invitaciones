'use client';
import { useEffect, useState } from 'react';
import { eventTimestamp, type Invitation } from '../lib/data';

export function EventCountdown({ data, ticking }: { data: Invitation; ticking: boolean }) {
  const [remaining, setRemaining] = useState<number | null>(null);
  useEffect(() => {
    const target = eventTimestamp(data);
    const update = () => setRemaining(Number.isFinite(target) ? Math.max(0, Math.floor((target - Date.now()) / 1000)) : null);
    update();
    if (!ticking) return;
    const timer = setInterval(() => { if (!document.hidden) update(); }, 1000);
    return () => clearInterval(timer);
  }, [data.date, data.time, data.timezone, ticking]);
  const units = [
    ['días', remaining === null ? null : Math.floor(remaining / 86400)],
    ['horas', remaining === null ? null : Math.floor(remaining / 3600) % 24],
    ['minutos', remaining === null ? null : Math.floor(remaining / 60) % 60],
    ['segundos', remaining === null ? null : remaining % 60],
  ] as const;
  return <section className="countdown-scene">
    <div className="countdown-caption assembly-piece"><span>EL TIEMPO TAMBIÉN CELEBRA</span><h3>{remaining === 0 ? 'El día llegó.' : 'Cada vez más cerca.'}</h3></div>
    <div className="countdown-digits assembly-piece" aria-label={remaining === null ? 'Añade la fecha y hora de la celebración' : remaining === 0 ? 'La fecha del evento ha llegado' : `Faltan ${units.map(([label,value]) => `${value} ${label}`).join(', ')}`}>
      {units.map(([label, value]) => <div className="countdown-unit" key={label}><strong key={value}>{value === null ? '—' : String(value).padStart(2, '0')}</strong><span>{label}</span></div>)}
    </div>
    <p>Hasta el {data.date || 'día que elijas'} · {data.time || 'hora pendiente'} · {data.timezone}</p>
  </section>;
}
