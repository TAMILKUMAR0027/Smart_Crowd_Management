import { useEffect, useState } from 'react';
import { Bar } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  LineElement,
  PointElement,
  Title,
  Tooltip,
  Legend,
} from 'chart.js';
import { FileText, Download, Filter, Calendar, Users, AlertTriangle, ShieldCheck, MessageSquare, TrendingUp, Radio, Activity, CheckCircle } from 'lucide-react';

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  LineElement,
  PointElement,
  Title,
  Tooltip,
  Legend
);

interface Alert {
  id: number;
  alertType: string;
  message: string;
  crowdCount: number;
  threshold: number;
  whatsappSent: number;
  smsSent: number;
  emailSent: number;
  placeType: string;
  isDisaster: boolean;
  createdAt: string;
}

interface Stats {
  totalAlerts: number;
  overcrowdAlerts: number;
  disasterAlerts: number;
  totalWhatsApp: number;
  totalSms: number;
  totalEmail: number;
  avgCrowd: number;
  period: string;
}

export default function ReportsPage() {
  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [stats, setStats] = useState<Stats | null>(null);
  const [loading, setLoading] = useState(false);

  const loadData = async () => {
    setLoading(true);
    try {
      const [alertsRes, statsRes] = await Promise.all([
        fetch('/api/reports/alerts?limit=50'),
        fetch('/api/reports/alerts/stats?days=7'),
      ]);
      const alertsData = await alertsRes.json();
      const statsData = await statsRes.json();
      setAlerts(alertsData.alerts || []);
      setStats(statsData);
    } catch (err) {
      console.error('Failed to load reports telemetry:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    // Initial load logic could be here if desired
  }, []);

  const chartData = {
    labels: ['Density Violations', 'Emergency Events'],
    datasets: [
      {
        label: 'Incident Frequency',
        data: [stats?.overcrowdAlerts || 0, stats?.disasterAlerts || 0],
        backgroundColor: ['rgba(91, 22, 125, 0.4)', 'rgba(239, 68, 68, 0.4)'],
        borderColor: ['#5B167D', '#EF4444'],
        borderWidth: 2,
        borderRadius: 12,
      },
    ],
  };

  const notificationData = {
    labels: ['WhatsApp', 'Global SMS', 'System Email'],
    datasets: [
      {
        label: 'Carrier Transmission',
        data: [stats?.totalWhatsApp || 0, stats?.totalSms || 0, stats?.totalEmail || 0],
        backgroundColor: ['rgba(37, 211, 102, 0.4)', 'rgba(66, 133, 244, 0.4)', 'rgba(91, 22, 125, 0.4)'],
        borderColor: ['#25D366', '#4285F4', '#5B167D'],
        borderWidth: 2,
        borderRadius: 12,
      },
    ],
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center h-[calc(100vh-10rem)] animate-pulse">
        <div className="w-16 h-16 bg-header/5 rounded-2xl flex items-center justify-center mb-4">
           <Radio className="w-8 h-8 text-header animate-spin" />
        </div>
        <p className="text-header font-bold uppercase tracking-widest text-xs">Decrypting Analytics...</p>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-12 sm:px-6 lg:px-8">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 animate-fade-in">
        <div>
          <h1 className="text-3xl font-bold text-accent-primary tracking-tight">Analytics & Intelligence</h1>
          <p className="mt-2 text-accent-muted flex items-center gap-2">
            <TrendingUp className="w-4 h-4 text-header/40" />
            Historical behavioral data and incident response reporting
          </p>
        </div>
        <div className="flex gap-3">
          <button className="flex items-center gap-2 px-4 py-2 border border-header/10 rounded-xl text-header font-bold text-sm hover:bg-header/5 transition-all">
            <Download className="w-4 h-4" /> Export CSV
          </button>
          <button
            onClick={loadData}
            className="flex items-center gap-2 px-6 py-3 bg-header text-white font-bold rounded-2xl hover:bg-header-dark shadow-lg shadow-header/20 transition-all active:scale-95"
          >
            <Filter className="w-4 h-4" /> Generate Report
          </button>
        </div>
      </div>

      <div className="mt-12 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 animate-fade-in">
        {[
          { label: 'Total Incidents', value: stats?.totalAlerts || 0, icon: FileText, color: 'text-header' },
          { label: 'Emergency Triggers', value: stats?.disasterAlerts || 0, icon: AlertTriangle, color: 'text-red-600' },
          { label: 'Average Density', value: stats?.avgCrowd || 0, icon: Users, color: 'text-blue-600' },
          { label: 'Total Broadasts', value: (stats?.totalWhatsApp || 0) + (stats?.totalSms || 0), icon: MessageSquare, color: 'text-green-600' }
        ].map((card, i) => (
          <div key={i} className="glass p-6 rounded-[2rem] card-hover border border-header/5">
            <div className="w-12 h-12 bg-header/5 rounded-2xl flex items-center justify-center mb-6">
              <card.icon className={`w-6 h-6 ${card.color}`} />
            </div>
            <p className="text-[10px] font-bold text-accent-muted uppercase tracking-widest leading-none mb-2">{card.label}</p>
            <p className={`text-3xl font-bold ${card.color} leading-none`}>{card.value}</p>
          </div>
        ))}
      </div>

      <div className="mt-10 grid grid-cols-1 lg:grid-cols-2 gap-8 animate-fade-in delay-200">
        <div className="glass p-8 rounded-[2.5rem] border border-header/5">
          <div className="flex items-center justify-between mb-8">
            <h2 className="text-xl font-bold text-accent-primary">Violation Patterns</h2>
            <Activity className="w-5 h-5 text-header/20" />
          </div>
          <div className="aspect-[16/9]">
            <Bar data={chartData} options={{ responsive: true, maintainAspectRatio: false, plugins: { legend: { display: false } } }} />
          </div>
        </div>
        <div className="glass p-8 rounded-[2.5rem] border border-header/5">
          <div className="flex items-center justify-between mb-8">
            <h2 className="text-xl font-bold text-accent-primary">Communication Load</h2>
            <Radio className="w-5 h-5 text-header/20" />
          </div>
          <div className="aspect-[16/9]">
            <Bar data={notificationData} options={{ responsive: true, maintainAspectRatio: false, plugins: { legend: { display: false } } }} />
          </div>
        </div>
      </div>

      <div className="mt-10 glass p-8 rounded-[2.5rem] border border-header/5 animate-fade-in delay-300">
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-3">
             <div className="w-10 h-10 bg-header/5 rounded-xl flex items-center justify-center">
                <Calendar className="w-5 h-5 text-header" />
             </div>
             <h2 className="text-xl font-bold text-accent-primary">Incident Command Logs</h2>
          </div>
          <span className="text-[10px] font-bold text-accent-muted uppercase tracking-widest leading-none">Showing Last 50 Records</span>
        </div>

        {alerts.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 text-center opacity-40">
            <FileText className="w-12 h-12 mb-4" />
            <p className="text-sm font-medium">Telemetry table is empty.<br/>Please run "Generate Report" to fetch archives.</p>
          </div>
        ) : (
          <div className="overflow-x-auto custom-scrollbar">
            <table className="w-full text-left border-separate border-spacing-y-3">
              <thead>
                <tr className="text-[10px] font-bold text-accent-muted uppercase tracking-widest">
                  <th className="pb-4 px-4 font-bold">Detection Timestamp</th>
                  <th className="pb-4 px-4 font-bold">Classification</th>
                  <th className="pb-4 px-4 font-bold">Operational Zone</th>
                  <th className="pb-4 px-4 font-bold">Density</th>
                  <th className="pb-4 px-4 font-bold">Comm Status</th>
                </tr>
              </thead>
              <tbody>
                {alerts.map((alert) => (
                  <tr key={alert.id} className="group hover:bg-white/50 transition-colors">
                    <td className="py-4 px-4 bg-white/40 first:rounded-l-2xl border-y border-l border-header/5 text-sm font-medium text-accent-primary">
                      {new Date(alert.createdAt).toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' })}
                    </td>
                    <td className="py-4 px-4 bg-white/40 border-y border-header/5">
                      <span className={`px-2.5 py-1 rounded-lg text-[10px] font-bold uppercase tracking-wider ${
                        alert.isDisaster 
                          ? 'bg-red-100/50 text-red-700 border border-red-200' 
                          : 'bg-yellow-100/50 text-yellow-700 border border-yellow-200'
                      }`}>
                        {alert.alertType}
                      </span>
                    </td>
                    <td className="py-4 px-4 bg-white/40 border-y border-header/5 text-sm font-bold text-accent-muted uppercase tracking-tight">
                      {alert.placeType?.replace('_', ' ') || 'Global'}
                    </td>
                    <td className="py-4 px-4 bg-white/40 border-y border-header/5 text-sm font-bold text-accent-primary">
                       {alert.crowdCount} <span className="text-[10px] opacity-40">PP</span>
                    </td>
                    <td className="py-4 px-4 bg-white/40 last:rounded-r-2xl border-y border-r border-header/5">
                       <div className="flex items-center gap-3">
                          <div className={`flex items-center gap-1 text-[10px] font-bold ${alert.whatsappSent ? 'text-green-600' : 'text-accent-muted/40'}`}>
                             <ShieldCheck className="w-3 h-3" /> WAP
                          </div>
                          <div className={`flex items-center gap-1 text-[10px] font-bold ${alert.smsSent ? 'text-blue-600' : 'text-accent-muted/40'}`}>
                             <CheckCircle className="w-3 h-3" /> SMS
                          </div>
                       </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
