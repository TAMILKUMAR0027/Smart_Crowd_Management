import { useState, useEffect } from 'react';
import { Camera, Wifi, Settings, AlertTriangle, ShieldCheck, Activity, Users, Lock, Unlock, RefreshCw } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';

export default function LiveCamPage() {
  const { isAuthenticated, user } = useAuth();
  const [url, setUrl] = useState('');
  const [isUpdating, setIsUpdating] = useState(false);
  const [currentStatus, setCurrentStatus] = useState<any>(null);
  const [statusTimer, setStatusTimer] = useState<any>(null);

  // Fetch current status
  const fetchStatus = async () => {
    try {
      const baseUrl = import.meta.env.VITE_API_BASE_URL || '';
      const resp = await fetch(`${baseUrl}/api/camera/mobile/status`);
      const data = await resp.json();
      setCurrentStatus(data);
      if (data.url && !url) setUrl(data.url);
    } catch (err) {
      console.error('Failed to fetch mobile camera status:', err);
    }
  };

  useEffect(() => {
    fetchStatus();
    const interval = setInterval(fetchStatus, 3000); // Polling for count
    return () => clearInterval(interval);
  }, []);

  const handleUpdateUrl = async () => {
    setIsUpdating(true);
    try {
      const baseUrl = import.meta.env.VITE_API_BASE_URL || '';
      const resp = await fetch(`${baseUrl}/api/camera/mobile/url`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url }),
      });
      if (resp.ok) {
        await fetchStatus();
      }
    } catch (err) {
      alert('Failed to update URL');
    } finally {
      setIsUpdating(false);
    }
  };

  const streamUrl = currentStatus?.url ? `${import.meta.env.VITE_API_BASE_URL || ''}/api/admin/stream/99` : '';

  return (
    <div className="flex-1 bg-[#F0ECF9] py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-[#4F1D7C] flex items-center gap-3">
              <Camera className="w-8 h-8" />
              Live Mobile Cam
            </h1>
            <p className="text-[#5C3295] mt-1 font-medium opacity-80">
              Transform your mobile device into a smart crowd management sensor
            </p>
          </div>
          <div className="flex items-center gap-3 bg-white/60 p-1.5 rounded-full border border-[#4F1D7C]/10 backdrop-blur-sm">
            <div className={`flex items-center gap-2 px-4 py-1.5 rounded-full font-bold text-sm ${currentStatus?.active ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'}`}>
              <div className={`w-2 h-2 rounded-full ${currentStatus?.status ? 'bg-green-500 animate-pulse' : 'bg-gray-400'}`} />
              {currentStatus?.status ? 'LIVE' : 'OFFLINE'}
            </div>
            <div className="px-4 py-1.5 font-bold text-[#4F1D7C] text-sm">
              ID: 99
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Feed Section */}
          <div className="lg:col-span-2 space-y-6">
            <div className="bg-white rounded-3xl shadow-xl overflow-hidden border border-[#4F1D7C]/10 transition-all hover:shadow-2xl">
              <div className="p-4 bg-[#4F1D7C] text-white flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Activity className="w-4 h-4 animate-pulse" />
                  <span className="text-sm font-bold tracking-wider uppercase">Detection Stream</span>
                </div>
                {currentStatus?.active && (
                   <span className="text-[10px] bg-white/20 px-2 py-0.5 rounded font-mono">
                     YOLOv8n Active
                   </span>
                )}
              </div>
              
              <div className="aspect-video bg-black relative flex items-center justify-center group overflow-hidden">
                {currentStatus?.active ? (
                  <img 
                    src={streamUrl} 
                    alt="Mobile Stream" 
                    className="w-full h-full object-contain"
                    onError={(e) => {
                      (e.target as any).src = "https://images.unsplash.com/photo-1557683311-eac922347aa1?q=80&w=1000";
                    }}
                  />
                ) : (
                  <div className="flex flex-col items-center gap-4 text-white/40">
                    <Wifi className="w-16 h-16 opacity-20" />
                    <p className="font-medium">No active camera source</p>
                    <p className="text-xs max-w-[200px] text-center">Enter your mobile camera's IP address below and click start.</p>
                  </div>
                )}
                
                {/* HUD Overlay */}
                <div className="absolute top-4 left-4 flex flex-col gap-2 pointer-events-none">
                  <div className="bg-black/40 backdrop-blur-md px-3 py-1.5 rounded-lg border border-white/10">
                    <div className="flex items-center gap-2">
                      <Users className="w-4 h-4 text-purple-400" />
                      <span className="text-white font-bold text-lg">{currentStatus?.peopleCount || 0}</span>
                      <span className="text-white/60 text-[10px] uppercase font-bold">People</span>
                    </div>
                  </div>
                </div>
                
                <div className="absolute bottom-4 right-4 pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity">
                  <div className="bg-[#4F1D7C]/80 backdrop-blur-md px-3 py-1.5 rounded-lg text-white text-[10px] font-bold">
                    CROWD-AI ENGINE V2.4
                  </div>
                </div>
              </div>
            </div>

            {/* Config Card */}
            <div className="bg-white rounded-3xl p-6 shadow-lg border border-[#4F1D7C]/10">
              <h3 className="text-lg font-bold text-[#4F1D7C] flex items-center gap-2 mb-4">
                <Settings className="w-5 h-5 text-[#5C3295]" />
                Camera Configuration
              </h3>
              <div className="flex flex-col sm:flex-row gap-4">
                <div className="flex-1 relative">
                  <input
                    type="text"
                    value={url}
                    onChange={(e) => setUrl(e.target.value)}
                    placeholder="http://192.168.1.5:8080/video"
                    className="w-full pl-10 pr-4 py-3 bg-[#F0ECF9]/50 border-2 border-transparent focus:border-[#4F1D7C] focus:bg-white rounded-xl outline-none transition-all font-medium text-[#4F1D7C]"
                  />
                  <Wifi className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#5C3295]" />
                </div>
                <button
                  onClick={handleUpdateUrl}
                  disabled={isUpdating}
                  className={`px-8 py-3 rounded-xl font-bold transition-all shadow-md active:scale-95 flex items-center justify-center gap-2 ${
                    isUpdating 
                      ? 'bg-gray-400 text-white cursor-not-allowed' 
                      : 'bg-[#4F1D7C] text-white hover:bg-[#5C3295] shadow-[#4F1D7C]/20'
                  }`}
                >
                  {isUpdating ? (
                    <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  ) : url === currentStatus?.url && currentStatus?.active ? (
                    'Refresh'
                  ) : (
                    'Start Stream'
                  )}
                </button>
              </div>
              <p className="mt-4 text-xs text-gray-500 bg-gray-50 p-3 rounded-lg border border-dashed border-gray-300">
                <span className="font-bold text-[#4F1D7C]">Pro Tip:</span> Use an app like <a href="https://play.google.com/store/apps/details?id=com.pas.webcam" className="text-blue-600 underline" target="_blank">IP Webcam</a> on Android. Copy the "IPv4" address shown on the phone screen and add <code className="bg-gray-200 px-1 rounded">/video</code> to the end.
              </p>
            </div>
          </div>

          {/* Sidebar / Stats */}
          <div className="space-y-6">
            {/* Gate Status Dashboard */}
            <div className="bg-gradient-to-br from-[#4F1D7C] to-[#5C3295] rounded-3xl p-6 text-white shadow-xl relative overflow-hidden group">
              {/* Background Decoration */}
              <div className="absolute -right-8 -top-8 w-32 h-32 bg-white/5 rounded-full blur-2xl group-hover:scale-150 transition-transform duration-700" />
              
              <div className="relative z-10">
                <div className="flex items-center justify-between mb-6">
                  <h3 className="font-bold text-xl opacity-90">Gate Management</h3>
                  <div className="p-2 bg-white/10 rounded-xl">
                    <Settings className="w-5 h-5 opacity-50" />
                  </div>
                </div>

                <div className="space-y-4">
                  <div className={`p-5 rounded-2xl border backdrop-blur-md transition-all duration-300 ${
                    currentStatus?.gateStatus === 'Open' 
                    ? 'bg-green-500/20 border-green-500/30' 
                    : 'bg-red-500/20 border-red-500/30'
                  }`}>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-4">
                        <div className={`w-12 h-12 rounded-2xl flex items-center justify-center transition-all duration-500 ${
                          currentStatus?.gateStatus === 'Open' ? 'bg-green-500 shadow-lg shadow-green-500/20' : 'bg-red-500 shadow-lg shadow-red-500/20'
                        }`}>
                          {currentStatus?.gateStatus === 'Open' ? <Unlock className="w-6 h-6" /> : <Lock className="w-6 h-6" />}
                        </div>
                        <div>
                          <p className="text-[10px] font-bold uppercase tracking-widest text-white/50 mb-0.5">Physical Access</p>
                          <p className="text-xl font-black">{currentStatus?.gateStatus === 'Open' ? 'UNLOCKED' : 'LOCKED'}</p>
                        </div>
                      </div>
                      <div className={`px-3 py-1 rounded-full text-[10px] font-bold border ${
                        currentStatus?.gateStatus === 'Open' ? 'bg-green-500/30 border-green-400/50 text-green-100' : 'bg-red-500/30 border-red-400/50 text-red-100'
                      }`}>
                        {currentStatus?.gateStatus === 'Open' ? 'SAFE' : 'SECURED'}
                      </div>
                    </div>
                  </div>

                  {/* Manual Override (Admin only) */}
                  {(user?.role === 'admin' || user?.role === 'super_admin') && (
                    <div className="bg-white/5 p-4 rounded-2xl border border-white/10 mt-2">
                       <p className="text-[10px] font-bold text-white/40 uppercase mb-3">Admin Overrides</p>
                       <div className="grid grid-cols-2 gap-3">
                         <button 
                           onClick={async () => {
                             const baseUrl = import.meta.env.VITE_API_BASE_URL || '';
                             await fetch(`${baseUrl}/api/admin/gate-control`, {
                               method: 'POST',
                               headers: {'Content-Type': 'application/json', 'Authorization': `Bearer ${localStorage.getItem('admin_token')}`},
                               body: JSON.stringify({ placeType: currentStatus?.placeType, action: 'open' })
                             });
                             fetchStatus();
                           }}
                           className="py-2.5 bg-green-500/20 hover:bg-green-500/40 border border-green-500/30 rounded-xl text-xs font-bold transition-all"
                         >
                           Open Gate
                         </button>
                         <button 
                          onClick={async () => {
                            await fetch('/api/admin/gate-control', {
                              method: 'POST',
                              headers: {'Content-Type': 'application/json', 'Authorization': `Bearer ${localStorage.getItem('admin_token')}`},
                              body: JSON.stringify({ placeType: currentStatus?.placeType, action: 'close' })
                            });
                            fetchStatus();
                          }}
                           className="py-2.5 bg-red-500/20 hover:bg-red-500/40 border border-red-500/30 rounded-xl text-xs font-bold transition-all"
                         >
                           Lock Gate
                         </button>
                       </div>
                    </div>
                  )}

                  <div className="flex items-center gap-2 justify-center mt-2 opacity-40">
                    <RefreshCw className="w-3 h-3 animate-spin-slow" />
                    <span className="text-[10px] font-medium tracking-wide italic">Real-time gate sync active</span>
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-3xl p-6 shadow-lg border border-[#4F1D7C]/10">
              <h3 className="font-bold text-[#4F1D7C] mb-4">How it works</h3>
              <ul className="space-y-3">
                {[
                  'Video is captured by your mobile webcam',
                  'MJPEG stream is sent to our Python backend',
                  'YOLOv8 runs real-time person detection',
                  'Processed frames are streamed back with bounding boxes'
                ].map((text, i) => (
                  <li key={i} className="flex gap-3 text-sm text-[#5C3295]">
                    <div className="w-5 h-5 rounded-full bg-[#F0ECF9] flex-shrink-0 flex items-center justify-center text-[10px] font-bold">
                      {i + 1}
                    </div>
                    {text}
                  </li>
                ))}
              </ul>
            </div>
            
            <div className="bg-[#4F1D7C] rounded-3xl p-1 text-center group cursor-pointer overflow-hidden relative">
               <div className="bg-[#F0ECF9] py-8 px-6 rounded-[calc(1.5rem-2px)] flex flex-col items-center gap-2">
                  <p className="text-xs font-bold text-[#4F1D7C]/60 uppercase tracking-tighter">Powered by</p>
                  <p className="text-2xl font-black text-[#4F1D7C]">CrowdAi</p>
                  <div className="w-8 h-1 bg-[#4F1D7C] rounded-full mt-2 transition-all group-hover:w-16" />
               </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
