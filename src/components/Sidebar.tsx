import React from 'react';
import {
  LayoutDashboard,
  FolderTree,
  Database,
  Wrench,
  Menu,
  Image,
  Sliders,
  FileCode,
  FileText,
  Archive,
  History,
  Terminal,
  BookOpen,
  Boxes
} from 'lucide-react';

interface SidebarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  primaryColor: string;
  isRtl: boolean;
}

export default function Sidebar({ activeTab, setActiveTab, primaryColor, isRtl }: SidebarProps) {
  const devGroup = [
    { id: 'files', label: 'Package Files', icon: FolderTree },
    { id: 'terminal', label: 'Developer Terminal', icon: Terminal },
  ];

  const adminGroup = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'bread', label: 'BREAD Builder', icon: Wrench },
    { id: 'database', label: 'Database Manager', icon: Database },
    { id: 'menus', label: 'Menu Builder', icon: Menu },
    { id: 'media', label: 'Media Manager', icon: Image },
    { id: 'settings', label: 'Settings Manager', icon: Sliders },
    { id: 'forms', label: 'Form Components', icon: Boxes },
    { id: 'logs', label: 'Log Viewer', icon: FileText },
    { id: 'backups', label: 'Backup Manager', icon: Archive },
    { id: 'audit', label: 'Activity Logs', icon: History },
    { id: 'api', label: 'API & Swagger', icon: BookOpen },
  ];

  return (
    <div className={`w-60 bg-slate-900 border-slate-800 flex flex-col flex-shrink-0 h-full ${isRtl ? 'border-l' : 'border-r'}`}>
      
      {/* Brand Header */}
      <div className="h-16 flex items-center px-6 border-b border-slate-850 gap-3 bg-slate-900">
        <div 
          style={{ backgroundColor: primaryColor }}
          className="w-8 h-8 rounded-lg flex items-center justify-center text-white font-black text-sm tracking-tight shadow-md shadow-slate-950/25"
        >
          SJ
        </div>
        <div className="flex flex-col">
          <span className="text-sm font-bold text-white tracking-wide font-display">sjadminpanel</span>
          <span className="text-[10px] text-slate-500 font-mono">Laravel 12 Package</span>
        </div>
      </div>

      {/* Navigation List */}
      <div className="flex-1 overflow-y-auto py-4 px-3 space-y-5 scrollbar-thin">
        
        {/* Developer Console Group */}
        <div className="space-y-1">
          <p className="text-[9px] font-bold text-slate-500 uppercase tracking-widest px-3 mb-2">
            Core System
          </p>
          {devGroup.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`w-full flex items-center gap-3 py-2 px-3 rounded-md text-xs font-medium transition-all duration-150 cursor-pointer ${
                  isActive
                    ? 'bg-indigo-600/20 text-indigo-400 border border-indigo-500/20'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800 border border-transparent'
                }`}
                style={isActive ? { backgroundColor: `${primaryColor}20`, color: primaryColor, borderColor: `${primaryColor}30` } : {}}
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>

        {/* Runtime Admin Panel Group */}
        <div className="space-y-1">
          <p className="text-[9px] font-bold text-slate-500 uppercase tracking-widest px-3 mb-2">
            Management
          </p>
          {adminGroup.map((item) => {
            const Icon = item.icon;
            // Support both 'menu' and 'menus' active values safely
            const isActive = activeTab === item.id || (item.id === 'menus' && activeTab === 'menu');
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id === 'menus' ? 'menus' : item.id)}
                className={`w-full flex items-center gap-3 py-2 px-3 rounded-md text-xs font-medium transition-all duration-150 cursor-pointer ${
                  isActive
                    ? 'bg-indigo-600/20 text-indigo-400 border border-indigo-500/20'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800 border border-transparent'
                }`}
                style={isActive ? { backgroundColor: `${primaryColor}20`, color: primaryColor, borderColor: `${primaryColor}30` } : {}}
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>

      </div>

      {/* Database Quick Info Footer */}
      <div className="p-4 border-t border-slate-800 bg-slate-905 font-mono text-[9px] text-slate-500 space-y-1">
        <div className="flex justify-between">
          <span>CONNECTION:</span>
          <span className="text-slate-400 font-medium">mysql</span>
        </div>
        <div className="flex justify-between">
          <span>HOST:</span>
          <span className="text-slate-400 font-medium">localhost</span>
        </div>
        <div className="flex justify-between">
          <span>DATABASE:</span>
          <span className="text-indigo-400 font-bold uppercase">alokwebsite2</span>
        </div>
      </div>

    </div>
  );
}
