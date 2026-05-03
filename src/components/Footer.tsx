import { Link } from 'react-router-dom';
import { Mail, Phone, MapPin, ShieldCheck, Globe, Cpu, Layers } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="bg-header text-white/90 py-16 border-t border-white/10 mt-auto shadow-[0_-10px_15px_-3px_rgba(91,22,125,0.05)]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-12">
          {/* Brand and Description */}
          <div className="md:col-span-1">
            <Link to="/" className="text-2xl font-bold text-white tracking-tight flex items-center gap-2">
              <div className="w-8 h-8 bg-white/10 rounded-lg flex items-center justify-center">
                <ShieldCheck className="w-5 h-5 text-white" />
              </div>
              CrowdAi
            </Link>
            <p className="mt-6 text-sm leading-relaxed text-white/60">
              Advanced crowd monitoring and management system for smart cities. Using AI to ensure public safety and efficient space utilization.
            </p>
            <div className="flex items-center gap-4 mt-8">
               <a href="#" className="w-10 h-10 rounded-full bg-white/5 flex items-center justify-center hover:bg-white/10 transition-colors">
                  <Globe className="w-4 h-4" />
               </a>
               <a href="#" className="w-10 h-10 rounded-full bg-white/5 flex items-center justify-center hover:bg-white/10 transition-colors">
                  <Cpu className="w-4 h-4" />
               </a>
               <a href="#" className="w-10 h-10 rounded-full bg-white/5 flex items-center justify-center hover:bg-white/10 transition-colors">
                  <Layers className="w-4 h-4" />
               </a>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="text-sm font-bold uppercase tracking-wider text-white">Platform</h3>
            <ul className="mt-6 space-y-4">
              <li><Link to="/dashboard" className="text-sm text-white/60 hover:text-white transition-colors">Safety Dashboard</Link></li>

              <li><Link to="/events" className="text-sm text-white/60 hover:text-white transition-colors">Upcoming Events</Link></li>
              <li><Link to="/location" className="text-sm text-white/60 hover:text-white transition-colors">Location Mapping</Link></li>
            </ul>
          </div>

          {/* Resources */}
          <div>
            <h3 className="text-sm font-bold uppercase tracking-wider text-white">Resources</h3>
            <ul className="mt-6 space-y-4">
              <li><Link to="/reports" className="text-sm text-white/60 hover:text-white transition-colors">Incident Reports</Link></li>
              <li><Link to="/map" className="text-sm text-white/60 hover:text-white transition-colors">Density Heatmaps</Link></li>
              <li><Link to="/subscribe" className="text-sm text-white/60 hover:text-white transition-colors">SMS Subscriptions</Link></li>
              <li><Link to="/admin/login" className="text-sm text-white/60 hover:text-white transition-colors">Admin Portal</Link></li>
            </ul>
          </div>

          {/* Contact Info */}
          <div>
            <h3 className="text-sm font-bold uppercase tracking-wider text-white">Get in Touch</h3>
            <ul className="mt-6 space-y-4">
              <li className="flex items-start gap-3">
                <MapPin className="w-5 h-5 text-white/40 shrink-0" />
                <span className="text-sm text-white/60">123 Smart Tower, Tech District, City Hub</span>
              </li>
              <li className="flex items-center gap-3">
                <Phone className="w-5 h-5 text-white/40 shrink-0" />
                <span className="text-sm text-white/60">+1 (234) 567-890</span>
              </li>
              <li className="flex items-center gap-3">
                <Mail className="w-5 h-5 text-white/40 shrink-0" />
                <span className="text-sm text-white/60">safety@crowdai.io</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-16 pt-8 border-t border-white/5 flex flex-col md:flex-row justify-between items-center gap-4">
          <p className="text-xs text-white/40">
            &copy; {new Date().getFullYear()} CrowdAi Monitoring Systems. All rights reserved.
          </p>
          <div className="flex gap-8 text-xs text-white/40">
            <a href="#" className="hover:text-white transition-colors">Privacy Policy</a>
            <a href="#" className="hover:text-white transition-colors">Terms of Service</a>
            <a href="#" className="hover:text-white transition-colors">Cookie Policy</a>
          </div>
        </div>
      </div>
    </footer>
  );
}
