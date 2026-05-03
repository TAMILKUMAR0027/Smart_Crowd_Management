import { useState } from 'react';
import AdminLayout from '../../components/admin/AdminLayout';
import type { CrowdStatusResponse } from '../../lib/adminApi';
import { fetchCrowdStatus, activateDisasterMode } from '../../lib/adminApi';
import { AlertTriangle, Shield, ShieldAlert, CheckCircle, RefreshCcw, Bell, History, Settings, Lock, Unlock, Info } from 'lucide-react';

interface AlertItem {
  id: string;
  timestamp: string;
  message: string;
  type: 'overcrowd' | 'disaster' | 'gate_close' | 'gate_open';
}

export default function AdminAlertsPage() {
  const [crowd, setCrowd] = useState<CrowdStatusResponse | null>(null);
  const [alerts, setAlerts] = useState<AlertItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [disasterLoading, setDisasterLoading] = useState(false);

  const loadData = async () => {
    setLoading(true);
    setError(null);
    try {
      const cr = await fetchCrowdStatus();
      setCrowd(cr);
      
      if (cr.alert.gateActions && cr.alert.gateActions.length > 0) {
        for (const action of cr.alert.gateActions) {
          const ts = new Date().toISOString();
          setAlerts((prev) => {
            const key = `${action.placeType}-${action.action}`;
            if (prev.some(a => a.message.includes(key))) return prev;
            return [
              {
                id: ts,
                timestamp: ts,
                type: action.action === 'CLOSE' ? 'gate_close' : 'gate_open',
                message: `${action.placeName}: ${action.action} GATE - Crowd: ${action.count}`,
              },
              ...prev,
            ];
          });
        }
      }
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to load system status');
    } finally {
      setLoading(false);
    }
  };

  const handleDisasterMode = async () => {
    if (!confirm('CRITICAL ACTION: Are you sure you want to activate DISASTER MODE? All gates will be forced OPEN!')) return;
    setDisasterLoading(true);
    try {
      await activateDisasterMode(true);
      const ts = new Date().toISOString();
      setAlerts((prev) => [
        {
          id: ts,
          timestamp: ts,
          type: 'disaster',
          message: 'DISASTER MODE ACTIVATED! Emergency protocols engaged. All gates opened.',
        },
        ...prev,
      ]);
      await loadData();
    } catch (err: unknown) {
      alert(err instanceof Error ? err.message : 'Failed to activate emergency protocol');
    } finally {
      setDisasterLoading(false);
    }
  };

  const addManualAlert = (type: 'overcrowd' | 'gate_close' | 'gate_open', message: string) => {
    const ts = new Date().toISOString();
    setAlerts((prev) => [
      { id: ts, timestamp: ts, type, message },
      ...prev,
    ]);
  };

  return (
    <AdminLayout>
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-10 animate-fade-in">
        <div>
          <h1 className="text-3xl font-bold text-accent-primary tracking-tight">Alerts & Gate Control</h1>
          <p className="mt-2 text-accent-muted flex items-center gap-2">
            <Settings className="w-4 h-4 text-header/40" />
            Precise management of public safety barriers and notifications
          </p>
        </div>
        <div className="flex flex-wrap gap-3">
          <button
            onClick={loadData}
            disabled={loading}
            className="flex items-center gap-2 px-6 py-3 bg-white border border-header/10 text-header font-bold rounded-2xl hover:bg-header/5 transition-all shadow-sm active:scale-95 disabled:opacity-50"
          >
            <RefreshCcw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            {loading ? 'Scanning...' : 'System Scan'}
          </button>
          <button
            onClick={handleDisasterMode}
            disabled={disasterLoading}
            className="flex items-center gap-2 px-6 py-3 bg-red-600 text-white font-bold rounded-2xl hover:bg-red-700 transition-all shadow-lg shadow-red-600/20 active:scale-95 disabled:opacity-50"
          >
            <ShieldAlert className="w-5 h-5" />
            {disasterLoading ? 'Engaging...' : 'EMERGENCY OVERRIDE'}
          </button>
        </div>
      </div>

      {error && (
        <div className="mb-8 p-4 rounded-2xl bg-red-50 border border-red-100 text-red-700 flex items-center gap-3 animate-fade-in">
          <AlertTriangle className="w-5 h-5" />
          <p className="text-sm font-medium">{error}</p>
        </div>
      )}

      {crowd && (
        <div className="mb-10 grid grid-cols-2 lg:grid-cols-4 xl:grid-cols-5 gap-4 animate-fade-in">
          {Object.entries(crowd.gates || {}).map(([placeType, status]) => (
            <div key={placeType} className="bg-white p-5 rounded-[2rem] hover:shadow-xl transition-all border border-header/5">
              <div className="flex items-center justify-between mb-4">
                <span className="text-[10px] font-bold text-accent-muted uppercase tracking-widest leading-none">
                  {placeType.replace('_', ' ')}
                </span>
                <div className={`w-2 h-2 rounded-full ${status === 'open' ? 'bg-green-500' : 'bg-gray-400'}`} />
              </div>
              <p className={`text-xl font-bold ${status === 'open' ? 'text-green-600' : 'text-accent-primary'}`}>
                {status === 'open' ? 'OPEN' : 'LOCKED'}
              </p>
              <div className="flex gap-2 mt-6">
                <button
                  onClick={() => addManualAlert('gate_open', `${placeType}: Manual OPEN`)}
                  className="flex-1 p-2 bg-white border border-green-100 text-green-600 rounded-xl hover:bg-green-50 transition-colors flex items-center justify-center"
                  title="Unlock Gate"
                >
                  <Unlock className="w-4 h-4" />
                </button>
                <button
                  onClick={() => addManualAlert('gate_close', `${placeType}: Manual CLOSE`)}
                  className="flex-1 p-2 bg-white border border-gray-100 text-gray-600 rounded-xl hover:bg-gray-50 transition-colors flex items-center justify-center"
                  title="Lock Gate"
                >
                  <Lock className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
        {/* Left: Alert Feed */}
        <div className="lg:col-span-2 bg-white p-8 rounded-[2.5rem] animate-fade-in delay-200 min-h-[500px] border border-header/5 shadow-sm">
          <div className="flex items-center gap-3 mb-8">
            <div className="w-10 h-10 bg-header/5 rounded-xl flex items-center justify-center">
              <History className="w-5 h-5 text-header" />
            </div>
            <h2 className="text-xl font-bold text-accent-primary">Incident Timeline</h2>
          </div>
          
          {alerts.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-24 text-center">
              <div className="w-20 h-20 bg-header/5 rounded-[2.5rem] flex items-center justify-center mb-6">
                <Bell className="w-10 h-10 text-header/20" />
              </div>
              <p className="text-accent-muted font-bold text-lg">No active incidents captured</p>
              <p className="text-xs text-accent-muted mt-2">Historical data will appear here after a system scan</p>
            </div>
          ) : (
            <div className="space-y-4 max-h-[600px] overflow-y-auto pr-2 custom-scrollbar">
              {alerts.map((alert) => (
                <div
                  key={alert.id}
                  className={`p-5 rounded-2xl border animate-fade-in ${
                    alert.type === 'disaster' 
                      ? 'bg-red-50/50 border-red-200' 
                      : alert.type === 'gate_close'
                        ? 'bg-orange-50/50 border-orange-200'
                        : alert.type === 'gate_open'
                          ? 'bg-green-50/50 border-green-200'
                          : 'bg-yellow-50/50 border-yellow-200'
                  }`}
                >
                  <div className="flex justify-between items-start gap-4">
                    <div className="flex gap-4">
                       <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                          alert.type === 'disaster' ? 'bg-red-100 text-red-600' :
                          alert.type === 'gate_close' ? 'bg-orange-100 text-orange-600' :
                          alert.type === 'gate_open' ? 'bg-green-100 text-green-600' :
                          'bg-yellow-100 text-yellow-600'
                       }`}>
                          {alert.type === 'disaster' ? <ShieldAlert className="w-5 h-5" /> : 
                           alert.type === 'gate_open' ? <Unlock className="w-5 h-5" /> :
                           alert.type === 'gate_close' ? <Lock className="w-5 h-5" /> :
                           <AlertTriangle className="w-5 h-5" />}
                       </div>
                       <div>
                          <p className="text-sm font-bold text-accent-primary leading-tight">{alert.message}</p>
                          <p className="mt-1 text-xs text-accent-muted font-medium">{new Date(alert.timestamp).toLocaleTimeString()} - Global System Log</p>
                       </div>
                    </div>
                    <span className={`px-2.5 py-1 rounded-lg text-[10px] font-bold uppercase tracking-wider ${
                      alert.type === 'disaster' ? 'bg-red-200/50 text-red-700' :
                      alert.type === 'gate_close' ? 'bg-orange-200/50 text-orange-700' :
                      alert.type === 'gate_open' ? 'bg-green-200/50 text-green-700' :
                      'bg-yellow-200/50 text-yellow-700'
                    }`}>
                      {alert.type.replace('_', ' ')}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Right: Operational Summary */}
        <div className="lg:col-span-1 bg-white p-8 rounded-[2.5rem] animate-fade-in delay-300 border border-header/5 shadow-sm">
           <div className="flex items-center gap-3 mb-8">
            <div className="w-10 h-10 bg-header/5 rounded-xl flex items-center justify-center">
              <Shield className="w-5 h-5 text-header" />
            </div>
            <h2 className="text-xl font-bold text-accent-primary">Protocol Status</h2>
          </div>
          
          {crowd ? (
            <div className="space-y-6">
              <div className="p-4 rounded-2xl bg-gray-50/50 border border-gray-100">
                <p className="text-[10px] font-bold text-accent-muted uppercase tracking-widest leading-none mb-3">Population Density</p>
                <div className="flex items-end gap-2">
                  <span className="text-3xl font-bold text-accent-primary leading-none">{crowd.totalCount}</span>
                  <span className="text-xs font-bold text-accent-muted mb-1 lowercase">entities</span>
                </div>
                <div className="mt-4 flex items-center gap-2">
                  <div className={`px-2 py-0.5 rounded-md text-[10px] font-bold uppercase ${
                    crowd.status === 'Safe' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
                  }`}>
                    Global {crowd.status}
                  </div>
                  <span className="text-[10px] font-medium text-accent-muted italic">Threshold: {crowd.alert.threshold}</span>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                 {[
                   { label: 'Broadcasting', value: crowd.alert.whatsappSent || 0, sub: 'WhatsApp', color: 'text-green-600' },
                   { label: 'Carrier SMS', value: crowd.alert.smsSent || 0, sub: 'Global SMS', color: 'text-blue-600' }
                 ].map((stat, i) => (
                   <div key={i} className="p-4 rounded-2xl bg-gray-50/50 border border-gray-100">
                      <p className="text-[10px] font-bold text-accent-muted uppercase tracking-tight leading-none mb-2">{stat.label}</p>
                      <p className={`text-2xl font-bold ${stat.color}`}>{stat.value}</p>
                      <p className="text-[10px] font-medium text-accent-muted mt-1 uppercase leading-none">{stat.sub}</p>
                   </div>
                 ))}
              </div>

              <div className={`p-6 rounded-[2rem] border transition-all ${
                crowd.disasterMode ? 'bg-red-600 text-white border-red-400 shadow-lg shadow-red-600/30' : 'bg-green-500/10 text-green-700 border-green-200'
              }`}>
                <div className="flex items-center justify-between mb-4">
                  <span className="text-[10px] font-bold uppercase tracking-widest">Disaster Mode</span>
                  {crowd.disasterMode ? <ShieldAlert className="w-5 h-5 text-white animate-pulse" /> : <CheckCircle className="w-5 h-5 text-green-600" />}
                </div>
                <p className="text-2xl font-bold leading-none">{crowd.disasterMode ? 'ACTIVE' : 'NOMINAL'}</p>
                <p className={`mt-2 text-xs font-medium ${crowd.disasterMode ? 'text-white/80' : 'text-green-600/70'}`}>
                  {crowd.disasterMode ? 'Emergency egress patterns engaged' : 'Standard monitoring active'}
                </p>
              </div>

              <div className="p-4 rounded-2xl bg-header/5 border border-header/10">
                <div className="flex items-start gap-3">
                  <div className="w-8 h-8 rounded-lg bg-header/10 flex items-center justify-center shrink-0">
                    <Info className="w-4 h-4 text-header" />
                  </div>
                  <p className="text-[10px] font-medium text-accent-muted leading-relaxed">
                    Gate controls are currently in <span className="font-bold">Manual Priority</span> mode. Automated triggers are paused while manual sessions are active.
                  </p>
                </div>
              </div>
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center py-12 text-center">
              <RefreshCcw className="w-8 h-8 text-header/10 animate-spin mb-4" />
              <p className="text-xs text-accent-muted font-medium">Acquiring current telemetry...</p>
            </div>
          )}
        </div>
      </div>
    </AdminLayout>
  );
}
