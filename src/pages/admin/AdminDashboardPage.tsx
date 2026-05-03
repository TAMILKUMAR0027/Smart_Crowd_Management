import { useCallback, useEffect, useState } from 'react';
import AdminLayout from '../../components/admin/AdminLayout';
import type {
  AdminOverview,
  CrowdStatusResponse,
  PlaceOverview,
  PlaceType,
} from '../../lib/adminApi';
import { fetchAdminOverview, fetchCrowdStatus, updateGate, getAdminInfo } from '../../lib/adminApi';
import { 
  Users, 
  Camera, 
  Shield, 
  AlertCircle, 
  RefreshCw, 
  Settings, 
  Activity, 
  ShieldAlert,
  ChevronRight,
  Unlock,
  Lock,
  MessageSquare
} from 'lucide-react';

const PLACE_LABELS: Record<PlaceType, string> = {
  railway_station: 'Railway',
  mall: 'Urban Mall',
  market: 'Grand Market',
  bus_stand: 'Bus Terminal',
  temple: 'Shrine Area',
};

const ALL_PLACE_TYPES: PlaceType[] = [
  'railway_station',
  'mall',
  'market',
  'bus_stand',
  'temple',
];

function statusColor(status: CrowdStatusResponse['status']) {
  if (status === 'Safe') return 'bg-green-100 text-green-700 border-green-200';
  if (status === 'Warning') return 'bg-yellow-100 text-yellow-700 border-yellow-200';
  return 'bg-red-100 text-red-700 border-red-200';
}

