import { useEffect, useState } from 'react';
import AdminLayout from '../../components/admin/AdminLayout';
import type { AdminOverview, PlaceType } from '../../lib/adminApi';
import { fetchAdminOverview, updateGate } from '../../lib/adminApi';
import { Shield, Lock, Unlock, RefreshCw, AlertCircle, ChevronRight, Activity, MapPin, Layers, Info } from 'lucide-react';

const PLACE_LABELS: Record<PlaceType, string> = {
  railway_station: 'Railway Hub',
  mall: 'Smart Mall',
  market: 'Grand Market',
  bus_stand: 'Bus Terminal',
  temple: 'Sanctuary',
};

export default function AdminGateControlPage() {
  const [overview, setOverview] = useState<AdminOverview | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [updatingPlace, setUpdatingPlace] = useState<PlaceType | null>(null);

  const load = async () => {
    setLoading(true);
    try {
      const ov = await fetchAdminOverview();
      setOverview(ov);
      setError(null);
    } catch (err: any) {
      setError(err.message || 'Cloud linkage failed for gate telemetry');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const handleGate = async (placeType: PlaceType, action: 'open' | 'close') => {
    setUpdatingPlace(placeType);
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
      setError(err.message || 'Gate override command failed on the cloud gateway');
    } finally {
      setUpdatingPlace(null);
    }
  };

  return (
    <AdminLayout>
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-10 animate-fade-in">
        <div className="flex items-start gap-4">
          <div className="w-14 h-14 bg-header/5 rounded-2xl flex items-center justify-center text-header shrink-0 shadow-sm border border-header/10 transition-transform hover:-rotate-12">
            <Shield className="w-8 h-8" />
          </div>
          <div>
            <h1 className="text-3xl font-black text-accent-primary tracking-tight">Manual Override Center</h1>
            <p className="mt-2 text-accent-muted flex items-center gap-2 font-medium">
              <Lock className="w-4 h-4 text-header" />
              Direct administrative control of physical entry barriers
            </p>
          </div>
        </div>
        <button
          onClick={load}
          disabled={loading}
          className="flex items-center gap-2 px-6 py-3 bg-white border border-header/10 text-header font-bold rounded-2xl hover:bg-header/5 transition-all shadow-sm active:scale-95 disabled:opacity-50"
        >
          <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          {loading ? 'Polling Gateways...' : 'Sync Gate Telemetry'}
        </button>
      </div>

      {error && (
        <div className="mb-8 p-4 rounded-2xl bg-red-50 border border-red-200 text-red-700 flex items-center gap-3 animate-fade-in">
          <AlertCircle className="w-5 h-5" />
          <p className="text-sm font-bold">{error}</p>
        </div>
      )}

      {loading && !overview ? (
        <div className="flex flex-col items-center justify-center py-32 opacity-20">
           <RefreshCw className="w-16 h-16 animate-spin mb-6" />
           <p className="text-xs font-black uppercase tracking-[0.3em]">Querying Hardware Controller</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-8 animate-fade-in delay-100">
          {overview?.places.map((place) => {
            const isOpen = place.gateStatus === 'Open';
            const busy = updatingPlace === place.placeType;
            return (
              <div
                key={place.placeType}
                className="group bg-white rounded-[2.5rem] p-10 border border-header/5 shadow-sm hover:shadow-2xl transition-all duration-500 relative overflow-hidden"
              >
                {/* Decorative Elements */}
                <div className="absolute top-0 right-0 w-24 h-24 bg-header/5 rounded-full blur-2xl -mr-12 -mt-12 group-hover:bg-header/10 transition-colors" />
                
                <div className="relative z-10">
                  <div className="flex justify-between items-start mb-8">
                     <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-header/5 rounded-xl flex items-center justify-center border border-header/5">
                           <MapPin className="w-5 h-5 text-header" />
                        </div>
                        <h2 className="text-xl font-black text-accent-primary tracking-tight">
                          {PLACE_LABELS[place.placeType]}
                        </h2>
                     </div>
                     <span className="text-[10px] font-bold text-accent-muted uppercase tracking-widest bg-gray-50 px-2 py-1 rounded-md border border-gray-100">Zone-{(Math.random() * 100).toFixed(0)}</span>
                  </div>

                  <div className="grid grid-cols-3 gap-4 mb-8">
                     <div className="p-3 rounded-2xl bg-gray-50/50 border border-gray-100 text-center">
                        <p className="text-[8px] font-bold text-accent-muted uppercase mb-1">Cams</p>
                        <p className="text-lg font-black text-accent-primary">{place.activeCameras}</p>
                     </div>
                     <div className="p-3 rounded-2xl bg-gray-50/50 border border-gray-100 text-center">
                        <p className="text-[8px] font-bold text-accent-muted uppercase mb-1">Load</p>
                        <p className="text-lg font-black text-accent-primary">{place.totalCrowdCount}</p>
                     </div>
                     <div className="p-3 rounded-2xl bg-gray-50/50 border border-gray-100 text-center">
                        <p className="text-[8px] font-bold text-accent-muted uppercase mb-1">Health</p>
                        <Activity className="w-4 h-4 text-green-500 mx-auto" />
                     </div>
                  </div>

                  <div className={`mb-10 p-6 rounded-[2rem] border transition-all duration-500 flex items-center justify-between ${
                    isOpen 
                      ? 'bg-green-50/50 border-green-200 text-green-700' 
                      : 'bg-red-50/50 border-red-200 text-red-700'
                  }`}>
                    <div>
                       <p className="text-[10px] font-black uppercase tracking-widest mb-1">State: {place.gateStatus}</p>
                       <p className="text-2xl font-black">{isOpen ? 'UNLOCKED' : 'LOCKED'}</p>
                    </div>
                    {isOpen ? <Unlock className="w-8 h-8 opacity-20" /> : <Lock className="w-8 h-8 opacity-20" />}
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <button
                      type="button"
                      disabled={busy || isOpen}
                      onClick={() => handleGate(place.placeType, 'open')}
                      className="py-4 px-6 rounded-2xl text-[10px] font-black uppercase tracking-widest bg-green-500 text-white hover:bg-green-600 disabled:opacity-30 disabled:grayscale transition-all shadow-xl shadow-green-500/20 active:scale-95 flex items-center justify-center gap-2 group/btn"
                    >
                      <Unlock className="w-4 h-4 group-hover/btn:rotate-12 transition-transform" />
                      De-Secure
                    </button>
                    <button
                      type="button"
                      disabled={busy || !isOpen}
                      onClick={() => handleGate(place.placeType, 'close')}
                      className="py-4 px-6 rounded-2xl text-[10px] font-black uppercase tracking-widest bg-red-600 text-white hover:bg-red-700 disabled:opacity-30 disabled:grayscale transition-all shadow-xl shadow-red-600/20 active:scale-95 flex items-center justify-center gap-2 group/btn"
                    >
                      <Lock className="w-4 h-4 group-hover/btn:-rotate-12 transition-transform" />
                      Secure
                    </button>
                  </div>
                </div>

                <div className="mt-6 pt-6 border-t border-header/5 flex items-center justify-between invisible group-hover:visible animate-fade-in">
                   <div className="flex items-center gap-2">
                      <Layers className="w-3 h-3 text-header/20" />
                      <span className="text-[9px] font-bold text-accent-muted uppercase tracking-tighter">Hardware Ready</span>
                   </div>
                   <button className="text-[9px] font-black text-header flex items-center gap-1 uppercase tracking-widest">
                      View Feeds <ChevronRight className="w-3 h-3" />
                   </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
      
      <div className="mt-12 p-8 glass rounded-[2.5rem] border border-header/5 animate-fade-in delay-300">
         <div className="flex items-start gap-5">
            <div className="w-12 h-12 bg-header/5 rounded-[1.5rem] flex items-center justify-center shrink-0 border border-header/10">
               <Info className="w-6 h-6 text-header" />
            </div>
            <div>
               <h3 className="text-xl font-bold text-accent-primary mb-2">Operational Integrity Warning</h3>
               <p className="text-sm text-accent-muted leading-relaxed font-medium">
                  Administrative gate overrides bypass all automated safety triggers. These actions are subject to permanent audit recording and must only be executed in accordance with Phase 3 emergency protocols or verified security maintenance tickets. Ensure local safety teams are informed before modifying state.
               </p>
            </div>
         </div>
      </div>
    </AdminLayout>
  );
}
