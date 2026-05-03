import { useState, useEffect } from 'react';
import { MapContainer, TileLayer, CircleMarker, Popup } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import type { CrowdStatusResponse } from '../lib/adminApi';
import { fetchCrowdStatus } from '../lib/adminApi';
import { Map as MapIcon, RefreshCw, AlertTriangle, Layers, Info, Navigation, Activity } from 'lucide-react';

const PLACE_COORDINATES: Record<string, { lat: number; lng: number; name: string }> = {
  railway_station: { lat: 13.0827, lng: 80.2707, name: 'Railway Station' },
  mall: { lat: 12.9850, lng: 80.2200, name: 'Phoenix Mall' },
  market: { lat: 13.0358, lng: 80.2300, name: 'T. Nagar Market' },
  bus_stand: { lat: 13.0820, lng: 80.2751, name: 'Mofussil Bus Terminus' },
  temple: { lat: 13.0356, lng: 80.2678, name: 'Kapaleeshwarar Temple' },
};

function getColor(count: number, threshold: number = 80) {
  if (count < threshold * 0.5) return '#22c55e';
  if (count < threshold) return '#eab308';
  return '#ef4444';
}

function getRadius(count: number) {
  return Math.max(25, Math.min(25 + count / 1.5, 60));
}

export default function MapsPage() {
  const [crowd, setCrowd] = useState<CrowdStatusResponse | null>(null);
  const [loading, setLoading] = useState(false);

  const loadData = async () => {
    setLoading(true);
    try {
      const data = await fetchCrowdStatus();
      setCrowd(data);
    } catch (err) {
      console.error('Failed to load telemetry:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
    const interval = setInterval(loadData, 10_000);
    return () => clearInterval(interval);
  }, []);

  const getPlaceCrowd = (placeType: string) => {
    if (!crowd) return 0;
    return crowd.cameras
      .filter((c) => c.placeType === placeType)
      .reduce((sum, c) => sum + c.peopleCount, 0);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-12 sm:px-6 lg:px-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-10 animate-fade-in">
        <div className="flex items-start gap-4">
          <div className="w-14 h-14 bg-header/5 rounded-2xl flex items-center justify-center text-header shrink-0 shadow-sm border border-header/10">
            <MapIcon className="w-8 h-8" />
          </div>
          <div>
            <h1 className="text-3xl font-bold text-accent-primary tracking-tight">Geo-Spatial Telemetry</h1>
            <p className="mt-1 text-accent-muted flex items-center gap-2">
              <Activity className="w-4 h-4 text-green-500" />
              Live population density across monitored zones
            </p>
          </div>
        </div>
        <button
          onClick={loadData}
          disabled={loading}
          className="flex items-center gap-2 px-6 py-3 bg-white border border-header/10 text-header font-bold rounded-2xl hover:bg-header/5 transition-all shadow-sm active:scale-95 disabled:opacity-50"
        >
          <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          {loading ? 'Refreshing Map...' : 'Refresh Telemetry'}
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        <div className="lg:col-span-3">
          <div className="rounded-[2.5rem] overflow-hidden border border-header/10 shadow-2xl relative animate-fade-in delay-100">
            {/* Map UI Overlays */}
            <div className="absolute top-6 left-6 z-[1000] invisible md:visible">
               <div className="glass p-4 rounded-2xl border border-header/5 space-y-3">
                  <p className="text-[10px] font-bold text-accent-muted uppercase tracking-widest leading-none mb-1">Density Legend</p>
                  <div className="flex items-center gap-3">
                    <div className="w-3 h-3 rounded-full bg-green-500 shadow-sm shadow-green-500/20" />
                    <span className="text-xs font-bold text-accent-primary">SAFE ZONE</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="w-3 h-3 rounded-full bg-yellow-500 shadow-sm shadow-yellow-500/20" />
                    <span className="text-xs font-bold text-accent-primary">WARNING AREA</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="w-3 h-3 rounded-full bg-red-500 shadow-sm shadow-red-500/20" />
                    <span className="text-xs font-bold text-accent-primary">OVERCROWDED</span>
                  </div>
               </div>
            </div>

            <MapContainer
              center={[13.0827, 80.2707]}
              zoom={12}
              zoomControl={false}
              style={{ height: '600px', width: '100%', filter: 'grayscale(0.2) contrast(1.1)' }}
            >
              <TileLayer
                attribution='&copy; OpenStreetMap'
                url="https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png"
              />
              {Object.entries(PLACE_COORDINATES).map(([placeType, coords]) => {
                const crowdCount = getPlaceCrowd(placeType);
                const threshold = crowd?.alert?.threshold || 80;
                const color = getColor(crowdCount, threshold);
                return (
                  <CircleMarker
                    key={placeType}
                    center={[coords.lat, coords.lng]}
                    radius={getRadius(crowdCount)}
                    pathOptions={{
                      color: color,
                      fillColor: color,
                      fillOpacity: 0.4,
                      weight: 2,
                      dashArray: crowdCount > threshold ? '5, 10' : undefined
                    }}
                  >
                    <Popup className="premium-popup">
                      <div className="p-2 min-w-[150px]">
                        <div className="flex justify-between items-start mb-2">
                           <span className="text-[10px] font-bold text-accent-muted uppercase tracking-tight">{placeType.replace('_', ' ')}</span>
                           <Layers className="w-3 h-3 text-header/40" />
                        </div>
                        <h3 className="font-bold text-accent-primary text-base leading-tight mb-3">{coords.name}</h3>
                        <div className="flex items-end gap-2 mb-4">
                           <span className="text-2xl font-black text-accent-primary leading-none">{crowdCount}</span>
                           <span className="text-[10px] font-bold text-accent-muted uppercase mb-0.5">Entrants</span>
                        </div>
                        <div className={`p-2 rounded-lg text-center font-bold text-[10px] uppercase tracking-widest ${
                          crowdCount > threshold ? 'bg-red-100 text-red-700' : 'bg-green-100 text-green-700'
                        }`}>
                          {crowdCount > threshold ? 'Overcrowded' : 'Nominal Population'}
                        </div>
                      </div>
                    </Popup>
                  </CircleMarker>
                );
              })}
            </MapContainer>
          </div>
        </div>

        <div className="lg:col-span-1 space-y-4 animate-fade-in delay-200">
           <div className="glass p-6 rounded-[2rem] border border-header/5 mb-6">
              <div className="flex items-center gap-3 mb-6">
                 <div className="w-10 h-10 bg-header/5 rounded-xl flex items-center justify-center">
                    <Navigation className="w-5 h-5 text-header" />
                 </div>
                 <h2 className="text-xl font-bold text-accent-primary leading-tight">Zone Telemetry</h2>
              </div>
              
              <div className="space-y-3 max-h-[480px] overflow-y-auto pr-2 custom-scrollbar">
                {Object.entries(PLACE_COORDINATES).map(([placeType, coords]) => {
                  const count = getPlaceCrowd(placeType);
                  const threshold = crowd?.alert?.threshold || 80;
                  const status = count > threshold ? 'Critical' : count > threshold * 0.5 ? 'Moderate' : 'Safe';
                  return (
                    <div
                      key={placeType}
                      className="p-4 rounded-2xl bg-white/40 border border-header/5 card-hover transition-all"
                    >
                       <div className="flex justify-between items-start mb-2">
                          <p className="text-[10px] font-bold text-accent-muted uppercase tracking-widest">{coords.name}</p>
                          <span className={`px-2 py-0.5 rounded-md text-[8px] font-bold uppercase tracking-widest ${
                            status === 'Critical' ? 'bg-red-100 text-red-600' :
                            status === 'Moderate' ? 'bg-yellow-100 text-yellow-600' :
                            'bg-green-100 text-green-600'
                          }`}>
                            {status}
                          </span>
                       </div>
                       <div className="flex items-end justify-between">
                          <span className="text-2xl font-bold text-accent-primary">{count}</span>
                          <span className="text-[10px] font-medium text-accent-muted italic mb-1">
                            {Math.round((count/threshold) * 100)}% cap
                          </span>
                       </div>
                    </div>
                  );
                })}
              </div>
           </div>

           <div className="p-6 rounded-[2rem] bg-header/5 border border-header/10">
              <div className="flex items-start gap-4">
                 <div className="w-10 h-10 rounded-xl bg-header/10 flex items-center justify-center shrink-0">
                    <Info className="w-5 h-5 text-header" />
                 </div>
                 <div>
                    <p className="text-xs font-bold text-accent-primary mb-1 uppercase tracking-tight">System Notice</p>
                    <p className="text-[10px] text-accent-muted leading-relaxed font-medium">
                       Live map data is synchronized with CCTV feed analysis every 10 seconds. Marker radius indicates total area occupancy.
                    </p>
                 </div>
              </div>
           </div>
        </div>
      </div>
    </div>
  );
}