export default function AdminDashboardPage() {
  const adminInfo = getAdminInfo();
  const availablePlaces = adminInfo?.role === 'zone_admin' && adminInfo.placeType
    ? [adminInfo.placeType]
    : [...ALL_PLACE_TYPES];

  const [overview, setOverview] = useState<AdminOverview | null>(null);
  const [crowd, setCrowd] = useState<CrowdStatusResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedPlaces, setSelectedPlaces] = useState<PlaceType[]>(() => [...availablePlaces]);
  const [updatingGate, setUpdatingGate] = useState<PlaceType | null>(null);

  const load = useCallback(async () => {
    try {
      const [ov, cr] = await Promise.all([fetchAdminOverview(), fetchCrowdStatus()]);
      setOverview(ov);
      setCrowd(cr);
      setError(null);
    } catch (err: any) {
      setError(err.message || 'Telemetry synchronisation failed');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
    const interval = setInterval(load, 10_000);
    return () => clearInterval(interval);
  }, [load]);

  const togglePlace = (placeType: PlaceType) => {
    setSelectedPlaces((prev) =>
      prev.includes(placeType) ? prev.filter((p) => p !== placeType) : [...prev, placeType],
    );
  };

  const handleGate = async (placeType: PlaceType, action: 'open' | 'close') => {
    setUpdatingGate(placeType);
    try {
      const res = await updateGate(placeType, action);
      setOverview((prev) => {
        if (!prev?.places) return prev;
        return {
          ...prev,
          places: prev.places.map((p) =>
            p.placeType === res.placeType ? { ...p, gateStatus: res.gateStatus } : p,
          ),
        };
      });
      setError(null);
    } catch (err: any) {
      setError(err.message || 'Gate override transaction failed');
    } finally {
      setUpdatingGate(null);
    }
  };

  const selectedPlaceOverviews = overview?.places?.filter((p) => selectedPlaces.includes(p.placeType)) ?? [];
  const selectedTotalCameras = selectedPlaceOverviews.reduce((s, p) => s + p.totalCameras, 0);
  const selectedActiveCameras = selectedPlaceOverviews.reduce((s, p) => s + p.activeCameras, 0);
  const selectedTotalCrowd = selectedPlaceOverviews.reduce((s, p) => s + p.totalCrowdCount, 0);
  const filteredCameras = crowd?.cameras?.filter((c) => selectedPlaces.includes(c.placeType)) ?? [];

  return (
    <AdminLayout>
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-10">
        <div>
          <h1 className="text-3xl font-black text-accent-primary tracking-tight">Executive Dashboard</h1>
          <p className="mt-2 text-accent-muted flex items-center gap-2 font-medium">
            <Activity className="w-4 h-4 text-header" />
            Live system telemetry and operational control center
          </p>
        </div>
        <div className="flex flex-wrap gap-3">
           <button
             onClick={load}
             disabled={loading}
             className="flex items-center gap-2 px-6 py-3 bg-white border border-header/10 text-header font-bold rounded-2xl hover:bg-header/5 transition-all shadow-sm active:scale-95 disabled:opacity-50"
           >
             <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
             {loading ? 'Refreshing...' : 'Resync Live Data'}
           </button>
        </div>
      </div>

      {error && (
        <div className="mb-8 p-4 rounded-2xl bg-red-50 border border-red-200 text-red-700 flex items-center gap-3 animate-fade-in">
          <AlertCircle className="w-5 h-5" />
          <p className="text-sm font-bold">{error}</p>
        </div>
      )}

      {/* Filter Chips */}
      {availablePlaces.length > 1 && (
        <div className="mb-10 animate-fade-in delay-100">
          <p className="text-[10px] font-bold text-accent-muted uppercase tracking-[0.2em] mb-4 flex items-center gap-2">
            <Settings className="w-3 h-3" />
            Jurisdiction Filtering
          </p>
          <div className="flex flex-wrap gap-3">
            {availablePlaces.map((placeType) => (
              <button
                key={placeType}
                onClick={() => togglePlace(placeType)}
                className={`px-5 py-2.5 rounded-xl text-sm font-bold transition-all border ${
                  selectedPlaces.includes(placeType)
                    ? 'bg-header text-white border-header shadow-lg shadow-header/20'
                    : 'bg-white text-accent-muted border-header/10 hover:border-header/30 hover:bg-header/5'
                }`}
              >
                {PLACE_LABELS[placeType]}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* High-level Status */}
      {overview && selectedPlaces.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-12 animate-fade-in delay-200">
           {[
             { label: 'Total Cameras', value: selectedTotalCameras, icon: Camera, color: 'text-blue-600', bg: 'bg-blue-50' },
             { label: 'Online Streams', value: selectedActiveCameras, icon: Activity, color: 'text-green-600', bg: 'bg-green-50' },
             { label: 'Total Population', value: selectedTotalCrowd, icon: Users, color: 'text-header', bg: 'bg-header/5' },
             { label: 'System Alert', value: overview.overcrowded ? 'CRITICAL' : 'NOMINAL', icon: ShieldAlert, color: overview.overcrowded ? 'text-red-600' : 'text-gray-400', bg: overview.overcrowded ? 'bg-red-50' : 'bg-gray-50' }
           ].map((stat, i) => (
             <div key={i} className="bg-white rounded-[2rem] border border-header/5 p-6 shadow-sm hover:shadow-md transition-shadow group">
                <div className="flex justify-between items-start mb-4">
                   <div className={`w-12 h-12 ${stat.bg} rounded-2xl flex items-center justify-center border border-white/50 group-hover:scale-110 transition-transform`}>
                      <stat.icon className={`w-6 h-6 ${stat.color}`} />
                   </div>
                   <ChevronRight className="w-4 h-4 text-header/20" />
                </div>
                <p className="text-[10px] font-bold text-accent-muted uppercase tracking-widest">{stat.label}</p>
                <p className={`text-3xl font-black mt-1 ${stat.color}`}>{stat.value}</p>
             </div>
           ))}
        </div>
      )}

      {/* Operational Overrides */}
      {overview && selectedPlaces.length > 0 && (
        <div className="mb-12 animate-fade-in delay-300">
          <div className="flex items-center gap-3 mb-8">
             <div className="w-10 h-10 bg-header/5 rounded-xl flex items-center justify-center">
                <Shield className="w-5 h-5 text-header" />
             </div>
             <h2 className="text-xl font-bold text-accent-primary">Zone Overrides</h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
            {selectedPlaceOverviews.map((place: PlaceOverview) => {
              const isOpen = place.gateStatus === 'Open';
              const busy = updatingGate === place.placeType;
              return (
                <div
                  key={place.placeType}
                  className="bg-white rounded-[2.5rem] p-8 border border-header/5 shadow-sm hover:shadow-lg transition-all group"
                >
                  <div className="flex justify-between items-start mb-6">
                    <div>
                      <p className="text-sm font-black text-accent-primary uppercase tracking-tight">
                        {PLACE_LABELS[place.placeType]}
                      </p>
                      <div className="flex items-center gap-2 mt-1">
                         <div className={`w-2 h-2 rounded-full ${isOpen ? 'bg-green-500 animate-pulse' : 'bg-red-500'}`} />
                         <span className={`text-[10px] font-bold uppercase tracking-widest ${isOpen ? 'text-green-600' : 'text-red-600'}`}>
                           {place.gateStatus} Entry
                         </span>
                      </div>
                    </div>
                    <div className="p-3 bg-header/5 rounded-xl border border-header/5">
                       <Shield className="w-5 h-5 text-header/40" />
                    </div>
                  </div>
                  
                  <div className="grid grid-cols-2 gap-4 mb-8">
                     <div className="p-4 rounded-2xl bg-gray-50/50 border border-gray-100 italic">
                        <p className="text-[9px] font-bold text-accent-muted uppercase leading-none mb-2">Pop. Density</p>
                        <p className="text-2xl font-black text-accent-primary">{place.totalCrowdCount}</p>
                     </div>
                     <div className="p-4 rounded-2xl bg-gray-50/50 border border-gray-100 italic">
                        <p className="text-[9px] font-bold text-accent-muted uppercase leading-none mb-2">Streams</p>
                        <p className="text-2xl font-black text-accent-primary">{place.activeCameras}</p>
                     </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <button
                      type="button"
                      disabled={busy || isOpen}
                      onClick={() => handleGate(place.placeType, 'open')}
                      className="py-3 px-4 rounded-xl text-xs font-black uppercase tracking-widest bg-green-500 text-white hover:bg-green-600 disabled:opacity-30 disabled:grayscale transition-all shadow-md shadow-green-500/20 active:scale-95 flex items-center justify-center gap-2"
                    >
                      <Unlock className="w-3 h-3" />
                      Unlock
                    </button>
                    <button
                      type="button"
                      disabled={busy || !isOpen}
                      onClick={() => handleGate(place.placeType, 'close')}
                      className="py-3 px-4 rounded-xl text-xs font-black uppercase tracking-widest bg-red-600 text-white hover:bg-red-700 disabled:opacity-30 disabled:grayscale transition-all shadow-md shadow-red-600/20 active:scale-95 flex items-center justify-center gap-2"
                    >
                      <Lock className="w-3 h-3" />
                      Lock
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Camera Telemetry Table-like View */}
      {crowd && selectedPlaces.length > 0 && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start animate-fade-in delay-400">
          <div className="lg:col-span-1 bg-header rounded-[2.5rem] p-8 text-white relative overflow-hidden">
            <div className="absolute top-0 right-0 w-32 h-32 bg-white/5 rounded-full blur-2xl -mr-16 -mt-16" />
            <p className="text-[10px] font-bold text-white/40 uppercase tracking-[0.2em] mb-4">Central Registry</p>
            <div className="flex items-center gap-3 mb-8">
               <div className="w-12 h-12 bg-white/10 rounded-2xl flex items-center justify-center border border-white/10">
                  <Users className="w-6 h-6" />
               </div>
               <h3 className="text-2xl font-black">{crowd.totalCount} <span className="text-sm font-medium text-white/50 block tracking-normal mt-1">Detected Entrants</span></h3>
            </div>
            
            <div className={`p-5 rounded-2xl border mb-6 flex items-center gap-4 ${statusColor(crowd.status).replace('bg-', 'bg-white/10 ').replace('text-', 'text-white ')}`}>
               <Activity className="w-6 h-6" />
               <div>
                  <p className="text-[9px] font-bold uppercase tracking-widest leading-none mb-1">Global Health</p>
                  <p className="text-lg font-black">{crowd.status}</p>
               </div>
            </div>

            {crowd.alert?.alertTriggered && (
               <div className="p-5 rounded-2xl bg-red-500/20 border border-red-500/30 flex items-start gap-4">
                  <MessageSquare className="w-6 h-6 text-red-400" />
                  <div>
                     <p className="text-[9px] font-bold text-red-300 uppercase tracking-widest leading-none mb-1">Critical Event</p>
                     <p className="text-xs font-medium text-red-100 leading-relaxed">Population reached <span className="font-bold">{crowd.alert.threshold}</span> limit. Auto-broadcasting engaged via WhatsApp.</p>
                  </div>
               </div>
            )}
          </div>

          <div className="lg:col-span-2 bg-white rounded-[2.5rem] p-8 border border-header/5">
             <div className="flex items-center justify-between mb-8">
                <div className="flex items-center gap-3">
                   <div className="w-10 h-10 bg-header/5 rounded-xl flex items-center justify-center">
                      <Camera className="w-5 h-5 text-header" />
                   </div>
                   <h2 className="text-xl font-bold text-accent-primary">Stream Telemetry</h2>
                </div>
                <span className="text-[10px] font-bold text-accent-muted uppercase tracking-widest">{filteredCameras.length} Active Feeds</span>
             </div>
             
             <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {filteredCameras.map((cam) => (
                  <div key={cam.id} className="rounded-3xl border border-header/5 bg-gray-50/30 card-hover flex flex-col overflow-hidden group">
                    <div className="relative aspect-video bg-black/90 overflow-hidden">
                       <img
                         src={`http://localhost:5000/api/admin/stream/${cam.id}`}
                         alt={cam.name}
                         className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                         onError={(e) => {
                            (e.target as HTMLImageElement).src = 'https://images.unsplash.com/photo-1557683316-973673baf926?q=80&w=1200&auto=format&fit=crop';
                         }}
                       />
                       <div className="absolute top-3 right-3">
                          <div className={`w-2.5 h-2.5 rounded-full ${cam.status === 'Safe' ? 'bg-green-500 shadow-[0_0_10px_rgba(34,197,94,0.8)]' : 'bg-red-500 shadow-[0_0_10px_rgba(239,68,68,0.8)]'}`} />
                       </div>
                       <div className="absolute bottom-0 left-0 right-0 p-3 bg-gradient-to-t from-black/80 to-transparent">
                          <p className="text-[10px] font-black text-white/90 uppercase tracking-widest">{cam.name}</p>
                       </div>
                    </div>
                    
                    <div className="p-4 flex items-center justify-between">
                       <div className="flex items-end gap-1.5">
                          <span className="text-2xl font-black text-accent-primary leading-none">{cam.peopleCount}</span>
                          <span className="text-[8px] font-bold text-accent-muted uppercase tracking-tighter mb-1">Entities</span>
                       </div>
                       <div className={`px-2 py-1 rounded-lg text-[9px] font-black uppercase tracking-wider border ${statusColor(cam.status)}`}>
                         {cam.status}
                       </div>
                    </div>
                  </div>
                ))}
             </div>
          </div>
        </div>
      )}

      {selectedPlaces.length === 0 && overview && (
        <div className="flex flex-col items-center justify-center py-20 text-center glass rounded-[2.5rem] border border-header/5">
           <Settings className="w-16 h-16 text-header/10 mb-6 animate-spin-slow" />
           <p className="text-xl font-bold text-accent-primary">Jurisdiction Not Loaded</p>
           <p className="text-sm text-accent-muted mt-2">Activate at least one place from the filters above to initialize telemetry.</p>
        </div>
      )}
    </AdminLayout>
  );
}
