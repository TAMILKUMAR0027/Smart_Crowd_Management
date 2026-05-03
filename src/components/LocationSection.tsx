import { Link } from 'react-router-dom';
import { Map, ArrowRight } from 'lucide-react';

export default function LocationSection() {
  return (
    <section className="py-24 relative overflow-hidden bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="glass p-8 sm:p-12 rounded-[2.5rem] border border-header/5 shadow-premium flex flex-col md:flex-row items-center justify-between gap-12 group/card overflow-hidden relative">
          
          {/* Decorative element */}
          <div className="absolute -bottom-24 -right-24 w-64 h-64 bg-header/5 rounded-full blur-3xl group-hover/card:bg-header/10 transition-colors duration-700" />
          
          <div className="flex-1 text-left">
            <div className="w-16 h-16 bg-header/10 rounded-2xl flex items-center justify-center mb-8 group-hover/card:scale-110 transition-transform duration-500">
              <Map className="w-8 h-8 text-header" />
            </div>
            <h2 className="text-3xl sm:text-4xl font-bold text-accent-primary tracking-tight">
              Explore Urban Density <br />In Real-Time
            </h2>
            <p className="mt-6 text-lg text-accent-muted max-w-xl leading-relaxed">
              Select specific districts and high-traffic zones to visualize live crowd movements and safety status on our interactive mapping system.
            </p>
            <Link
              to="/location"
              className="mt-10 inline-flex items-center justify-center px-8 py-4 rounded-2xl bg-header text-white font-bold text-lg hover:bg-header-dark hover:shadow-xl transition-all group/btn"
            >
              Open Interactive Map
              <ArrowRight className="ml-3 w-5 h-5 group-hover/btn:translate-x-1 transition-transform" />
            </Link>
          </div>

          <div className="flex-1 w-full max-w-md relative hidden lg:block">
            <div className="aspect-[4/3] rounded-3xl overflow-hidden shadow-2xl rotate-3 group-hover/card:rotate-0 transition-transform duration-700 border-8 border-white">
               <div className="w-full h-full bg-body flex items-center justify-center">
                  <Map className="w-24 h-24 text-header/20" />
               </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
