import { Link, useLocation, useNavigate } from 'react-router-dom';
import { getAdminInfo, adminLogout } from '../../lib/adminApi';
import { LayoutDashboard, Camera, Shield, Bell, LogOut, User, Activity } from 'lucide-react';

interface AdminLayoutProps {
  children: React.ReactNode;
}

const navItems = [
  { to: '/admin/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/admin/cameras', label: 'Cameras', icon: Camera },
  { to: '/admin/gate-control', label: 'Gate Control', icon: Shield },
  { to: '/admin/alerts', label: 'Alerts', icon: Bell },
];

export default function AdminLayout({ children }: AdminLayoutProps) {
  const location = useLocation();
  const navigate = useNavigate();
  const admin = getAdminInfo();

  const handleLogout = () => {
    adminLogout();
    navigate('/admin/login');
  };

  return (
    <div className="flex flex-col min-h-screen bg-[#F8F9FA] font-sans selection:bg-header/20">
      {/* Premium Header */}
      <header className="sticky top-0 z-[50] bg-header/95 backdrop-blur-md text-white shadow-2xl shadow-header/20 border-b border-white/10">
        <div className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">
          <div className="flex items-center gap-8">
            <Link to="/admin/dashboard" className="flex items-center gap-3 group">
              <div className="w-10 h-10 bg-white/10 rounded-xl flex items-center justify-center border border-white/10 group-hover:bg-white/20 transition-all">
                <Activity className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-xl font-black tracking-tight leading-none">CrowdAi</h1>
                <p className="text-[10px] font-bold text-white/40 uppercase tracking-[0.2em] mt-1">Admin Central</p>
              </div>
            </Link>

            <nav className="hidden lg:flex items-center gap-1">
              {navItems.map((item) => {
                const active = location.pathname.startsWith(item.to);
                return (
                  <Link
                    key={item.to}
                    to={item.to}
                    className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-bold transition-all ${
                      active
                        ? 'bg-white/10 text-white shadow-inner border border-white/10'
                        : 'text-white/50 hover:text-white hover:bg-white/5'
                    }`}
                  >
                    <item.icon className={`w-4 h-4 ${active ? 'text-white' : 'text-white/40'}`} />
                    {item.label}
                  </Link>
                );
              })}
            </nav>
          </div>

          <div className="flex items-center gap-5">
            {admin && (
              <div className="hidden sm:flex items-center gap-3 px-4 py-2 bg-white/5 rounded-2xl border border-white/5">
                <div className="w-8 h-8 rounded-full bg-header-light/20 flex items-center justify-center">
                  <User className="w-4 h-4 text-header-light" />
                </div>
                <div className="text-left">
                  <p className="text-xs font-bold text-white leading-none">{admin.name}</p>
                  <p className="text-[10px] font-medium text-white/40 mt-1">{admin.email}</p>
                </div>
              </div>
            )}
            <button
              type="button"
              onClick={handleLogout}
              className="p-2.5 rounded-xl bg-red-500/10 text-red-400 hover:bg-red-500 hover:text-white transition-all border border-red-500/20 shadow-lg shadow-red-500/5 group"
              title="End Administrative Session"
            >
              <LogOut className="w-5 h-5 group-hover:scale-90 transition-transform" />
            </button>
          </div>
        </div>
      </header>

      {/* Main content with modern spacing */}
      <main className="flex-1 px-6 py-10 max-w-7xl mx-auto w-full animate-fade-in">
        {children}
      </main>

      {/* Structured Footer */}
      <footer className="bg-header-dark/5 border-t border-header-dark/5 py-8 mt-auto">
        <div className="max-w-7xl mx-auto px-6 flex flex-col md:flex-row justify-between items-center gap-6">
          <div className="flex items-center gap-2">
             <Activity className="w-4 h-4 text-header/20" />
             <p className="text-xs font-bold text-header/30 tracking-widest uppercase">&copy; {new Date().getFullYear()} CrowdAi Professional</p>
          </div>
          <div className="flex gap-8">
             <span className="text-[10px] font-bold text-header/20 uppercase tracking-widest cursor-default">System v2.4.0</span>
             <span className="text-[10px] font-bold text-header/20 uppercase tracking-widest cursor-default">Encrypted Ops</span>
          </div>
        </div>
      </footer>
    </div>
  );
}