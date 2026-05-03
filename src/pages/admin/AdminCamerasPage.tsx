import { useEffect, useState } from "react";
import AdminLayout from "../../components/admin/AdminLayout";
import type {
  AdminCamera,
  CameraCrowdStatus,
  CrowdStatusResponse,
  PlaceType,
} from "../../lib/adminApi";
import {
  fetchAdminCameras,
  fetchCrowdStatus,
} from "../../lib/adminApi";
import { Camera, RefreshCw, Layers, Shield, Play, Info, Activity, AlertCircle, ChevronRight, UserCheck } from "lucide-react";

const PLACE_OPTIONS: { value: PlaceType; label: string }[] = [
  { value: "railway_station", label: "Railway Hub" },
  { value: "mall", label: "Smart Mall" },
  { value: "market", label: "Public Market" },
  { value: "bus_stand", label: "Bus Terminal" },
  { value: "temple", label: "Sanctuary" },
];

function badgeColor(status: CameraCrowdStatus["status"]) {
  if (status === "Safe") return "bg-green-100 text-green-700 border-green-200";
  if (status === "Warning") return "bg-yellow-100 text-yellow-700 border-yellow-200";
  return "bg-red-100 text-red-700 border-red-200";
}

export default function AdminCamerasPage() {
  const [cameras, setCameras] = useState<AdminCamera[]>([]);
  const [crowd, setCrowd] = useState<CrowdStatusResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [selectedPlace, setSelectedPlace] = useState<PlaceType | null>(null);

  const loadData = async (isRefresh = false) => {
    if (isRefresh) setRefreshing(true);
    try {
      const [cams, cr] = await Promise.all([
        fetchAdminCameras(),
        fetchCrowdStatus(),
      ]);
      setCameras(cams);
      setCrowd(cr);
      setError(null);
    } catch (err: any) {
      setError(err.message || "Cloud interface failed to synchronize camera feeds");
    } finally {
      if (isRefresh) setRefreshing(false);
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
    const interval = setInterval(() => loadData(true), 15000);
    return () => clearInterval(interval);
  }, []);

  const cameraStatusMap = new Map<number, CameraCrowdStatus>();
  crowd?.cameras.forEach((c) => cameraStatusMap.set(c.id, c));

  const filteredCameras = selectedPlace
    ? cameras.filter((cam) => cam.placeType === selectedPlace)
    : [];

  return (
    <AdminLayout>
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-10 animate-fade-in">
        <div className="flex items-start gap-4">
          <div className="w-14 h-14 bg-header/5 rounded-2xl flex items-center justify-center text-header shrink-0 shadow-sm border border-header/10 transition-transform hover:rotate-12">
            <Camera className="w-8 h-8" />
          </div>
          <div>
            <h1 className="text-3xl font-black text-accent-primary tracking-tight">CCTV Surveillance Hub</h1>
            <p className="mt-2 text-accent-muted flex items-center gap-2 font-medium">
              <Activity className="w-4 h-4 text-green-500" />
              Live stream analytics and spatial entity tracking
            </p>
          </div>
        </div>
        <button
          onClick={() => loadData(true)}
          disabled={refreshing}
          className="flex items-center gap-2 px-6 py-3 bg-white border border-header/10 text-header font-bold rounded-2xl hover:bg-header/5 transition-all shadow-sm active:scale-95 disabled:opacity-50"
        >
          <RefreshCw className={`w-4 h-4 ${refreshing ? 'animate-spin' : ''}`} />
          {refreshing ? 'Syncing Feeds...' : 'Manual Feed Sync'}
        </button>
      </div>

      {error && (
        <div className="mb-8 p-4 rounded-2xl bg-red-50 border border-red-200 text-red-700 flex items-center gap-3 animate-fade-in">
          <AlertCircle className="w-5 h-5" />
          <p className="text-sm font-bold">{error}</p>
        </div>
      )}

      <div className="mb-10 animate-fade-in delay-100">
        <p className="text-[10px] font-bold text-accent-muted uppercase tracking-[0.2em] mb-4 flex items-center gap-2">
          <Layers className="w-3 h-3" />
          Active Jurisdiction Selectors
        </p>
        <div className="flex flex-wrap gap-3">
          {PLACE_OPTIONS.map(({ value, label }) => (
            <button
              key={value}
              type="button"
              onClick={() => setSelectedPlace(value)}
              className={`px-5 py-3 rounded-2xl text-sm font-bold transition-all border flex items-center gap-3 ${
                selectedPlace === value
                  ? "bg-header text-white border-header shadow-xl shadow-header/20 translate-y-[-2px]"
                  : "bg-white border-header/10 text-accent-muted hover:border-header/40 hover:bg-header/5"
              }`}
            >
              <div className={`w-2 h-2 rounded-full ${selectedPlace === value ? 'bg-white' : 'bg-header/20'}`} />
              {label}
            </button>
          ))}
        </div>
      </div>

      {loading && !cameras.length ? (
        <div className="flex flex-col items-center justify-center py-32 opacity-20">
           <RefreshCw className="w-16 h-16 animate-spin mb-6" />
           <p className="text-xs font-black uppercase tracking-[0.3em]">Acquiring Hardware Link</p>
        </div>
      ) : !selectedPlace ? (
        <div className="flex flex-col items-center justify-center py-20 text-center glass rounded-[3rem] border border-header/5 animate-fade-in delay-200">
           <div className="w-20 h-20 bg-header/5 rounded-[2.5rem] flex items-center justify-center mb-6 border border-header/5 shadow-inner">
             <Layers className="w-10 h-10 text-header/20" />
           </div>
           <p className="text-xl font-bold text-accent-primary">Surveillance Queue Empty</p>
           <p className="text-sm text-accent-muted mt-2 max-w-xs leading-relaxed">Please select an operational zone from the menu above to initialize live video streams and AI detection overlay.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-8 animate-fade-in delay-200">
          {filteredCameras.map((cam) => {
            const status = cameraStatusMap.get(cam.id);
            return (
              <div
                key={cam.id}
                className="group bg-white rounded-[2.5rem] shadow-sm border border-header/5 overflow-hidden flex flex-col hover:shadow-2xl hover:border-header/20 transition-all duration-500 hover:-translate-y-2"
              >
                {/* HEADER */}
                <div className="px-6 py-5 bg-gray-50/30 border-b border-header/5 flex items-center justify-between">
                  <div className="flex items-center gap-4">
                     <div className="w-10 h-10 bg-white rounded-xl flex items-center justify-center shadow-sm border border-header/5 group-hover:bg-header group-hover:text-white transition-colors duration-500">
                        <Camera className="w-5 h-5" />
                     </div>
                     <div>
                        <p className="text-sm font-black text-accent-primary tracking-tight leading-none mb-1">
                          {cam.name}
                        </p>
                        <p className="text-[10px] text-accent-muted font-bold uppercase tracking-tighter">
                          ID: CLOUD-{cam.id.toString().padStart(4, '0')}
                        </p>
                     </div>
                  </div>
                  <div className="p-2 bg-white/50 rounded-lg border border-header/5 hover:bg-white transition-colors cursor-help group/info" title="Hardware Specs">
                    <Info className="w-4 h-4 text-header/30 group-hover/info:text-header transition-colors" />
                  </div>
                </div>

                {/* VIDEO STREAM CONTAINER */}
                <div className="relative aspect-video bg-header overflow-hidden">
                   <div className="absolute inset-0 z-10 bg-gradient-to-t from-header/60 to-transparent flex flex-col justify-end p-6 opacity-0 group-hover:opacity-100 transition-opacity duration-500">
                       <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2">
                             <div className="w-2 h-2 rounded-full bg-red-600 animate-pulse shadow-[0_0_8px_rgba(220,38,38,0.8)]" />
                             <span className="text-[10px] font-black text-white uppercase tracking-widest">Live Encrypted Protocol</span>
                          </div>
                          <Play className="w-5 h-5 text-white fill-white/20" />
                       </div>
                   </div>
                   
                   {/* Overlay UI when NOT hovered */}
                   <div className="absolute top-4 right-4 z-20 transition-transform duration-500 group-hover:scale-110">
                      {status && (
                        <div className={`px-3 py-1.5 rounded-xl border-2 backdrop-blur-md shadow-2xl ${badgeColor(status.status).replace('bg-', 'bg-white/90 ').replace('text-', 'text-accent-primary font-black ')}`}>
                            <div className="flex items-center gap-2">
                               <UserCheck className={`w-3 h-3 ${status.status === 'Safe' ? 'text-green-600' : 'text-red-600'}`} />
                               <span className="text-xs">{status.status}</span>
                            </div>
                        </div>
                      )}
                   </div>

                  <img
                    src={`${import.meta.env.VITE_API_BASE_URL || ''}/api/admin/stream/${cam.id}`}
                    alt={cam.name}
                    className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110 grayscale group-hover:grayscale-0"
                    onError={(e) => {
                       (e.target as HTMLImageElement).src = 'https://images.unsplash.com/photo-1557683316-973673baf926?q=80&w=1200&auto=format&fit=crop';
                    }}
                  />
                  
                  {/* Bottom Stats Overlay */}
                   <div className="absolute bottom-4 left-4 z-20">
                      <div className="glass px-4 py-2 rounded-2xl border border-white/20 shadow-xl flex items-center gap-3">
                         <div className="p-1.5 bg-header-light/20 rounded-lg">
                            <Activity className="w-3 h-3 text-header-light" />
                         </div>
                         <div className="flex items-baseline gap-1">
                            <span className="text-lg font-black text-white leading-none">{status?.peopleCount || 0}</span>
                            <span className="text-[8px] font-bold text-white/60 uppercase tracking-tighter">Detected Entities</span>
                         </div>
                      </div>
                   </div>
                </div>

                {/* FOOTER ACTION */}
                <div className="p-4 flex items-center justify-between border-t border-header/5 mt-auto">
                   <div className="flex gap-2">
                      <div className="w-2 h-2 rounded-full bg-white/40 shadow-sm" />
                      <div className="w-2 h-2 rounded-full bg-white/40 shadow-sm" />
                   </div>
                   <button className="flex items-center gap-2 text-[10px] font-black text-header uppercase tracking-widest hover:translate-x-1 transition-transform group/btn">
                     Expand View
                     <ChevronRight className="w-3 h-3 group-hover/btn:translate-x-1 transition-transform" />
                   </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </AdminLayout>
  );
}