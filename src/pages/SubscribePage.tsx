import { useState } from 'react';
import { Bell, MapPin, User, Phone, CheckCircle, AlertTriangle, ArrowRight, ShieldCheck } from 'lucide-react';

const PLACE_TYPES = [
  { value: 'railway_station', label: 'Railway Station' },
  { value: 'mall', label: 'Phoenix Mall' },
  { value: 'market', label: 'T. Nagar Market' },
  { value: 'bus_stand', label: 'Bus Terminus' },
  { value: 'temple', label: 'Kapaleeshwarar Temple' },
  { value: '', label: 'All Urban Locations' },
];

export default function SubscribePage() {
  const [mobile, setMobile] = useState('');
  const [name, setName] = useState('');
  const [placeType, setPlaceType] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [subscribed, setSubscribed] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!mobile || mobile.length < 10) {
      setMessage({ type: 'error', text: 'Enter a valid 10-digit mobile number to proceed.' });
      return;
    }

    setLoading(true);
    setMessage(null);
    try {
      const res = await fetch('/api/subscriptions/subscribe', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ mobile: `+91${mobile}`, name, placeType }),
      });
      const data = await res.json();
      if (data.success) {
        setSubscribed(true);
        setMessage({ type: 'success', text: 'Telemetry subscription active! You will receive high-priority WhatsApp alerts.' });
      } else {
        setMessage({ type: 'error', text: data.message || 'Subscription failed. Please check your credentials.' });
      }
    } catch (err) {
      setMessage({ type: 'error', text: 'Cloud synchronisation failed. Try again in a few moments.' });
    } finally {
      setLoading(false);
    }
  };

  const handleUnsubscribe = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/subscriptions/unsubscribe', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ mobile: `+91${mobile}` }),
      });
      const data = await res.json();
      if (data.success) {
        setSubscribed(false);
        setMessage({ type: 'success', text: 'Alerts successfully deactivated.' });
      } else {
        setMessage({ type: 'error', text: data.message || 'Action failed.' });
      }
    } catch (err) {
      setMessage({ type: 'error', text: 'Failed to connect to gateway.' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4 py-20 animate-fade-in">
      <div className="w-full max-w-2xl grid md:grid-cols-5 glass rounded-[3rem] overflow-hidden border border-header/5 shadow-2xl relative">
        {/* Background Visuals */}
        <div className="absolute top-0 right-0 w-64 h-64 bg-header/5 rounded-full blur-3xl -mr-32 -mt-32" />
        <div className="absolute bottom-0 left-0 w-64 h-64 bg-accent-primary/5 rounded-full blur-3xl -ml-32 -mb-32" />

        <div className="md:col-span-2 bg-header p-8 flex flex-col justify-between text-white relative">
          <div>
            <div className="w-12 h-12 bg-white/10 rounded-2xl flex items-center justify-center mb-8 border border-white/10">
              <Bell className="w-6 h-6" />
            </div>
            <h1 className="text-3xl font-bold leading-tight mb-4">Precision Alerts</h1>
            <p className="text-white/70 text-sm leading-relaxed font-medium">
              Join our real-time notification network for critical crowd density updates at major urban hubs.
            </p>
          </div>
          
          <div className="space-y-4">
             <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-full bg-white/5 flex items-center justify-center border border-white/5">
                   <ShieldCheck className="w-4 h-4 text-green-400" />
                </div>
                <span className="text-[10px] font-bold uppercase tracking-widest text-white/60">Tier 4 Data Security</span>
             </div>
             <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-full bg-white/5 flex items-center justify-center border border-white/5">
                   <CheckCircle className="w-4 h-4 text-header-light" />
                </div>
                <span className="text-[10px] font-bold uppercase tracking-widest text-white/60">WhatsApp Integration</span>
             </div>
          </div>
        </div>

        <div className="md:col-span-3 p-10 bg-white relative">
          {message && !subscribed && (
            <div className={`mb-8 p-4 rounded-2xl flex items-center gap-3 animate-fade-in ${
              message.type === 'success' 
                ? 'bg-green-50 border border-green-100 text-green-700' 
                : 'bg-red-50 border border-red-100 text-red-700'
            }`}>
              {message.type === 'success' ? <CheckCircle className="w-5 h-5 shrink-0" /> : <AlertTriangle className="w-5 h-5 shrink-0" />}
              <p className="text-xs font-bold leading-tight">{message.text}</p>
            </div>
          )}

          {subscribed ? (
            <div className="text-center py-8 animate-fade-in">
              <div className="w-24 h-24 bg-green-50 rounded-[2.5rem] flex items-center justify-center mx-auto mb-8 border border-green-100">
                <CheckCircle className="w-12 h-12 text-green-500" />
              </div>
              <h2 className="text-3xl font-bold text-accent-primary mb-3">Telemetry Active</h2>
              <p className="text-accent-muted text-sm font-medium mb-10 leading-relaxed max-w-xs mx-auto">
                Your mobile <span className="text-header font-bold">+91 {mobile}</span> is now synchronized with our live monitoring stream.
              </p>
              <div className="space-y-3">
                <button
                  onClick={() => {/* Mock WhatsApp Open */}}
                  className="w-full py-4 px-6 bg-[#25D366] text-white font-bold rounded-2xl hover:brightness-105 transition-all shadow-lg flex items-center justify-center gap-3 group"
                >
                  <span className="text-sm">Verify Channel</span>
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </button>
                <button
                  onClick={handleUnsubscribe}
                  disabled={loading}
                  className="text-xs font-bold text-red-500/60 hover:text-red-500 uppercase tracking-[0.2em] py-3 transition-colors"
                >
                  {loading ? 'Processing...' : 'Deactivate Alerts'}
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="space-y-2">
                <label className="text-[10px] font-bold text-accent-muted uppercase tracking-[0.2em] px-1">Subscriber Name</label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                    <User className="h-4 w-4 text-header/30" />
                  </div>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="block w-full pl-11 pr-4 py-3 bg-header/5 border-header/10 text-accent-primary placeholder:text-accent-muted/40 rounded-2xl focus:ring-2 focus:ring-header focus:border-transparent transition-all font-semibold"
                    placeholder="Identification (Optional)"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-[10px] font-bold text-accent-muted uppercase tracking-[0.2em] px-1">Receiver Mobile *</label>
                <div className="relative flex">
                  <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none z-10">
                    <Phone className="h-4 w-4 text-header/30" />
                  </div>
                  <span className="absolute inset-y-0 left-11 flex items-center text-sm font-bold text-accent-muted tracking-tight">
                    +91
                  </span>
                  <input
                    type="tel"
                    value={mobile}
                    onChange={(e) => setMobile(e.target.value.replace(/\D/g, '').slice(0, 10))}
                    className="block w-full pl-22 pr-4 py-3 bg-header/5 border-header/10 text-accent-primary placeholder:text-accent-muted/40 rounded-2xl focus:ring-2 focus:ring-header focus:border-transparent transition-all font-bold tracking-widest"
                    placeholder="98765 43210"
                    required
                  />
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-[10px] font-bold text-accent-muted uppercase tracking-[0.2em] px-1">Zone Selection</label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                    <MapPin className="h-4 w-4 text-header/30" />
                  </div>
                  <select
                    value={placeType}
                    onChange={(e) => setPlaceType(e.target.value)}
                    className="block w-full pl-11 pr-10 py-3 bg-header/5 border-header/10 text-accent-primary rounded-2xl focus:ring-2 focus:ring-header focus:border-transparent transition-all font-bold appearance-none cursor-pointer"
                  >
                    {PLACE_TYPES.map((pt) => (
                      <option key={pt.value} value={pt.value} className="bg-white py-2">
                        {pt.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-4 px-6 bg-header text-white font-black rounded-2xl hover:bg-header-dark transition-all shadow-xl shadow-header/20 active:scale-95 flex items-center justify-center gap-3 group mt-4 uppercase tracking-[0.1em] text-sm"
              >
                {loading ? 'Synchronizing...' : 'Initialize Alert Stream'}
                <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
              </button>
              
              <p className="text-center text-[9px] text-accent-muted leading-relaxed font-medium uppercase tracking-tight px-4">
                 By initializing, you authorize the gateway to transmit <span className="text-header font-bold underline">H-Priority encrypted</span> notifications. Standard carrier rates apply.
              </p>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
