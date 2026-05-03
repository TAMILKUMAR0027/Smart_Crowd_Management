import { useEffect, useState } from 'react';
import type { AdminOverview, CrowdStatusResponse } from '../lib/adminApi';
import { fetchAdminOverview, fetchCrowdStatus } from '../lib/adminApi';
import { Camera, Users, Shield, Radio, AlertTriangle, CheckCircle, Info, ChevronRight } from 'lucide-react';

function statusColor(status: CrowdStatusResponse['status']) {
  if (status === 'Safe') return 'bg-green-100/50 text-green-700 border-green-200';
  if (status === 'Warning') return 'bg-yellow-100/50 text-yellow-700 border-yellow-200';
  return 'bg-red-100/50 text-red-700 border-red-200';
}

function StatusIcon({ status }: { status: CrowdStatusResponse['status'] }) {
  if (status === 'Safe') return <CheckCircle className="w-4 h-4" />;
  if (status === 'Warning') return <Info className="w-4 h-4" />;
  return <AlertTriangle className="w-4 h-4" />;
}

export default function DashboardPage() {
  const [overview, setOverview] = useState<AdminOverview | null>(null);
  const [crowd, setCrowd] = useState<CrowdStatusResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = async () => {
    try {
      const [ov, cr] = await Promise.all([fetchAdminOverview(), fetchCrowdStatus()]);
      setOverview(ov);
      setCrowd(cr);
      setError(null);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to load dashboard');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  return (
    <div className="max-w-7xl mx-auto px-4 py-12 sm:px-6 lg:px-8">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 animate-fade-in">
        <div>
          <h1 className="text-3xl font-bold text-accent-primary tracking-tight">Main Dashboard</h1>
          <p className="mt-2 text-accent-muted flex items-center gap-2">
            <span className="relative flex h-2 w-2">
               <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
               <span className="relative inline-flex rounded-full h-2 w-2 bg-green-500"></span>
            </span>
            Real-time system overview and crowd analytics
          </p>
        </div>
        <button 
          onClick={load}
          disabled={loading}
          className="px-4 py-2 rounded-xl bg-header/5 hover:bg-header/10 text-header font-semibold text-sm transition-colors border border-header/10 flex items-center gap-2 disabled:opacity-50"
        >
          <Radio className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          {loading ? 'Refreshing...' : 'Refresh Live Data'}
        </button>
      </div>

      {error && (
        <div className="mt-8 p-4 rounded-2xl bg-red-50 border border-red-100 text-red-700 flex items-center gap-3 animate-fade-in">
          <AlertTriangle className="w-5 h-5" />
          <p className="text-sm font-medium">{error}</p>
        </div>
      )}

      {/* Overview Cards */}
      <div className="mt-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {[
          { label: 'Total Cameras', value: overview?.totalCameras ?? '-', icon: Camera, delay: 'delay-100' },
          { label: 'Active Streams', value: overview?.activeCameras ?? '-', icon: Radio, delay: 'delay-200' },
          { label: 'Total Crowd', value: overview?.totalCrowdCount ?? '-', icon: Users, delay: 'delay-300' },
          { label: 'Gate Access', value: overview?.gateStatus ?? '-', icon: Shield, delay: 'delay-300' }
        ].map((card, i) => (
          <div key={i} className={`glass p-6 rounded-3xl animate-fade-in card-hover ${card.delay}`}>
            <div className="flex items-center justify-between">
              <div className="w-12 h-12 bg-header/5 rounded-2xl flex items-center justify-center">
                <card.icon className="w-6 h-6 text-header" />
              </div>
            </div>
            <p className="mt-6 text-sm font-bold text-accent-muted uppercase tracking-wider">{card.label}</p>
            <p className="mt-1 text-3xl font-bold text-accent-primary">{card.value}</p>
          </div>
        ))}
      </div>

      {/* Live Status Sections */}
      <div className="mt-10 grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
        {/* Left: Overall Status */}
        <div className="lg:col-span-1 glass p-8 rounded-[2.5rem] animate-fade-in delay-300">
          <h2 className="text-xl font-bold text-accent-primary leading-none">System Status</h2>
          <p className="mt-2 text-sm text-accent-muted">Global safety assessment</p>
          
          {crowd ? (
            <div className="mt-8">
              <div className={`p-6 rounded-3xl border ${statusColor(crowd.status)} flex flex-col items-center text-center`}>
                <div className="w-16 h-16 rounded-full bg-white/50 flex items-center justify-center mb-4 border border-white">
                  {crowd.status === 'Safe' ? <Shield className="w-8 h-8" /> : <AlertTriangle className="w-8 h-8" />}
                </div>
                <p className="text-2xl font-bold">{crowd.status}</p>
                <p className="mt-1 text-sm font-medium opacity-70">Monitored Population: {crowd.totalCount}</p>
              </div>

              {crowd.alert.alertTriggered && (
                <div className="mt-6 p-4 rounded-2xl bg-red-50 border border-red-100 animate-pulse">
                  <div className="flex items-center gap-2 text-red-700 font-bold text-sm">
                    <AlertTriangle className="w-4 h-4" />
                    Critical Alert
                  </div>
                  <p className="mt-2 text-xs text-red-600/80 leading-relaxed font-medium">
                    Overcrowding detected (Threshold: {crowd.alert.threshold}). 
                    WhatsApp broadcasts: {!crowd.alert.whatsappConfigured ? 'Pending Config' : 'Active'}.
                  </p>
                </div>
              )}

              <button className="w-full mt-8 py-4 rounded-2xl bg-accent-primary text-white font-bold text-sm hover:bg-header transition-colors shadow-lg shadow-accent-primary/20 flex items-center justify-center gap-2">
                Emergency Protocol Info
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <div className="mt-8 space-y-4 animate-pulse">
              <div className="h-32 bg-header/5 rounded-3xl" />
              <div className="h-20 bg-header/5 rounded-3xl" />
            </div>
          )}
        </div>

        {/* Middle/Right: Per Camera Detail */}
        <div className="lg:col-span-2 glass p-8 rounded-[2.5rem] animate-fade-in delay-300">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-xl font-bold text-accent-primary leading-none">Live Camera Feeds</h2>
              <p className="mt-2 text-sm text-accent-muted">Detailed zone-wise analytical breakdown</p>
            </div>
          </div>
          
          <div className="mt-8 grid grid-cols-1 md:grid-cols-2 gap-4">
            {crowd?.cameras.map((cam) => (
              <div key={cam.id} className="rounded-3xl border border-header/5 bg-white/30 card-hover flex flex-col overflow-hidden">
                <div className="relative aspect-video bg-black/90 overflow-hidden">
                   <img
                     src={`http://localhost:5000/api/admin/stream/${cam.id}`}
                     alt={cam.name}
                     className="w-full h-full object-cover"
                     onError={(e) => {
                        (e.target as HTMLImageElement).src = 'https://images.unsplash.com/photo-1557683311-eac922347aa1?q=80&w=1200&auto=format&fit=crop';
                     }}
                   />
                   <div className="absolute top-3 right-3">
                      <div className={`px-2 py-0.5 rounded-lg border text-[8px] font-black uppercase tracking-wider flex items-center gap-1 ${statusColor(cam.status)}`}>
                        <StatusIcon status={cam.status} />
                        {cam.status}
                      </div>
                   </div>
                </div>
                
                <div className="p-4">
                  <div className="flex items-center gap-3 mb-3">
                    <div className="w-8 h-8 bg-header/5 rounded-lg flex items-center justify-center">
                      <Camera className="w-4 h-4 text-header" />
                    </div>
                    <span className="font-bold text-accent-primary text-sm truncate">{cam.name}</span>
                  </div>
                  
                  <div className="flex items-end justify-between">
                     <div className="flex items-baseline gap-1">
                        <span className="text-2xl font-black text-accent-primary">{cam.peopleCount}</span>
                        <span className="text-[9px] font-bold text-accent-muted uppercase tracking-tighter">Detections</span>
                     </div>
                  </div>
                  
                  <div className="mt-4 w-full h-1 bg-header/5 rounded-full overflow-hidden">
                    <div 
                      className={`h-full transition-all duration-1000 ${cam.status === 'Safe' ? 'bg-green-500' : cam.status === 'Warning' ? 'bg-yellow-500' : 'bg-red-500'}`}
                      style={{ width: `${Math.min((cam.peopleCount / (crowd.alert.threshold / 2)) * 100, 100)}%` }}
                    />
                  </div>
                </div>
              </div>
            )) || [...Array(4)].map((_, i) => (
              <div key={i} className="h-48 bg-header/5 rounded-3xl animate-pulse" />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
