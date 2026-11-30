import { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import type { MapPoint } from '@/lib/geo';
import type { CampusPoint } from '@/lib/campus-location';
import { zar } from '@/lib/listings';

export type MapBounds = { south: number; west: number; north: number; east: number };

const shortRand = (n: number) => (n >= 1000 ? `R${(n / 1000).toFixed(n % 1000 === 0 ? 0 : 1)}k` : `R${Math.round(n)}`);

// Browser-only: load via React.lazy behind <ClientOnly>.
export default function ListingsMap({ points, campus, onSearchArea, className = 'h-[420px]' }: {
  points: MapPoint[]; campus?: CampusPoint | null; onSearchArea?: (b: MapBounds) => void; className?: string;
}) {
  const el = useRef<HTMLDivElement>(null);
  const map = useRef<L.Map | null>(null);
  const layer = useRef<L.LayerGroup | null>(null);
  const programmatic = useRef(false);
  const [moved, setMoved] = useState(false);

  useEffect(() => {
    if (!el.current || map.current) return;
    map.current = L.map(el.current, { scrollWheelZoom: false }).setView([-29, 25], 5);
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 18, attribution: '&copy; OpenStreetMap contributors' }).addTo(map.current);
    layer.current = L.layerGroup().addTo(map.current);
    map.current.on('moveend', () => { if (programmatic.current) { programmatic.current = false; return; } setMoved(true); });
    return () => { map.current?.remove(); map.current = null; };
  }, []);

  useEffect(() => {
    const m = map.current, g = layer.current;
    if (!m || !g) return;
    g.clearLayers();
    for (const p of points) {
      const l = p.listing;
      const label = l.price_on_request || !(l.monthly_rent > 0) ? 'Ask' : shortRand(Number(l.monthly_rent));
      const icon = L.divIcon({ className: '', html: `<span style="display:inline-block;transform:translate(-50%,-50%);white-space:nowrap;background:#0B3C5D;color:#fff;border:2px solid #fff;border-radius:999px;padding:2px 8px;font:600 12px/1.4 system-ui;box-shadow:0 1px 4px rgba(0,0,0,.35);${p.approximate ? 'opacity:.75;' : ''}">${label}</span>` });
      const marker = L.marker([p.lat, p.lng], { icon, title: l.title, keyboard: true });
      const div = document.createElement('div');
      const title = document.createElement('strong'); title.textContent = l.title;
      const price = document.createElement('div'); price.textContent = l.price_on_request ? 'Price on request' : `${zar.format(l.monthly_rent)} / month`;
      const where = document.createElement('div'); where.textContent = [l.suburb, l.location, l.province].filter(Boolean).join(', ');
      const link = document.createElement('a'); link.href = `/listing/${l.id}`; link.textContent = 'View residence';
      div.append(title, price, where);
      if (p.approximate) { const n = document.createElement('em'); n.textContent = 'Approximate location'; div.append(n); }
      div.append(link);
      marker.bindPopup(div).addTo(g);
    }
    if (campus) {
      const icon = L.divIcon({ className: '', html: `<span style="display:inline-block;transform:translate(-50%,-50%);background:#C9A227;color:#0B3C5D;border:2px solid #0B3C5D;border-radius:6px;padding:2px 8px;font:700 12px/1.4 system-ui;white-space:nowrap">🎓 ${campus.name.replace(/[<>&]/g, '')}</span>` });
      L.marker([campus.lat, campus.lng], { icon, zIndexOffset: 1000, title: campus.name }).addTo(g);
    }
    const all: L.LatLngTuple[] = points.map((p) => [p.lat, p.lng]);
    if (campus) all.push([campus.lat, campus.lng]);
    programmatic.current = true;
    if (all.length > 1) m.fitBounds(L.latLngBounds(all), { padding: [40, 40], maxZoom: 14 });
    else if (all.length === 1) m.setView(all[0]!, 14);
    else programmatic.current = false;
    setMoved(false);
  }, [points, campus]);

  function searchArea() {
    const b = map.current?.getBounds();
    if (!b || !onSearchArea) return;
    setMoved(false);
    onSearchArea({ south: b.getSouth(), west: b.getWest(), north: b.getNorth(), east: b.getEast() });
  }

  return <div className="relative">
    <div ref={el} role="region" aria-label="Map of residences" className={`${className} w-full overflow-hidden rounded-[14px] border border-photo-line text-photo-ink`} />
    {moved && onSearchArea && <button type="button" onClick={searchArea}
      className="absolute left-1/2 top-3 z-[500] min-h-11 -translate-x-1/2 rounded-full bg-primary px-4 text-sm font-semibold text-primary-foreground shadow-lg">Search this area</button>}
  </div>;
}
