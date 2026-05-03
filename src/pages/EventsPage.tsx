import { Calendar, Users, MapPin, ExternalLink, Activity, Clock } from 'lucide-react';

const mockEvents = [
  {
    id: 1,
    title: "Global Tech Summit 2026",
    location: "City Exhibition Center",
    date: "March 28, 2026",
    time: "10:00 AM - 6:00 PM",
    expectedCrowd: "5,000+",
    status: "Normal",
    image: "https://images.unsplash.com/photo-1540575861501-7ad0582373f3?q=80&w=800&auto=format&fit=crop"
  },
  {
    id: 2,
    title: "City Marathon Parade",
    location: "Downtown Plaza",
    date: "March 29, 2026",
    time: "7:00 AM - 11:00 AM",
    expectedCrowd: "15,000+",
    status: "High Density Expected",
    image: "https://images.unsplash.com/photo-1452623668452-94e2462fb086?q=80&w=800&auto=format&fit=crop"
  },
  {
    id: 3,
    title: "Main Street Food Festival",
    location: "Riverfront Park",
    date: "March 30, 2026",
    time: "4:00 PM - 10:00 PM",
    expectedCrowd: "8,000+",
    status: "Normal",
    image: "https://images.unsplash.com/photo-1555939594-58d7cb561ad1?q=80&w=800&auto=format&fit=crop"
  }
];

export default function EventsPage() {
  return (
    <div className="max-w-7xl mx-auto px-4 py-12 sm:px-6 lg:px-8">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 animate-fade-in">
        <div>
          <h1 className="text-3xl font-bold text-accent-primary tracking-tight">Active & Upcoming Events</h1>
          <p className="mt-2 text-accent-muted flex items-center gap-2">
            <Calendar className="w-4 h-4 text-header/40" />
            Monitoring high-traffic public gatherings and scheduled urban activities
          </p>
        </div>
        <div className="flex items-center gap-4 p-2 bg-header/5 rounded-2xl border border-header/10">
           <div className="flex -space-x-2">
              {[...Array(4)].map((_, i) => (
                <div key={i} className="w-8 h-8 rounded-full border-2 border-white bg-header/20 overflow-hidden">
                  <img src={`https://i.pravatar.cc/100?u=${i}`} alt="User" />
                </div>
              ))}
           </div>
           <span className="text-xs font-bold text-header uppercase tracking-tight">4 Area Commanders Live</span>
        </div>
      </div>

      <div className="mt-12 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {mockEvents.map((event, i) => (
          <div key={event.id} className={`glass group rounded-[2.5rem] overflow-hidden card-hover border border-header/5 animate-fade-in`} style={{ animationDelay: `${(i + 1) * 100}ms` }}>
            <div className="aspect-[16/10] relative overflow-hidden">
              <img 
                src={event.image} 
                alt={event.title} 
                className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" 
              />
              <div className="absolute inset-0 bg-gradient-to-t from-header/80 via-transparent to-transparent opacity-60" />
              <div className="absolute top-4 left-4">
                <span className={`px-3 py-1.5 rounded-xl text-[10px] font-bold uppercase tracking-widest backdrop-blur-md border border-white/20 text-white ${
                  event.status.includes('High') ? 'bg-red-500/80 shadow-lg shadow-red-500/20' : 'bg-header/50'
                }`}>
                  {event.status}
                </span>
              </div>
            </div>
            
            <div className="p-8">
              <h3 className="text-2xl font-bold text-accent-primary leading-tight group-hover:text-header transition-colors">{event.title}</h3>
              
              <div className="mt-6 space-y-4">
                <div className="flex items-center gap-3 text-accent-muted">
                  <MapPin className="w-4 h-4 text-header/40" />
                  <span className="text-sm font-medium">{event.location}</span>
                </div>
                <div className="flex items-center gap-3 text-accent-muted">
                  <Clock className="w-4 h-4 text-header/40" />
                  <span className="text-sm font-medium">{event.date} • {event.time}</span>
                </div>
                <div className="flex items-center gap-3 text-accent-muted">
                  <Users className="w-4 h-4 text-header/40" />
                  <span className="text-sm font-medium">Expected: {event.expectedCrowd} visitors</span>
                </div>
              </div>

              <div className="mt-10 pt-6 border-t border-header/5 flex items-center justify-between">
                <div className="flex items-center gap-2">
                   <div className="w-2 h-2 rounded-full bg-green-500 animate-ping" />
                   <span className="text-[10px] font-bold text-green-600 uppercase tracking-widest">Live Now</span>
                </div>
                <button className="flex items-center gap-2 text-sm font-bold text-header hover:gap-3 transition-all">
                  Watch Feed <ExternalLink className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        ))}

        {/* Create Event Card */}
        <button className="h-full min-h-[400px] border-2 border-dashed border-header/10 rounded-[2.5rem] flex flex-col items-center justify-center p-8 hover:bg-header/5 hover:border-header/30 transition-all group animate-fade-in" style={{ animationDelay: '400ms' }}>
           <div className="w-16 h-16 bg-header/5 rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
              <Activity className="w-8 h-8 text-header" />
           </div>
           <p className="text-xl font-bold text-accent-primary">Register New Event</p>
           <p className="mt-2 text-sm text-accent-muted text-center max-w-[200px]">Add a public gathering for AI monitoring coverage</p>
        </button>
      </div>
    </div>
  );
}
