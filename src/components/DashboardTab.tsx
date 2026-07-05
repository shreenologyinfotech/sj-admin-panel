import React from 'react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { Users, Database, Shield, FileText, CheckCircle2, ChevronRight, Activity, Zap, Layers, FolderDot, RefreshCw } from 'lucide-react';

interface DashboardTabProps {
  stats: {
    users: number;
    tables: number;
    backups: number;
    settings: number;
  };
  setActiveTab: (tab: string) => void;
  activities: { id: string; user_email: string; action: string; description: string; timestamp: string }[];
}

export default function DashboardTab({ stats, setActiveTab, activities }: DashboardTabProps) {
  // Mock analytical traffic data
  const trafficData = [
    { name: '00:00', queries: 240, writes: 40 },
    { name: '04:00', queries: 139, writes: 30 },
    { name: '08:00', queries: 980, writes: 120 },
    { name: '12:00', queries: 1400, writes: 310 },
    { name: '16:00', queries: 1200, writes: 240 },
    { name: '20:00', queries: 700, writes: 150 },
    { name: '24:00', queries: 300, writes: 60 },
  ];

  const statCards = [
    { 
      label: 'System Users', 
      value: stats.users, 
      icon: Users, 
      color: 'text-indigo-600 dark:text-indigo-400', 
      bgColor: 'bg-indigo-50 dark:bg-indigo-500/10',
      change: '↑ 14.2% Growth' 
    },
    { 
      label: 'Database Tables', 
      value: stats.tables, 
      icon: Database, 
      color: 'text-emerald-600 dark:text-emerald-400', 
      bgColor: 'bg-emerald-50 dark:bg-emerald-500/10',
      change: '7 Models Synced' 
    },
    { 
      label: 'Active Settings', 
      value: stats.settings, 
      icon: Layers, 
      color: 'text-amber-600 dark:text-amber-400', 
      bgColor: 'bg-amber-50 dark:bg-amber-500/10',
      change: 'Fully Configured' 
    },
    { 
      label: 'System Backups', 
      value: stats.backups, 
      icon: FolderDot, 
      color: 'text-purple-600 dark:text-purple-400', 
      bgColor: 'bg-purple-50 dark:bg-purple-500/10',
      change: 'Optimal Health' 
    },
  ];

  return (
    <div className="space-y-6">
      
      {/* Top Welcome Title */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-slate-900 dark:text-white font-display tracking-tight">sjadminpanel Dashboard</h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">Real-time simulation connected to local database: <span className="font-mono text-indigo-600 dark:text-indigo-400 font-bold">alokwebsite2</span></p>
        </div>
        <div className="flex items-center gap-2 font-mono text-[10px] px-3.5 py-1.5 bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl shadow-sm">
          <CheckCircle2 className="h-4 w-4 text-emerald-500" />
          <span className="text-slate-500 dark:text-slate-400">ENGINE STATUS:</span>
          <span className="text-emerald-600 dark:text-emerald-400 font-bold">OPTIMAL</span>
        </div>
      </div>

      {/* Grid of stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {statCards.map((card, i) => {
          const Icon = card.icon;
          return (
            <div key={i} className="p-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/60 flex items-center justify-between shadow-sm hover:translate-y-[-2px] transition-all duration-200">
              <div className="space-y-1">
                <span className="text-slate-500 dark:text-slate-400 text-xs font-semibold uppercase tracking-wider block">{card.label}</span>
                <p className="text-2xl font-bold text-slate-900 dark:text-white font-display leading-tight">{card.value}</p>
                <span className={`text-[10px] font-bold uppercase block pt-1 ${card.color}`}>{card.change}</span>
              </div>
              <div className={`p-3 rounded-xl ${card.bgColor} ${card.color}`}>
                <Icon className="h-5 w-5" />
              </div>
            </div>
          );
        })}
      </div>

      {/* Quick Actions Panel */}
      <div className="bg-white dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-4 shadow-sm">
        <h3 className="text-xs font-bold uppercase text-slate-500 dark:text-slate-400 tracking-widest flex items-center gap-2">
          <Zap className="h-4 w-4 text-indigo-600 dark:text-indigo-400" /> Administrative Quick Actions
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <button
            onClick={() => setActiveTab('bread')}
            className="flex items-center justify-between p-3.5 bg-slate-50 hover:bg-slate-100 dark:bg-slate-950/60 dark:hover:bg-slate-950 border border-slate-200 dark:border-slate-850 hover:border-indigo-500/40 dark:hover:border-indigo-500/40 rounded-xl text-left text-xs text-slate-700 dark:text-slate-300 font-medium transition cursor-pointer shadow-2xs"
          >
            <span>Create new BREAD configuration</span>
            <ChevronRight className="h-4 w-4 text-slate-400 dark:text-slate-500" />
          </button>
          <button
            onClick={() => setActiveTab('database')}
            className="flex items-center justify-between p-3.5 bg-slate-50 hover:bg-slate-100 dark:bg-slate-950/60 dark:hover:bg-slate-950 border border-slate-200 dark:border-slate-850 hover:border-indigo-500/40 dark:hover:border-indigo-500/40 rounded-xl text-left text-xs text-slate-700 dark:text-slate-300 font-medium transition cursor-pointer shadow-2xs"
          >
            <span>Design new Database Table</span>
            <ChevronRight className="h-4 w-4 text-slate-400 dark:text-slate-500" />
          </button>
          <button
            onClick={() => setActiveTab('files')}
            className="flex items-center justify-between p-3.5 bg-slate-50 hover:bg-slate-100 dark:bg-slate-950/60 dark:hover:bg-slate-950 border border-slate-200 dark:border-slate-850 hover:border-indigo-500/40 dark:hover:border-indigo-500/40 rounded-xl text-left text-xs text-slate-700 dark:text-slate-300 font-medium transition cursor-pointer shadow-2xs"
          >
            <span>Inspect config/sjadminpanel.php</span>
            <ChevronRight className="h-4 w-4 text-slate-400 dark:text-slate-500" />
          </button>
        </div>
      </div>

      {/* Main Stats Chart & Recent Logs */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Recharts chart */}
        <div className="lg:col-span-2 bg-white dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-4 shadow-sm">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-bold uppercase text-slate-500 dark:text-slate-400 tracking-widest flex items-center gap-2">
              <Activity className="h-4 w-4 text-indigo-600 dark:text-indigo-400" /> Query Traffic & Operations
            </h3>
            <span className="text-[10px] font-mono text-slate-400 dark:text-slate-500">Live Traffic Simulation</span>
          </div>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={trafficData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorQueries" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#4f46e5" stopOpacity={0.15}/>
                    <stop offset="95%" stopColor="#4f46e5" stopOpacity={0}/>
                  </linearGradient>
                  <linearGradient id="colorWrites" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.15}/>
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(148, 163, 184, 0.12)" />
                <XAxis dataKey="name" stroke="#94a3b8" fontSize={9} tickLine={false} />
                <YAxis stroke="#94a3b8" fontSize={9} tickLine={false} />
                <Tooltip contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '12px', fontSize: '11px', color: '#f1f5f9' }} />
                <Area type="monotone" dataKey="queries" stroke="#4f46e5" strokeWidth={2.5} fillOpacity={1} fill="url(#colorQueries)" name="Database Reads" />
                <Area type="monotone" dataKey="writes" stroke="#10b981" strokeWidth={2.5} fillOpacity={1} fill="url(#colorWrites)" name="Database Writes" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Audit Trails list */}
        <div className="bg-white dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-4 shadow-sm flex flex-col h-[348px]">
          <div className="flex items-center justify-between pb-2 border-b border-slate-100 dark:border-slate-800">
            <h3 className="text-xs font-bold uppercase text-slate-500 dark:text-slate-400 tracking-widest">
              Recent Activity Trail
            </h3>
            <button 
              onClick={() => setActiveTab('audit')}
              className="text-[10px] text-indigo-600 dark:text-indigo-400 hover:underline cursor-pointer font-bold uppercase tracking-wide"
            >
              View All
            </button>
          </div>
          <div className="flex-1 overflow-y-auto space-y-3.5 scrollbar-thin pr-1">
            {activities.length === 0 ? (
              <p className="text-[10px] text-slate-400 dark:text-slate-500 text-center py-12">No activities logged yet.</p>
            ) : (
              activities.slice(0, 5).map((act) => {
                let badgeClass = "bg-slate-100 dark:bg-slate-950 text-slate-600 dark:text-slate-400";
                if (act.action === "CREATE") badgeClass = "bg-emerald-50 dark:bg-emerald-500/10 text-emerald-600 dark:text-emerald-400";
                if (act.action === "DELETE") badgeClass = "bg-rose-50 dark:bg-rose-500/10 text-rose-600 dark:text-rose-400";
                if (act.action === "UPDATE") badgeClass = "bg-indigo-50 dark:bg-indigo-500/10 text-indigo-600 dark:text-indigo-400";
                if (act.action === "BACKUP") badgeClass = "bg-purple-50 dark:bg-purple-500/10 text-purple-600 dark:text-purple-400";

                return (
                  <div key={act.id} className="text-[10px] flex gap-3 hover:bg-slate-50 dark:hover:bg-slate-850/40 p-2 rounded-xl border border-transparent hover:border-slate-100 dark:hover:border-slate-800/60 transition">
                    <div className="space-y-1 w-full">
                      <div className="flex items-center justify-between">
                        <span className={`px-2 py-0.5 rounded-md text-[8px] font-bold uppercase ${badgeClass}`}>{act.action}</span>
                        <span className="text-slate-400 dark:text-slate-500 text-[8px] font-mono">{act.timestamp.split(',')[1] || act.timestamp}</span>
                      </div>
                      <p className="text-slate-700 dark:text-slate-200 font-medium leading-tight">
                        {act.description}
                      </p>
                      <div className="text-slate-400 dark:text-slate-500 font-mono text-[8px]">
                        <span>{act.user_email}</span>
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

      </div>

    </div>
  );
}
