'use client';

import { ArrowUpRight, MapPin } from 'lucide-react';
import type { Invitation } from '../lib/data';

export function VenueCard({ data }: { data: Invitation }) {
  const url = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(data.address || data.place)}`;
  return <a className="venue-postcard assembly-piece" data-tilt="3" href={url} target="_blank" rel="noreferrer" aria-label={`Abrir ubicación de ${data.place || 'la celebración'} en Google Maps`}>
    <div className="venue-map" aria-hidden="true">
      <svg viewBox="0 0 520 260" fill="none">
        <path className="map-land" d="M0 0h520v260H0z"/>
        <path className="map-park" d="M0 0h170l-35 81-80 39L0 91ZM362 182l91-54 67 25v107H346Z"/>
        <g className="map-streets"><path d="M-30 166 546 58M-35 91 530 231M75-30l116 330M295-30 182 300M451-30 314 300"/><path d="M-30 166 546 58M-35 91 530 231M75-30l116 330M295-30 182 300M451-30 314 300"/></g>
        <path className="venue-route" pathLength="1" d="M69 184C120 178 112 103 173 113s65 77 121 48 17-66 69-77"/>
        <circle className="map-start" cx="69" cy="184" r="7"/>
        <g className="venue-pin"><ellipse className="pin-shadow" cx="364" cy="104" rx="19" ry="5"/><g className="venue-pin-float"><path d="M364 37c-17 0-29 12-29 28 0 22 29 40 29 40s29-18 29-40c0-16-12-28-29-28Z"/><circle cx="364" cy="65" r="9"/></g></g>
      </svg>
      <span className="map-coordinate">El punto de encuentro</span><span className="map-open"><ArrowUpRight size={22}/></span>
    </div>
    <div className="venue-caption"><MapPin size={20}/><div><h4>{data.place || 'Lugar por definir'}</h4>{data.address && <p>{data.address}</p>}<span>Abrir en Google Maps <ArrowUpRight size={15}/></span></div></div>
  </a>;
}
