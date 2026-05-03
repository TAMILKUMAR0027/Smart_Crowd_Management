import { useState, useRef, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { getAdminInfo } from '../lib/adminApi';
import { ChevronDown, User, LogOut, LayoutDashboard, Bell, MapPin, Calendar, Info, Camera } from 'lucide-react';

const navLinks = [
  { to: '/home', label: 'Home', icon: Info },
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/location', label: 'Location', hasDropdown: true, icon: MapPin },
  { to: '/events', label: 'Events', hasDropdown: true, icon: Calendar },
  { to: '/live-mobile-cam', label: 'Live Cam', icon: Camera, authRequired: true },
];

export default function Header() {
  const { user, isAuthenticated, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [eventsOpen, setEventsOpen] = useState(false);
  const [locationOpen, setLocationOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const profileRef = useRef<HTMLDivElement>(null);
  const profileRefMobile = useRef<HTMLDivElement>(null);
  const eventsRef = useRef<HTMLDivElement>(null);
  const locationRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      const target = e.target as Node;
      const insideProfile = (profileRef.current?.contains(target) || profileRefMobile.current?.contains(target));
      const insideEvents = eventsRef.current?.contains(target);
      const insideLocation = locationRef.current?.contains(target);
      if (!insideProfile && !insideEvents && !insideLocation) {
        setProfileOpen(false);
        setEventsOpen(false);
        setLocationOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const isActive = (path: string) => location.pathname === path;

  return (
    <header className="glass-dark text-white sticky top-0 z-50 transition-all duration-300">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20">
          <Link to="/home" className="flex items-center gap-2 group">
            <div className="w-10 h-10 bg-white/10 rounded-xl flex items-center justify-center group-hover:bg-white/20 transition-colors">
              <span className="text-xl font-bold">C</span>
            </div>
            <span className="text-2xl font-bold tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-white to-white/70">
              CrowdAi
            </span>
          </Link>

          <nav className="hidden md:flex items-center gap-6">
            {navLinks.map((link) =>
              link.hasDropdown ? (
                <div
                  key={link.to}
                  className="relative"
                  ref={link.to === '/events' ? eventsRef : link.to === '/location' ? locationRef : undefined}
                >
                  <button
                    onClick={() => {
                      if (link.to === '/events') {
                        setEventsOpen((o) => !o);
                        setLocationOpen(false);
                      } else if (link.to === '/location') {
                        setLocationOpen((o) => !o);
                        setEventsOpen(false);
                      }
                    }}
                    className={`flex items-center gap-1.5 px-3 py-2 rounded-lg transition-all duration-200 hover:bg-white/10 ${
                      (link.to === '/events' && eventsOpen) || (link.to === '/location' && locationOpen)
                        ? 'bg-white/10'
                        : ''
                    }`}
                  >
                    <link.icon className="w-4 h-4" />
                    <span className="font-medium">{link.label}</span>
                    <ChevronDown className={`w-4 h-4 transition-transform duration-200 ${
                      (link.to === '/events' && eventsOpen) || (link.to === '/location' && locationOpen)
                        ? 'rotate-180'
                        : ''
                    }`} />
                  </button>
                  {(link.to === '/events' && eventsOpen) && (
                    <div className="absolute top-[calc(100%+0.5rem)] left-0 w-48 py-2 glass rounded-2xl shadow-premium animate-fade-in overflow-hidden">
                      <Link to="/events" className="flex items-center px-4 py-2.5 hover:bg-header/10 text-accent-primary font-medium transition-colors" onClick={() => setEventsOpen(false)}>All Events</Link>
                      <Link to="/events/live" className="flex items-center px-4 py-2.5 hover:bg-header/10 text-accent-primary font-medium transition-colors" onClick={() => setEventsOpen(false)}>Live Tracking</Link>
                    </div>
                  )}
                  {(link.to === '/location' && locationOpen) && (
                    <div className="absolute top-[calc(100%+0.5rem)] left-0 w-48 py-2 glass rounded-2xl shadow-premium animate-fade-in overflow-hidden">
                      <Link to="/location" className="flex items-center px-4 py-2.5 hover:bg-header/10 text-accent-primary font-medium transition-colors" onClick={() => setLocationOpen(false)}>Districts</Link>
                      <Link to="/location" className="flex items-center px-4 py-2.5 hover:bg-header/10 text-accent-primary font-medium transition-colors" onClick={() => setLocationOpen(false)}>Interactive Map</Link>
                    </div>
                  )}
                </div>
              ) : (
                (!link.authRequired || isAuthenticated) && (
                  <Link
                    key={link.to}
                    to={link.to}
                    className={`flex items-center gap-1.5 px-3 py-2 rounded-lg transition-all duration-200 hover:bg-white/10 ${
                      isActive(link.to) ? 'bg-white/20' : 'text-white/80 hover:text-white'
                    }`}
                  >
                    <link.icon className="w-4 h-4" />
                    <span className="font-medium">{link.label}</span>
                  </Link>
                )
              )
            )}
            
            <div className="w-px h-6 bg-white/20 mx-2" />

            {getAdminInfo() && (
              <Link to="/admin/dashboard" className="flex items-center gap-1.5 px-4 py-2 rounded-full bg-white/10 hover:bg-white/20 transition-all font-medium border border-white/10">
                <LayoutDashboard className="w-4 h-4" />
                Admin
              </Link>
            )}

            <div className="relative" ref={profileRef}>
              <button
                onClick={() =>
                  isAuthenticated ? setProfileOpen((o) => !o) : navigate('/')
                }
                className="flex items-center justify-center w-10 h-10 rounded-full bg-white/10 hover:bg-white/20 border border-white/20 transition-all group overflow-hidden"
              >
                {isAuthenticated && user?.name ? (
                  <span className="text-sm font-bold uppercase">
                    {user.name.charAt(0)}
                  </span>
                ) : (
                  <User className="w-5 h-5 group-hover:scale-110 transition-transform" />
                )}
              </button>
              {isAuthenticated && profileOpen && (
                <div className="absolute right-0 top-[calc(100%+0.5rem)] w-64 py-3 glass rounded-2xl shadow-premium animate-fade-in overflow-hidden">
                  <div className="px-5 py-3 border-b border-header/10">
                    <p className="font-bold text-accent-primary">{user?.name}</p>
                    <p className="text-xs text-accent-muted mt-0.5">{user?.mobile}</p>
                    <span className="inline-block mt-2 px-2 py-0.5 rounded-md bg-header/10 text-[10px] font-bold uppercase tracking-wider text-header">
                      {user?.role?.replace('_', ' ')}
                    </span>
                  </div>
                  <div className="p-1">
                    <Link
                      to="/dashboard"
                      className="flex items-center gap-3 px-4 py-2.5 hover:bg-header/5 rounded-xl text-accent-primary transition-colors"
                      onClick={() => setProfileOpen(false)}
                    >
                      <LayoutDashboard className="w-4 h-4" />
                      <span className="text-sm font-medium">Personal Dashboard</span>
                    </Link>
                    <button
                      onClick={() => {
                        logout();
                        setProfileOpen(false);
                      }}
                      className="flex items-center gap-3 w-full px-4 py-2.5 hover:bg-red-50 rounded-xl text-red-600 transition-colors mt-1"
                    >
                      <LogOut className="w-4 h-4" />
                      <span className="text-sm font-medium">Sign Out</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          </nav>

          {/* Mobile Profile Icon */}
          <div className="md:hidden" ref={profileRefMobile}>
            <button
              onClick={() => (isAuthenticated ? setProfileOpen((o) => !o) : navigate('/'))}
              className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center border border-white/20"
            >
              {isAuthenticated && user?.name ? (
                <span className="text-sm font-bold uppercase">{user.name.charAt(0)}</span>
              ) : (
                <User className="w-5 h-5" />
              )}
            </button>
            {isAuthenticated && profileOpen && (
              <div className="absolute right-4 top-20 w-64 py-3 glass rounded-2xl shadow-premium animate-fade-in z-50">
                <div className="px-5 py-3 border-b border-header/10 text-accent-primary">
                  <p className="font-bold">{user?.name}</p>
                  <p className="text-xs text-accent-muted">{user?.mobile}</p>
                </div>
                <div className="p-1">
                  <Link to="/dashboard" className="flex items-center gap-3 px-4 py-2.5 hover:bg-header/5 rounded-xl text-accent-primary text-sm font-medium" onClick={() => setProfileOpen(false)}>Dashboard</Link>
                  <button onClick={() => { logout(); setProfileOpen(false); }} className="flex items-center gap-3 w-full px-4 py-2.5 hover:bg-red-50 rounded-xl text-red-600 text-sm font-medium mt-1">Sign Out</button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
