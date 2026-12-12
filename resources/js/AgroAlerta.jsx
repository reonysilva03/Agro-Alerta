import React, { useState, useEffect, useRef } from 'react';
import {
  Flame,
  ShieldAlert,
  Wind,
  Droplets,
  RefreshCw,
  CheckCircle2,
  MessageSquare,
  MapPin,
  Trees,
  AlertTriangle,
  X,
  LogOut,
  Radio,
  Trash2,
  Layers,
  Sun,
  Moon,
  PenTool,
  FileText,
  Compass,
  TrendingUp,
  Undo2,
  Check
} from 'lucide-react';

const COLORS = ['#eab308', '#f97316', '#e11d48'];
const LEVELS = ['Baixo', 'Atenção', 'Alto'];

function calculatePolygonMetrics(coords) {
  if (!coords || coords.length < 3) return { areaHa: 0, perimeterKm: 0 };
  const R = 6378137;
  let area = 0;
  let perimeter = 0;
  const toRad = (deg) => (deg * Math.PI) / 180;

  for (let i = 0; i < coords.length; i++) {
    const [lon1, lat1] = coords[i];
    const [lon2, lat2] = coords[(i + 1) % coords.length];

    area += toRad(lon2 - lon1) * (2 + Math.sin(toRad(lat1)) + Math.sin(toRad(lat2)));

    const dLat = toRad(lat2 - lat1);
    const dLon = toRad(lon2 - lon1);
    const a =
      Math.sin(dLat / 2) ** 2 +
      Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2;
    perimeter += 2 * R * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  }

  return {
    areaHa: Math.abs((area * R * R) / 2) / 10000,
    perimeterKm: perimeter / 1000,
  };
}

const INITIAL_PROPERTIES = [
  {
    id: 1,
    name: 'Fazenda Santa Luzia',
    city: 'Caxias - MA',
    phone: '+5599991234567',
    area_ha: '1.420,5',
    perimeter_km: '15,4',
    boundary_geojson: {
      type: 'Polygon',
      coordinates: [[
        [-43.372, -4.848],
        [-43.338, -4.848],
        [-43.338, -4.878],
        [-43.372, -4.878],
        [-43.372, -4.848],
      ]],
    },
  },
  {
    id: 2,
    name: 'Agropecuária Boa Esperança',
    city: 'Caxias - MA',
    phone: '+5599988441122',
    area_ha: '980,0',
    perimeter_km: '12,8',
    boundary_geojson: {
      type: 'Polygon',
      coordinates: [[
        [-43.318, -4.892],
        [-43.285, -4.892],
        [-43.285, -4.920],
        [-43.318, -4.920],
        [-43.318, -4.892],
      ]],
    },
  },
];

const INITIAL_ALERTS = {
  1: [
    {
      id: 101,
      property_id: 1,
      level: 2,
      distance_km: 1.2,
      inside: false,
      weather_boost: true,
      humidity: 23,
      wind_kmh: 28,
      wind_dir_deg: 245,
      satellite: 'AQUA_M-T (INPE)',
      detected_at: new Date(Date.now() - 35 * 60000).toISOString(),
      municipality: 'Caxias',
      dry_days: 19,
      fire_risk: 0.91,
      lat: -4.855,
      lon: -43.329,
      feedback: null,
    },
    {
      id: 102,
      property_id: 1,
      level: 1,
      distance_km: 4.1,
      inside: false,
      weather_boost: false,
      humidity: 34,
      wind_kmh: 17,
      wind_dir_deg: 210,
      satellite: 'NPP-375 (INPE)',
      detected_at: new Date(Date.now() - 140 * 60000).toISOString(),
      municipality: 'Caxias',
      dry_days: 19,
      fire_risk: 0.74,
      lat: -4.892,
      lon: -43.381,
      feedback: 'sim',
    },
  ],
  2: [
    {
      id: 201,
      property_id: 2,
      level: 2,
      distance_km: 0.0,
      inside: true,
      weather_boost: false,
      humidity: 28,
      wind_kmh: 21,
      wind_dir_deg: 180,
      satellite: 'GOES-16 (INPE)',
      detected_at: new Date(Date.now() - 20 * 60000).toISOString(),
      municipality: 'Caxias',
      dry_days: 22,
      fire_risk: 0.95,
      lat: -4.904,
      lon: -43.301,
      feedback: null,
    },
  ],
};

const INITIAL_ACTIONS = {
  1: [
    {
      id: 1,
      property_id: 1,
      type: 'Manutenção de Aceiros',
      note: 'Faixa de 6m raspada na divisa Leste junto à estrada vicinal.',
      responsible: 'Equipe Brigada Alfa',
      performed_on: new Date().toISOString().slice(0, 10),
      completed: true,
    },
    {
      id: 2,
      property_id: 1,
      type: 'Vistoria de Reservatórios e Caminhão-Pipa',
      note: 'Checar nível dos açudes do Setor Norte e pressão das bombas.',
      responsible: 'João Ferreira',
      performed_on: new Date().toISOString().slice(0, 10),
      completed: false,
    },
  ],
  2: [
    {
      id: 4,
      property_id: 2,
      type: 'Acionamento Imediato da Brigada Interna',
      note: 'Foco detectado no talhão sul; deslocar trator com grade.',
      responsible: 'Coordenação Operacional',
      performed_on: new Date().toISOString().slice(0, 10),
      completed: false,
    },
  ],
};

const HOURLY_FORECAST = [
  { hour: '06h', hum: 64, wind: 9, risk: 22 },
  { hour: '09h', hum: 48, wind: 14, risk: 45 },
  { hour: '12h', hum: 27, wind: 24, risk: 82 },
  { hour: '15h', hum: 21, wind: 29, risk: 95 },
  { hour: '18h', hum: 32, wind: 22, risk: 71 },
  { hour: '21h', hum: 46, wind: 13, risk: 40 },
];

