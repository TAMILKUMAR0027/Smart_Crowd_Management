import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { adminLogin, getAdminToken } from '../lib/adminApi';
import { useAuth } from '../contexts/AuthContext';
import { Shield, Mail, Lock, ArrowRight, RefreshCw, AlertCircle } from 'lucide-react';

export default function EntryPortalPage() {
  const navigate = useNavigate();
  const { isAuthenticated, login } = useAuth();
  
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (getAdminToken()) {
      navigate('/admin/dashboard', { replace: true });
    } else if (isAuthenticated) {
      navigate('/home', { replace: true });
    }
  }, [navigate, isAuthenticated]);

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    if (email === 'user@crowdai.local') {
      // Mock user login by sending dummy mobile/OTP
      const ok = await login('0000000000', '123456');
      if (ok) {
        setTimeout(() => {
          navigate('/home', { replace: true });
        }, 100);
      } else {
        setError('Invalid user credentials.');
        setLoading(false);
      }
      return;
    }

    try {
      await adminLogin(email, password);
      // Wait a tick for context to potentially update
      setTimeout(() => {
         navigate('/admin/dashboard', { replace: true });
      }, 100);
    } catch (err: any) {
      setError(err.message || 'Credential mismatch');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#F8F9FA] p-4 relative overflow-hidden font-sans">
      {/* Background Decorative Circles */}
      <div className="absolute top-0 right-0 w-[40rem] h-[40rem] bg-header/5 rounded-full blur-[10rem] -mr-40 -mt-40" />
      <div className="absolute bottom-0 left-0 w-[40rem] h-[40rem] bg-accent-primary/5 rounded-full blur-[10rem] -ml-40 -mb-40" />
      
      <div className="absolute top-8 left-8 flex items-center gap-3">
         <div className="w-12 h-12 bg-header rounded-xl flex items-center justify-center shadow-lg shadow-header/20">
            <span className="text-2xl font-bold text-white">C</span>
         </div>
         <span className="text-3xl font-black tracking-tight text-accent-primary">
            CrowdAi
         </span>
      </div>

      <div className="w-full max-w-4xl animate-fade-in relative z-10 mt-10">
        <div className="glass-dark rounded-[3rem] shadow-2xl overflow-hidden border border-white/10 flex flex-col md:flex-row min-h-[600px]">
           {/* Left Sidebar Info */}
           <div className="md:w-5/12 bg-header p-10 flex flex-col justify-between text-white border-r border-white/5 relative overflow-hidden">
              <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1557683316-973673baf926?auto=format&fit=crop&q=80')] bg-cover opacity-10 mix-blend-overlay"></div>
              <div className="relative z-10">
                <div className="w-14 h-14 bg-white/10 rounded-2xl flex items-center justify-center mb-10 border border-white/10 backdrop-blur-md">
                   <Shield className="w-7 h-7" />
                </div>
                <h1 className="text-4xl font-black leading-tight mb-4 tracking-tight">
                   CrowdAi Login
                </h1>
                <p className="text-white/70 text-sm font-medium leading-relaxed mb-8">
                   Access the CrowdAi platform. Enter your credentials to be automatically routed to your designated control interface.
                </p>
              </div>
              
              <div className="space-y-4 relative z-10">
                 <div className="flex items-center gap-3">
                    <div className="w-2 h-2 rounded-full bg-header-light animate-pulse" />
                    <span className="text-[10px] font-bold uppercase tracking-widest text-white/60">System Operational</span>
                 </div>
              </div>
           </div>

           {/* Right Form Side */}
           <div className="md:w-7/12 p-10 bg-white/5 backdrop-blur-xl relative flex flex-col justify-center">
              
              <div className="animate-fade-in w-full max-w-sm mx-auto">
                   <div className="mb-10 text-center">
                      <h2 className="text-2xl font-black text-white tracking-tight">System Login</h2>
                      <p className="text-white/40 text-[10px] font-bold uppercase tracking-[0.2em] mt-2">Credentials Required</p>
                   </div>

                   <form className="space-y-5" onSubmit={onSubmit}>
                     <div className="space-y-2">
                        <label className="text-[10px] font-bold text-white/30 uppercase tracking-[0.2em] px-1">Email Address</label>
                        <div className="relative">
                           <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                              <Mail className="h-4 w-4 text-white/20" />
                           </div>
                           <input
                             type="email"
                             required
                             value={email}
                             onChange={(e) => setEmail(e.target.value)}
                             className="block w-full pl-11 pr-4 py-3.5 bg-white/5 border border-white/10 text-white placeholder:text-white/20 rounded-2xl focus:ring-2 focus:ring-header focus:border-transparent transition-all font-semibold"
                             placeholder="email@crowdai.local"
                           />
                        </div>
                     </div>

                     <div className="space-y-2">
                        <label className="text-[10px] font-bold text-white/30 uppercase tracking-[0.2em] px-1">Password</label>
                        <div className="relative">
                           <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                              <Lock className="h-4 w-4 text-white/20" />
                           </div>
                           <input
                             type="password"
                             required
                             value={password}
                             onChange={(e) => setPassword(e.target.value)}
                             className="block w-full pl-11 pr-4 py-3.5 bg-white/5 border border-white/10 text-white placeholder:text-white/20 rounded-2xl focus:ring-2 focus:ring-header focus:border-transparent transition-all font-semibold"
                             placeholder="••••••••"
                           />
                        </div>
                     </div>

                     {error && (
                       <div className="flex items-center gap-3 p-3.5 rounded-2xl bg-red-500/10 border border-red-500/20 text-red-100 text-[11px] font-bold animate-shake">
                          <AlertCircle className="w-4 h-4 text-red-400" />
                          {error}
                       </div>
                     )}



                     <div className="pt-2">
                       <button
                         type="submit"
                         disabled={loading}
                         className="w-full py-4 px-6 bg-header text-white font-black rounded-2xl hover:bg-header-dark transition-all shadow-xl shadow-header/30 active:scale-95 flex items-center justify-center gap-3 group uppercase tracking-widest text-sm"
                       >
                         {loading ? (
                           <RefreshCw className="w-5 h-5 animate-spin" />
                         ) : (
                           <>
                             Authenticate
                             <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                           </>
                         )}
                       </button>
                     </div>
                   </form>
                </div>
              
           </div>
        </div>
      </div>
    </div>
  );
}
