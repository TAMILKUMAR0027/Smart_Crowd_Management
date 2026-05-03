import { Link } from 'react-router-dom';
import { ArrowRight, Activity, Users, Shield } from 'lucide-react';

export default function HeroBody() {
  return (
    <main className="flex-1 min-h-[calc(100vh-5rem)] relative overflow-hidden flex items-center justify-center bg-header group">
      {/* Dynamic background with animated mesh - behind everything */}
      <div className="absolute inset-0 z-0 overflow-hidden">
        <div className="absolute top-[-20%] left-[-10%] w-[60%] h-[60%] bg-accent-primary/20 blur-[120px] rounded-full animate-pulse" />
        <div className="absolute bottom-[-10%] right-[-5%] w-[50%] h-[50%] bg-header-dark/50 blur-[100px] rounded-full animate-pulse delay-700" />
      </div>

      {/* Background radial pattern */}
      <div className="absolute inset-0 z-0 opacity-20 pointer-events-none" 
           style={{ backgroundImage: 'radial-gradient(circle at 2px 2px, rgba(255,255,255,0.1) 1px, transparent 0)', backgroundSize: '40px 40px' }} />

      {/* Content wrapper */}
      <div className="relative z-10 w-full flex flex-col lg:flex-row items-center justify-between px-4 sm:px-6 lg:px-12 py-12 lg:py-24 max-w-7xl mx-auto gap-16">
        
        {/* Left: Text Content */}
        <div className="flex-1 flex flex-col items-start text-left max-w-2xl animate-fade-in">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 border border-white/20 text-white/80 text-xs font-bold uppercase tracking-widest mb-8">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-green-500"></span>
            </span>
            Real-time Monitoring Active
          </div>
          
          <h1 className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-bold text-white tracking-tight leading-[1.1]">
            Empowering <span className="text-transparent bg-clip-text bg-gradient-to-r from-white to-white/40">Smart Cities</span> Through Safety
          </h1>
          
          <p className="mt-8 text-lg sm:text-xl text-white/60 leading-relaxed max-w-xl">
            Our AI-driven platform monitors crowd density, predicts potential chaos, and ensures public spaces remain safe and accessible 24/7.
          </p>
          
          <div className="mt-10 flex flex-wrap gap-4">
            <Link
              to="/dashboard"
              className="inline-flex items-center justify-center px-8 py-4 rounded-2xl bg-white text-header font-bold text-lg hover:bg-white/95 hover:scale-[1.02] active:scale-[0.98] transition-all shadow-[0_20px_40px_-15px_rgba(255,255,255,0.3)] group/btn"
            >
              Get Started
              <ArrowRight className="ml-2 w-5 h-5 group-hover/btn:translate-x-1 transition-transform" />
            </Link>
            <Link
              to="/location"
              className="inline-flex items-center justify-center px-8 py-4 rounded-2xl bg-white/10 text-white font-bold text-lg border border-white/20 hover:bg-white/20 transition-all backdrop-blur-sm"
            >
              Explore Map
            </Link>
          </div>

          <div className="mt-16 grid grid-cols-3 gap-8 sm:gap-12 w-full pt-8 border-t border-white/10">
            <div>
              <p className="text-3xl font-bold text-white">99%</p>
              <p className="mt-1 text-sm text-white/40 font-medium">Accuracy</p>
            </div>
            <div>
              <p className="text-3xl font-bold text-white"><span className="animate-pulse tracking-tighter">&lt;</span> 1s</p>
              <p className="mt-1 text-sm text-white/40 font-medium">Latency</p>
            </div>
            <div>
              <p className="text-3xl font-bold text-white">24/7</p>
              <p className="mt-1 text-sm text-white/40 font-medium">Uptime</p>
            </div>
          </div>
        </div>

        {/* Right: Visual Element / Image Box */}
        <div className="flex-1 w-full lg:max-w-[500px] relative animate-fade-in delay-200">
           <div className="aspect-square glass rounded-[2.5rem] overflow-hidden group-hover:shadow-[0_0_80px_rgba(91,22,125,0.4)] transition-all duration-700">
              <img
                src="/crowd-management-hero.png"
                alt="Crowd Monitoring Visualization"
                className="w-full h-full object-cover scale-110 group-hover:scale-100 transition-transform duration-1000 grayscale-[0.2] contrast-[1.1]"
              />
              {/* Overlay elements */}
              <div className="absolute inset-0 bg-gradient-to-t from-header/40 to-transparent" />
              
              <div className="absolute bottom-6 left-6 right-6 p-6 glass rounded-2xl animate-fade-in delay-300">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center backdrop-blur-md">
                    <Activity className="w-6 h-6 text-white" />
                  </div>
                  <div>
                    <p className="text-xs font-bold text-white/40 uppercase tracking-widest">Live Status</p>
                    <p className="text-lg font-bold text-white">Optimal Flow</p>
                  </div>
                </div>
              </div>
            </div>
            
            {/* Floating elements */}
            <div className="absolute -top-6 -right-6 p-4 glass rounded-2xl shadow-premium animate-bounce" style={{ animationDuration: '4s' }}>
               <div className="flex items-center gap-2">
                 <Users className="w-5 h-5 text-accent-muted" />
                 <span className="text-sm font-bold text-accent-primary">1,240 People</span>
               </div>
            </div>
            
            <div className="absolute -bottom-10 -left-6 p-4 glass-dark rounded-2xl shadow-premium animate-bounce leading-none" style={{ animationDuration: '3s', animationDelay: '1s' }}>
               <div className="flex items-center gap-2">
                 <Shield className="w-5 h-5 text-green-400" />
                 <span className="text-sm font-bold text-white uppercase tracking-tight">System Secured</span>
               </div>
            </div>
        </div>
      </div>
    </main>
  );
}