function WeatherRiskChart({ darkMode }) {
  const cardBg = darkMode ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200 shadow-sm';
  const textMuted = darkMode ? 'text-slate-400' : 'text-slate-500';
  const w = 420;
  const h = 115;
  const padX = 28;
  const padY = 18;

  const pointsRisk = HOURLY_FORECAST.map((d, i) => {
    const x = padX + (i / (HOURLY_FORECAST.length - 1)) * (w - padX * 2);
    const y = h - padY - (d.risk / 100) * (h - padY * 2);
    return `${x},${y}`;
  }).join(' ');

  const pointsHum = HOURLY_FORECAST.map((d, i) => {
    const x = padX + (i / (HOURLY_FORECAST.length - 1)) * (w - padX * 2);
    const y = h - padY - (d.hum / 100) * (h - padY * 2);
    return `${x},${y}`;
  }).join(' ');

  return (
    <div className={`rounded-2xl border p-4 space-y-2 ${cardBg}`}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <TrendingUp className="w-4 h-4 text-orange-500" />
          <h3 className="text-xs font-bold uppercase tracking-wider">
            Curva de Risco Climático (Janela Crítica 12h–16h)
          </h3>
        </div>
        <div className="flex items-center gap-3 text-[11px]">
          <span className="flex items-center gap-1 text-orange-500 font-semibold">
            <span className="w-2.5 h-0.5 bg-orange-500 inline-block" /> Índice Propagação
          </span>
          <span className="flex items-center gap-1 text-sky-500 font-semibold">
            <span className="w-2.5 h-0.5 bg-sky-500 inline-block" /> Umidade (%)
          </span>
        </div>
      </div>

      <svg viewBox={`0 0 ${w} ${h}`} className="w-full h-28 overflow-visible">
        <rect
          x={padX + (2 / 5) * (w - padX * 2) - 10}
          y={padY - 4}
          width={(1 / 5) * (w - padX * 2) + 20}
          height={h - padY * 2 + 8}
          rx="6"
          fill="rgba(249, 115, 22, 0.12)"
        />
        {[25, 50, 75].map((pct) => {
          const y = h - padY - (pct / 100) * (h - padY * 2);
          return (
            <line
              key={pct}
              x1={padX}
              y1={y}
              x2={w - padX}
              y2={y}
              stroke={darkMode ? '#1e293b' : '#e2e8f0'}
              strokeDasharray="3 3"
            />
          );
        })}
        <polyline fill="none" stroke="#0ea5e9" strokeWidth="2" strokeDasharray="4 2" points={pointsHum} />
        <polyline fill="none" stroke="#f97316" strokeWidth="2.5" points={pointsRisk} />
        {HOURLY_FORECAST.map((d, i) => {
          const x = padX + (i / (HOURLY_FORECAST.length - 1)) * (w - padX * 2);
          const yRisk = h - padY - (d.risk / 100) * (h - padY * 2);
          return (
            <g key={d.hour}>
              <circle cx={x} cy={yRisk} r="3.5" fill="#f97316" />
              <text x={x} y={h - 2} textAnchor="middle" fontSize="10" fill={darkMode ? '#94a3b8' : '#64748b'}>
                {d.hour}
              </text>
              {d.risk >= 80 && (
                <text x={x} y={yRisk - 7} textAnchor="middle" fontSize="9" fontWeight="bold" fill="#f97316">
                  {d.risk}%
                </text>
              )}
            </g>
          );
        })}
      </svg>
      <p className={`text-[11px] ${textMuted}`}>
        Pico de ignição previsto às <strong>15h</strong> (Umidade 21% + Vento 29 km/h).
      </p>
    </div>
  );
}

function SatelliteMapView({
  property,
  alerts,
  selectedAlertId,
  onSelectAlert,
  isDrawingMode,
  onToggleDrawingMode,
  onSaveDrawnPolygon,
  darkMode,
}) {
  const mapContainerRef = useRef(null);
  const mapInstanceRef = useRef(null);
  const layersGroupRef = useRef(null);
  const drawGroupRef = useRef(null);
  const tileLayerRef = useRef(null);

  const [leafletReady, setLeafletReady] = useState(Boolean(window.L));
  const [tileMode, setTileMode] = useState('satellite');
  const [showBuffer, setShowBuffer] = useState(true);
  const [showWindCone, setShowWindCone] = useState(true);

  const [drawnPoints, setDrawnPoints] = useState([]);
  const [newPropName, setNewPropName] = useState('');
  const [newPropCity, setNewPropCity] = useState('Caxias - MA');
  const [newPropPhone, setNewPropPhone] = useState('+5599991234567');

 useEffect(() => {
    if (!document.getElementById('leaflet-css')) {
      const link = document.createElement('link');
      link.id = 'leaflet-css';
      link.rel = 'stylesheet';
      link.href = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.css';
      document.head.appendChild(link);
    }

    if (window.L) {
      setLeafletReady(true);
      return;
    }
    const existingScript = document.getElementById('leaflet-js');
    if (existingScript) {
      existingScript.addEventListener('load', () => setLeafletReady(true));
      return;
    }
    const script = document.createElement('script');
    script.id = 'leaflet-js';
    script.src = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.js';
    script.async = true;
    script.onload = () => setLeafletReady(true);
    document.body.appendChild(script);
 }, []);
  
  useEffect(() => {
    if (!leafletReady || !mapContainerRef.current || mapInstanceRef.current) return;
    const L = window.L;
    const map = L.map(mapContainerRef.current, { center: [-4.863, -43.355], zoom: 13 });
    tileLayerRef.current = L.tileLayer(
      'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
      { maxZoom: 18 }
    ).addTo(map);
    layersGroupRef.current = L.layerGroup().addTo(map);
    drawGroupRef.current = L.layerGroup().addTo(map);
    mapInstanceRef.current = map;

    return () => {
      map.remove();
      mapInstanceRef.current = null;
    };
  }, [leafletReady]);

  useEffect(() => {
    if (!leafletReady || !mapInstanceRef.current) return;
    const L = window.L;
    const map = mapInstanceRef.current;
    if (tileLayerRef.current) map.removeLayer(tileLayerRef.current);
    const url =
      tileMode === 'satellite'
        ? 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}'
        : 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png';
    tileLayerRef.current = L.tileLayer(url, { maxZoom: 18 }).addTo(map);
    tileLayerRef.current.bringToBack();
  }, [tileMode, leafletReady]);

  useEffect(() => {
    if (!leafletReady || !mapInstanceRef.current) return;
    const map = mapInstanceRef.current;
    const handleMapClick = (e) => {
      if (!isDrawingMode) return;
      setDrawnPoints((prev) => [...prev, [Number(e.latlng.lng.toFixed(6)), Number(e.latlng.lat.toFixed(6))]]);
    };
    map.on('click', handleMapClick);
    return () => map.off('click', handleMapClick);
  }, [isDrawingMode, leafletReady]);

  useEffect(() => {
    if (!leafletReady || !drawGroupRef.current) return;
    const L = window.L;
    const group = drawGroupRef.current;
    group.clearLayers();
    if (!isDrawingMode || drawnPoints.length === 0) return;

    const latLngs = drawnPoints.map(([lon, lat]) => [lat, lon]);
    latLngs.forEach((pt, idx) => {
      L.circleMarker(pt, {
        radius: 6,
        color: '#ffffff',
        weight: 2,
        fillColor: idx === 0 ? '#10b981' : '#f59e0b',
        fillOpacity: 1,
      }).addTo(group);
    });
    if (latLngs.length >= 2) L.polyline(latLngs, { color: '#34d399', weight: 2.5, dashArray: '5 5' }).addTo(group);
    if (latLngs.length >= 3) L.polygon(latLngs, { color: '#10b981', weight: 3, fillColor: '#10b981', fillOpacity: 0.28 }).addTo(group);
  }, [drawnPoints, isDrawingMode, leafletReady]);

  useEffect(() => {
    if (!leafletReady || !mapInstanceRef.current || !layersGroupRef.current || !property) return;
    const L = window.L;
    const map = mapInstanceRef.current;
    const group = layersGroupRef.current;
    group.clearLayers();

    const poly = L.geoJSON(property.boundary_geojson, {
      style: { color: '#10b981', weight: 3, fillColor: '#10b981', fillOpacity: 0.22 },
    }).addTo(group);

    if (showBuffer) {
      L.circle(poly.getBounds().getCenter(), {
        radius: 5000,
        color: '#f97316',
        weight: 1.5,
        dashArray: '6 6',
        fillColor: '#f97316',
        fillOpacity: 0.04,
      }).addTo(group);
    }

    alerts.forEach((a) => {
      const isSelected = a.id === selectedAlertId;
      const color = COLORS[a.level] ?? '#e11d48';

      if (showWindCone && a.wind_dir_deg != null) {
        const rad = (a.wind_dir_deg * Math.PI) / 180;
        const spread = (22 * Math.PI) / 180;
        const lengthDeg = 0.016 * ((a.wind_kmh || 20) / 20);
        const p1 = [a.lat + Math.cos(rad - spread) * lengthDeg, a.lon + Math.sin(rad - spread) * lengthDeg];
        const p2 = [a.lat + Math.cos(rad + spread) * lengthDeg, a.lon + Math.sin(rad + spread) * lengthDeg];
        L.polygon([[a.lat, a.lon], p1, p2], { color: '#fb923c', weight: 1, dashArray: '3 3', fillColor: color, fillOpacity: 0.28 }).addTo(group);
      }

      L.circleMarker([a.lat, a.lon], { radius: isSelected ? 22 : 15, color, weight: 1, fillColor: color, fillOpacity: 0.26 }).addTo(group);
      const marker = L.circleMarker([a.lat, a.lon], {
        radius: isSelected ? 9 : 7,
        color: '#ffffff',
        weight: 2,
        fillColor: color,
        fillOpacity: 0.96,
      }).addTo(group);
      marker.on('click', () => onSelectAlert?.(a));
    });

    if (!isDrawingMode) {
      const fitGroup = L.featureGroup([poly]);
      alerts.forEach((a) => fitGroup.addLayer(L.marker([a.lat, a.lon])));
      map.fitBounds(fitGroup.getBounds().pad(0.35));
    }
  }, [property, alerts, selectedAlertId, showBuffer, showWindCone, leafletReady, isDrawingMode]);

  const metrics = calculatePolygonMetrics(drawnPoints);

  const handleConfirmPolygon = (e) => {
    e.preventDefault();
    if (drawnPoints.length < 3 || !newPropName.trim()) return;
    onSaveDrawnPolygon({
      name: newPropName.trim(),
      city: newPropCity.trim(),
      phone: newPropPhone.trim(),
      area_ha: metrics.areaHa.toLocaleString('pt-BR', { minimumFractionDigits: 1, maximumFractionDigits: 1 }),
      perimeter_km: metrics.perimeterKm.toLocaleString('pt-BR', { minimumFractionDigits: 1, maximumFractionDigits: 1 }),
      boundary: { type: 'Polygon', coordinates: [[...drawnPoints, drawnPoints[0]]] },
    });
    setDrawnPoints([]);
    setNewPropName('');
    onToggleDrawingMode(false);
  };

  return (
    <div className={`relative rounded-2xl overflow-hidden border shadow-xl ${darkMode ? 'border-slate-800 bg-slate-900' : 'border-slate-200 bg-white'}`}>
      <div className="absolute top-3 left-12 right-3 z-[400] flex flex-wrap items-center justify-between gap-2 pointer-events-none">
        <div className="pointer-events-auto flex items-center gap-2 bg-slate-950/90 backdrop-blur px-3 py-1.5 rounded-lg border border-slate-700 text-xs text-slate-200">
          <Layers className="w-3.5 h-3.5 text-emerald-400" />
          <span className="font-semibold text-white">{property.name}</span>
          <span className="text-slate-400">({property.area_ha} ha)</span>
        </div>

        <div className="pointer-events-auto flex flex-wrap gap-1.5 bg-slate-950/90 backdrop-blur p-1 rounded-lg border border-slate-700 text-xs">
          <button
            type="button"
            onClick={() => { setDrawnPoints([]); onToggleDrawingMode(!isDrawingMode); }}
            className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md font-semibold cursor-pointer ${
              isDrawingMode ? 'bg-emerald-500 text-slate-950' : 'bg-emerald-600/20 text-emerald-300 border border-emerald-500/40'
            }`}
          >
            <PenTool className="w-3 h-3" />
            {isDrawingMode ? 'Cancelar' : 'Demarcar no Satélite'}
          </button>
          <button type="button" onClick={() => setShowWindCone(!showWindCone)} className={`px-2 py-1 rounded-md cursor-pointer ${showWindCone ? 'bg-amber-500/20 text-amber-300' : 'text-slate-400'}`}>
            Cone Vento
          </button>
          <button type="button" onClick={() => setShowBuffer(!showBuffer)} className={`px-2 py-1 rounded-md cursor-pointer ${showBuffer ? 'bg-orange-500/20 text-orange-300' : 'text-slate-400'}`}>
            Raio 5 km
          </button>
          <button type="button" onClick={() => setTileMode('satellite')} className={`px-2.5 py-1 rounded-md cursor-pointer ${tileMode === 'satellite' ? 'bg-emerald-600 text-white' : 'text-slate-300'}`}>
            Satélite
          </button>
          <button type="button" onClick={() => setTileMode('street')} className={`px-2.5 py-1 rounded-md cursor-pointer ${tileMode === 'street' ? 'bg-emerald-600 text-white' : 'text-slate-300'}`}>
            Mapa
          </button>
        </div>
      </div>

      {isDrawingMode && (
        <div className="absolute top-14 left-3 z-[400] w-80 bg-slate-950/95 backdrop-blur border border-emerald-500/60 rounded-xl p-3.5 text-xs text-slate-100 shadow-2xl space-y-2.5">
          <div className="flex items-center justify-between">
            <span className="font-bold text-emerald-400">Demarcação de Perímetro CAR</span>
            <button type="button" onClick={() => { setDrawnPoints([]); onToggleDrawingMode(false); }}><X className="w-4 h-4" /></button>
          </div>
          <p className="text-[11px] text-slate-300">Clique sobre o satélite para marcar cada vértice da propriedade.</p>
          <div className="grid grid-cols-3 gap-1.5 bg-slate-900 p-2 rounded-lg text-center">
            <div><span className="text-[10px] text-slate-400 block">Vértices</span><strong>{drawnPoints.length}</strong></div>
            <div><span className="text-[10px] text-slate-400 block">Área</span><strong className="text-emerald-400">{metrics.areaHa.toFixed(1)} ha</strong></div>
            <div><span className="text-[10px] text-slate-400 block">Perímetro</span><strong className="text-sky-400">{metrics.perimeterKm.toFixed(1)} km</strong></div>
          </div>
          {drawnPoints.length > 0 && (
            <div className="flex gap-2">
              <button type="button" onClick={() => setDrawnPoints((p) => p.slice(0, -1))} className="flex-1 py-1.5 rounded bg-slate-800 text-slate-200"><Undo2 className="w-3 h-3 inline" /> Desfazer</button>
              <button type="button" onClick={() => setDrawnPoints([])} className="px-2.5 py-1.5 rounded bg-slate-800 text-red-300">Limpar</button>
            </div>
          )}
          {drawnPoints.length >= 3 && (
            <form onSubmit={handleConfirmPolygon} className="space-y-2 pt-1 border-t border-slate-800">
              <input required value={newPropName} onChange={(e) => setNewPropName(e.target.value)} placeholder="Nome da Propriedade *" className="w-full bg-slate-900 border border-slate-700 rounded px-2.5 py-1.5 text-xs text-white" />
              <div className="grid grid-cols-2 gap-1.5">
                <input value={newPropCity} onChange={(e) => setNewPropCity(e.target.value)} placeholder="Município" className="bg-slate-900 border border-slate-700 rounded px-2 py-1 text-[11px] text-white" />
                <input value={newPropPhone} onChange={(e) => setNewPropPhone(e.target.value)} placeholder="WhatsApp" className="bg-slate-900 border border-slate-700 rounded px-2 py-1 text-[11px] text-white" />
              </div>
              <button type="submit" className="w-full py-2 rounded-lg bg-emerald-600 text-white font-bold text-xs">Salvar Polígono Demarcado</button>
            </form>
          )}
        </div>
      )}

      <div ref={mapContainerRef} className={`h-[430px] w-full ${isDrawingMode ? 'cursor-crosshair' : ''}`} />
    </div>
  );
}

// Converte polígono [[lat, lng], ...] do MySQL para o formato GeoJSON do mapa
function mapApiPropertyToFrontend(prop, fallbackPhone) {
  const ring = (prop.poligono || [
    [-4.8720, -43.3720],
    [-4.8720, -43.3420],
    [-4.8980, -43.3420],
    [-4.8980, -43.3720],
  ]).map(([lat, lng]) => [lng, lat]);

  if (ring.length > 0) {
    const first = ring[0];
    const last = ring[ring.length - 1];
    if (first[0] !== last[0] || first[1] !== last[1]) {
      ring.push([...first]);
    }
  }

  return {
    id: prop.id,
    name: prop.nome,
    codigo_car: prop.codigo_car || '',
    city: prop.municipio || 'Caxias - MA',
    phone: fallbackPhone || '+5599991234567',
    area_ha: Number(prop.area_ha || 0),
    perimeter_km: Number(prop.perimetro_km || 0),
    boundary_geojson: {
      type: 'Polygon',
      coordinates: [ring],
    },
  };
}

export default function App({ user, token, onLogout }) {
  const [darkMode, setDarkMode] = useState(true);
  const [properties, setProperties] = useState(INITIAL_PROPERTIES);
  const [selectedProp, setSelectedProp] = useState(INITIAL_PROPERTIES[0]);
  const [alertsMap, setAlertsMap] = useState(INITIAL_ALERTS);
  const [actionsMap, setActionsMap] = useState(INITIAL_ACTIONS);

  const alerts = selectedProp ? alertsMap[selectedProp.id] ?? [] : [];
  const actions = selectedProp ? actionsMap[selectedProp.id] ?? [] : [];
  const [selectedAlert, setSelectedAlert] = useState(INITIAL_ALERTS[1]?.[0] ?? null);

  const [isDrawingMode, setIsDrawingMode] = useState(false);
  const [scanning, setScanning] = useState(false);
  const [scanBanner, setScanBanner] = useState(null);
  const [whatsappModal, setWhatsappModal] = useState(null);
  const [reportModal, setReportModal] = useState(false);
  const [newFarmModal, setNewFarmModal] = useState(false);
  const [newFarmName, setNewFarmName] = useState('');
  const [newFarmCar, setNewFarmCar] = useState('');
  const [newFarmCity, setNewFarmCity] = useState('');
  const [savingFarm, setSavingFarm] = useState(false);

  const [actionType, setActionType] = useState('');
  const [actionResponsible, setActionResponsible] = useState('');

  // Carrega propriedades reais do usuário logado no MySQL
 // Carrega propriedades reais do usuário logado no MySQL
  useEffect(() => {
    if (!token) return;

    fetch('/api/propriedades', {
      headers: {
        Authorization: `Bearer ${token}`,
        Accept: 'application/json',
      },
    })
      .then((res) => (res.ok ? res.json() : Promise.reject()))
      .then((list) => {
        if (Array.isArray(list) && list.length > 0) {
          const mapped = list.map((item) => mapApiPropertyToFrontend(item, user?.telefone));
          setProperties(mapped);
          setSelectedProp(mapped[0]);

          setAlertsMap((prev) => ({
            ...prev,
            [mapped[0].id]: prev[mapped[0].id] ?? INITIAL_ALERTS[1] ?? [],
          }));

          //  SUBSTITUA O setActionsMap ANTIGO POR ESTE BLOCO 
          const initialActionText = localStorage.getItem('agro_initial_action');
          const baseActions = INITIAL_ACTIONS[1] ?? [];
          const customActions = initialActionText
            ? [
                {
                  id: Date.now(),
                  property_id: mapped[0].id,
                  type: initialActionText,
                  responsible: 'Proprietário',
                  performed_on: new Date().toISOString().slice(0, 10),
                  completed: false,
                },
                ...baseActions,
              ]
            : baseActions;
          if (initialActionText) localStorage.removeItem('agro_initial_action');

          setActionsMap((prev) => ({
            ...prev,
            [mapped[0].id]: prev[mapped[0].id] ?? customActions,
          }));
          //  FIM DO BLOCO 
        }
      })
      .catch(() => {
        // Mantém fallback local caso a API falhe
      });
  }, [token]);

  useEffect(() => {
    const list = alertsMap[selectedProp?.id] ?? [];
    setSelectedAlert(list[0] ?? null);
  }, [selectedProp?.id]);

  const handleScanInpe = () => {
    if (!selectedProp || scanning) return;
    setScanning(true);
    setTimeout(() => {
      const coords = selectedProp.boundary_geojson.coordinates[0][0];
      const dist = +(0.5 + Math.random() * 1.3).toFixed(1);
      const simulated = {
        id: Date.now(),
        property_id: selectedProp.id,
        level: 2,
        distance_km: dist,
        inside: false,
        weather_boost: true,
        humidity: 21,
        wind_kmh: 29,
        wind_dir_deg: 240,
        satellite: 'GOES-16 (INPE)',
        detected_at: new Date().toISOString(),
        fire_risk: 0.94,
        lat: coords[1] + (Math.random() - 0.4) * 0.014,
        lon: coords[0] + (Math.random() - 0.4) * 0.014,
        feedback: null,
      };
      setAlertsMap((prev) => ({ ...prev, [selectedProp.id]: [simulated, ...(prev[selectedProp.id] ?? [])] }));
      setSelectedAlert(simulated);
      setScanning(false);
      setScanBanner(`Varredura INPE concluída: 1 novo foco crítico detectado a ${dist.toFixed(1)} km da borda.`);
    }, 600);
  };

  // Salva o perímetro demarcado no satélite direto no MySQL
  const handleSaveDrawnPolygon = async (payload) => {
    const ringLonLat = payload.boundary?.coordinates?.[0] ?? [];
    const poligonoLatLng = ringLonLat.map(([lng, lat]) => [lat, lng]);

    if (token) {
      try {
        const res = await fetch('/api/propriedades', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
            Accept: 'application/json',
          },
          body: JSON.stringify({
            nome: payload.name,
            municipio: payload.city || 'Caxias - MA',
            area_ha: payload.area_ha,
            perimetro_km: payload.perimeter_km,
            poligono: poligonoLatLng,
          }),
        });

        if (res.ok) {
          const saved = await res.json();
          const created = mapApiPropertyToFrontend(saved, user?.telefone);
          setProperties((prev) => [...prev, created]);
          setAlertsMap((prev) => ({ ...prev, [created.id]: [] }));
          setActionsMap((prev) => ({ ...prev, [created.id]: [] }));
          setSelectedProp(created);
          setScanBanner(`Propriedade "${created.name}" (${created.area_ha} ha) salva no MySQL com sucesso!`);
          return;
        }
      } catch {
        // Fallback para estado local se houver falha de rede
      }
    }

    const newId = Date.now();
    const created = {
      id: newId,
      name: payload.name,
      city: payload.city || 'Caxias - MA',
      phone: payload.phone || user?.telefone || '+5599991234567',
      area_ha: payload.area_ha,
      perimeter_km: payload.perimeter_km,
      boundary_geojson: payload.boundary,
    };
    setProperties((prev) => [...prev, created]);
    setAlertsMap((prev) => ({ ...prev, [newId]: [] }));
    setActionsMap((prev) => ({ ...prev, [newId]: [] }));
    setSelectedProp(created);
    setScanBanner(`Propriedade "${created.name}" (${created.area_ha} ha) demarcada no satélite!`);
  };

  // Cadastro rápido de nova propriedade pelo botão "+ Fazenda" no cabeçalho
  const handleCreateFarm = async (e) => {
    e.preventDefault();
    if (!newFarmName.trim() || savingFarm) return;
    setSavingFarm(true);

    const offset = (Math.random() - 0.5) * 0.04;
    const defaultPoligono = [
      [-4.872 + offset, -43.372 + offset],
      [-4.872 + offset, -43.348 + offset],
      [-4.892 + offset, -43.348 + offset],
      [-4.892 + offset, -43.372 + offset],
    ];

    try {
      const res = await fetch('/api/propriedades', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
          Accept: 'application/json',
        },
        body: JSON.stringify({
          nome: newFarmName.trim(),
          codigo_car: newFarmCar.trim() || null,
          municipio: newFarmCity.trim() || 'Caxias - MA',
          area_ha: 850.0,
          perimetro_km: 11.4,
          poligono: defaultPoligono,
        }),
      });

      if (res.ok) {
        const saved = await res.json();
        const created = mapApiPropertyToFrontend(saved, user?.telefone);
        setProperties((prev) => [...prev, created]);
        setAlertsMap((prev) => ({ ...prev, [created.id]: [] }));
        setActionsMap((prev) => ({ ...prev, [created.id]: [] }));
        setSelectedProp(created);
        setNewFarmModal(false);
        setNewFarmName('');
        setNewFarmCar('');
        setScanBanner(`Fazenda "${created.name}" cadastrada no banco! Clique em "Demarcar Área" para ajustar o perímetro exato.`);
      }
    } finally {
      setSavingFarm(false);
    }
  };

  const handleToggleAction = (action) => {
    setActionsMap((prev) => ({
      ...prev,
      [selectedProp.id]: (prev[selectedProp.id] ?? []).map((item) =>
        item.id === action.id ? { ...item, completed: !item.completed } : item
      ),
    }));
  };

  const handleAddAction = (e) => {
    e.preventDefault();
    if (!actionType.trim()) return;
    const created = {
      id: Date.now(),
      property_id: selectedProp.id,
      type: actionType.trim(),
      responsible: actionResponsible.trim() || 'Brigada Local',
      performed_on: new Date().toISOString().slice(0, 10),
      completed: false,
    };
    setActionsMap((prev) => ({ ...prev, [selectedProp.id]: [created, ...(prev[selectedProp.id] ?? [])] }));
    setActionType('');
    setActionResponsible('');
  };

  const openWhatsApp = (alert) => {
    const text =
      `🚨 *AGRO ALERTA — MONITORAMENTO DE QUEIMADAS* 🚨\n\n` +
      `*Propriedade:* ${selectedProp.name} (${selectedProp.area_ha} ha)\n` +
      `*Nível:* ${LEVELS[alert.level]}\n` +
      `*Proximidade:* ${alert.inside ? 'DENTRO DO PERÍMETRO' : alert.distance_km.toFixed(1) + ' km'}\n` +
      `*Clima:* Umidade: ${alert.humidity}% | Vento: ${alert.wind_kmh} km/h`;
    setWhatsappModal({ phone: selectedProp.phone, text });
  };

  const completedCount = actions.filter((a) => a.completed).length;
  const pageBg = darkMode ? 'bg-slate-950 text-slate-100' : 'bg-slate-100 text-slate-900';
  const cardBg = darkMode ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200 shadow-sm';
  const inputBg = darkMode ? 'bg-slate-950 border-slate-700 text-white' : 'bg-white border-slate-300 text-slate-900';

  return (
    <div className={`min-h-screen pb-12 font-sans ${pageBg}`}>
      <header className={`border-b px-4 py-3 sticky top-0 z-[450] ${darkMode ? 'border-slate-800 bg-slate-900/90' : 'border-slate-200 bg-white'}`}>
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2">
              <Trees className="w-5 h-5 text-emerald-500" />
              <span className="text-xl font-bold text-emerald-500">Agro Alerta</span>
            </div>
            {user?.name && (
              <span className="hidden md:inline-block text-xs px-2.5 py-0.5 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-400">
                Produtor: {user.name}
              </span>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <select
              className={`border rounded-lg px-3 py-1.5 text-sm ${inputBg}`}
              value={selectedProp?.id ?? ''}
              onChange={(e) => setSelectedProp(properties.find((p) => p.id === Number(e.target.value)))}
            >
              {properties.map((p) => (
                <option key={p.id} value={p.id}>{p.name} ({p.area_ha} ha)</option>
              ))}
            </select>

            <button
              type="button"
              onClick={() => setNewFarmModal(true)}
              className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border text-xs font-semibold cursor-pointer ${cardBg}`}
              title="Cadastrar nova propriedade no banco"
            >
              + Fazenda
            </button>

            <button
              type="button"
              onClick={() => setIsDrawingMode(!isDrawingMode)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-600 text-white text-xs font-semibold cursor-pointer"
            >
              <PenTool className="w-3.5 h-3.5" /> Demarcar Área
            </button>

            <button
              type="button"
              onClick={handleScanInpe}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-amber-500 text-slate-950 text-xs font-bold cursor-pointer"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${scanning ? 'animate-spin' : ''}`} /> Varredura INPE
            </button>

            <button
              type="button"
              onClick={() => setReportModal(true)}
              className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border text-xs ${cardBg}`}
            >
              <FileText className="w-3.5 h-3.5 text-emerald-500" /> Relatório
            </button>

            <button
              type="button"
              onClick={() => setDarkMode(!darkMode)}
              className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border text-xs ${cardBg}`}
            >
              {darkMode ? <Sun className="w-3.5 h-3.5 text-amber-400" /> : <Moon className="w-3.5 h-3.5" />}
            </button>

            <button
              type="button"
              onClick={onLogout}
              className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border text-xs ${cardBg}`}
            >
              <LogOut className="w-3.5 h-3.5" /> Sair
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 mt-5 space-y-5">
        {scanBanner && (
          <div className="flex items-center justify-between bg-emerald-600/15 border border-emerald-500/40 text-emerald-400 px-4 py-3 rounded-xl text-sm">
            <span>{scanBanner}</span>
            <button onClick={() => setScanBanner(null)}><X className="w-4 h-4" /></button>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7 space-y-4">
            <SatelliteMapView
              property={selectedProp}
              alerts={alerts}
              selectedAlertId={selectedAlert?.id}
              onSelectAlert={setSelectedAlert}
              isDrawingMode={isDrawingMode}
              onToggleDrawingMode={setIsDrawingMode}
              onSaveDrawnPolygon={handleSaveDrawnPolygon}
              darkMode={darkMode}
            />

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div className={`border rounded-xl p-3.5 ${cardBg}`}>
                <span className="text-[11px] opacity-70 block">Distância</span>
                <strong className="text-lg font-bold">{selectedAlert ? (selectedAlert.inside ? 'Dentro' : `${selectedAlert.distance_km.toFixed(1)} km`) : '--'}</strong>
              </div>
              <div className={`border rounded-xl p-3.5 ${cardBg}`}>
                <span className="text-[11px] opacity-70 block">Umidade</span>
                <strong className="text-lg font-bold text-sky-500">{selectedAlert ? `${selectedAlert.humidity}%` : '--'}</strong>
              </div>
              <div className={`border rounded-xl p-3.5 ${cardBg}`}>
                <span className="text-[11px] opacity-70 block">Vento</span>
                <strong className="text-lg font-bold text-amber-500">{selectedAlert ? `${selectedAlert.wind_kmh} km/h` : '--'}</strong>
              </div>
              <div className={`border rounded-xl p-3.5 ${cardBg}`}>
                <span className="text-[11px] opacity-70 block">Risco INPE</span>
                <strong className="text-lg font-bold text-orange-500">{selectedAlert ? `${Math.round(selectedAlert.fire_risk * 100)}%` : '--'}</strong>
              </div>
            </div>

            <WeatherRiskChart darkMode={darkMode} />
          </div>

          <div className="lg:col-span-5 space-y-5">
            <section className={`border rounded-2xl p-4 space-y-3 ${cardBg}`}>
              <h2 className="text-sm font-bold uppercase opacity-85 flex items-center gap-2">
                <ShieldAlert className="w-4 h-4 text-orange-500" /> Alertas Ativos ({alerts.length})
              </h2>
              <div className="space-y-2.5">
                {alerts.map((a) => (
                  <div
                    key={a.id}
                    onClick={() => setSelectedAlert(a)}
                    className={`p-3.5 rounded-xl border cursor-pointer ${a.id === selectedAlert?.id ? 'border-emerald-500 bg-emerald-500/10' : 'border-slate-800'}`}
                  >
                    <div className="flex justify-between items-center">
                      <b className="text-sm">{a.inside ? 'Foco dentro da propriedade' : `Foco a ${a.distance_km.toFixed(1)} km`}</b>
                      <span className="text-white text-[11px] font-bold px-2.5 py-0.5 rounded-full" style={{ background: COLORS[a.level] }}>
                        {LEVELS[a.level]}
                      </span>
                    </div>
                    <div className="mt-2 flex justify-between items-center text-xs opacity-75">
                      <span>{a.satellite}</span>
                      <button type="button" onClick={(e) => { e.stopPropagation(); openWhatsApp(a); }} className="text-emerald-500 font-semibold underline">
                        Ver WhatsApp
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </section>

            <section className={`border rounded-2xl p-4 space-y-3 ${cardBg}`}>
              <div className="flex justify-between items-center">
                <h2 className="text-sm font-bold uppercase opacity-85">Ações Preventivas & Brigada</h2>
                <span className="text-xs font-bold text-emerald-500">{completedCount}/{actions.length}</span>
              </div>
              <ul className="space-y-2">
                {actions.map((act) => (
                  <li key={act.id} className="p-2.5 rounded-xl border border-slate-800">
                    <label className="flex items-start gap-2.5 cursor-pointer">
                      <input type="checkbox" checked={act.completed} onChange={() => handleToggleAction(act)} className="mt-1 accent-emerald-500" />
                      <div className="text-xs">
                        <p className={act.completed ? 'line-through opacity-50' : 'font-medium'}>{act.type}</p>
                        <span className="text-[11px] opacity-60">Resp.: {act.responsible}</span>
                      </div>
                    </label>
                  </li>
                ))}
              </ul>
              <form onSubmit={handleAddAction} className="space-y-2 pt-1">
                <div className="grid grid-cols-3 gap-2">
                  <input value={actionType} onChange={(e) => setActionType(e.target.value)} placeholder="Nova medida..." className={`col-span-2 border rounded-lg px-3 py-2 text-xs ${inputBg}`} />
                  <input value={actionResponsible} onChange={(e) => setActionResponsible(e.target.value)} placeholder="Responsável" className={`border rounded-lg px-3 py-2 text-xs ${inputBg}`} />
                </div>
                <button type="submit" className="w-full py-2 rounded-lg bg-emerald-600 text-white text-xs font-semibold">
                  + Registrar Ação Preventiva
                </button>
              </form>
            </section>
          </div>
        </div>
      </main>

     {/* Modal de Cadastro de Nova Fazenda (MySQL) */}
      {newFarmModal && (
        <div className="fixed inset-0 z-[500] bg-black/75 flex items-center justify-center p-4">
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              const medida = newFarmCity.trim();
              await handleCreateFarm(e);
              if (medida) {
                setActionsMap((prev) => ({
                  ...prev,
                  [selectedProp?.id]: [
                    {
                      id: Date.now() + 1,
                      property_id: selectedProp?.id,
                      type: medida,
                      responsible: 'Proprietário',
                      performed_on: new Date().toISOString().slice(0, 10),
                      completed: false,
                    },
                    ...(prev[selectedProp?.id] ?? []),
                  ],
                }));
              }
              setNewFarmCity('');
            }}
            className="bg-slate-900 text-slate-100 border border-slate-700 rounded-2xl max-w-md w-full p-5 space-y-4"
          >
            <div className="flex justify-between items-center">
              <h3 className="font-bold text-emerald-400">Nova Fazenda</h3>
              <button type="button" onClick={() => setNewFarmModal(false)}>
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="space-y-3 text-xs">
              <div>
                <label className="block text-slate-400 font-semibold mb-1">Nome da Fazenda *</label>
                <input
                  required
                  value={newFarmName}
                  onChange={(e) => setNewFarmName(e.target.value)}
                  placeholder="Ex: Fazenda Boa Esperança"
                  className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-white"
                />
              </div>
              <div>
                <label className="block text-slate-400 font-semibold mb-1">Número (WhatsApp) *</label>
                <input
                  required
                  value={newFarmCar}
                  onChange={(e) => setNewFarmCar(e.target.value)}
                  placeholder="Ex: (99) 99999-9999"
                  className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-white"
                />
              </div>
              <div>
                <label className="block text-slate-400 font-semibold mb-1">Medidas a serem tomadas *</label>
                <input
                  required
                  value={newFarmCity}
                  onChange={(e) => setNewFarmCity(e.target.value)}
                  placeholder="Ex: Limpeza de aceiros e reserva de água"
                  className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-white"
                />
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-2 border-t border-slate-800">
              <button
                type="button"
                onClick={() => setNewFarmModal(false)}
                className="px-4 py-2 rounded-lg bg-slate-800 text-xs"
              >
                Cancelar
              </button>
              <button
                type="submit"
                disabled={savingFarm}
                className="px-4 py-2 rounded-lg bg-emerald-600 text-white text-xs font-semibold"
              >
                {savingFarm ? 'Salvando...' : 'Salvar Fazenda'}
              </button>
            </div>
          </form>
        </div>
      )}

      {whatsappModal && (
        <div className="fixed inset-0 z-[500] bg-black/75 flex items-center justify-center p-4">
          <div className="bg-slate-900 text-slate-100 border border-slate-700 rounded-2xl max-w-md w-full p-5 space-y-4">
            <div className="flex justify-between items-center">
              <h3 className="font-bold text-emerald-400">WhatsAppNotifier</h3>
              <button onClick={() => setWhatsappModal(null)}><X className="w-4 h-4" /></button>
            </div>
            <div className="bg-[#0b141a] p-4 rounded-xl text-xs font-mono whitespace-pre-line border border-emerald-900/50">
              {whatsappModal.text}
            </div>
            <p className="text-xs text-slate-400">Destino: {whatsappModal.phone}</p>
          </div>
        </div>
      )}

      {reportModal && (
        <div className="fixed inset-0 z-[500] bg-black/75 flex items-center justify-center p-4">
          <div className="bg-white text-slate-900 rounded-2xl max-w-lg w-full p-6 space-y-4">
            <div className="flex justify-between items-center border-b pb-3">
              <h3 className="font-bold text-lg text-emerald-800">Relatório de Diligência Ambiental</h3>
              <button onClick={() => setReportModal(false)}><X className="w-5 h-5" /></button>
            </div>
            <div className="text-xs space-y-2">
              <p><strong>Produtor:</strong> {user?.name || 'Gestor Rural'}</p>
              <p><strong>Propriedade:</strong> {selectedProp.name} ({selectedProp.area_ha} ha)</p>
              <p><strong>Focos Monitorados:</strong> {alerts.length}</p>
              <p><strong>Ações Concluídas:</strong> {completedCount} de {actions.length}</p>
            </div>
            <div className="flex justify-end gap-2 pt-2 border-t">
              <button onClick={() => setReportModal(false)} className="px-4 py-2 rounded-lg bg-slate-200 text-xs font-semibold">Fechar</button>
              <button onClick={() => window.print()} className="px-4 py-2 rounded-lg bg-emerald-700 text-white text-xs font-semibold">Imprimir / PDF</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}