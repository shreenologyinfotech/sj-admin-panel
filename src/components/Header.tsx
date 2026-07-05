import React, { useState } from 'react';
import { Bell, Sun, Moon, Search, Globe, ChevronDown, User, LogOut, Settings, Key, AlertCircle, Download, Check } from 'lucide-react';
import JSZip from 'jszip';
import { packageFiles } from '../data/packageCode';

interface HeaderProps {
  darkMode: boolean;
  setDarkMode: (val: boolean) => void;
  isRtl: boolean;
  setRtl: (val: boolean) => void;
  primaryColor: string;
}

export default function Header({ darkMode, setDarkMode, isRtl, setRtl, primaryColor }: HeaderProps) {
  const [showNotifications, setShowNotifications] = useState(false);
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const [exported, setExported] = useState(false);

  const notifications = [
    { id: 1, text: 'Backup completed successfully', time: '10 mins ago', type: 'info' },
    { id: 2, text: 'Admin login detected from 127.0.0.1', time: '1 hr ago', type: 'warning' },
    { id: 3, text: 'Database table "sj_settings" migration successful', time: '2 hrs ago', type: 'success' },
  ];

  const handleExportZip = async () => {
    setExported(true);
    const zip = new JSZip();
    packageFiles.forEach((file) => {
      zip.file(file.path, file.code);
    });

    const content = await zip.generateAsync({ type: 'blob' });
    const url = URL.createObjectURL(content);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'sjadminpanel.zip';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);

    setTimeout(() => {
      setExported(false);
    }, 3000);
  };

  return (
    <header className="h-16 border-b border-slate-200 dark:border-slate-800 bg-white/95 dark:bg-slate-900/90 backdrop-blur-md px-6 flex items-center justify-between sticky top-0 z-30">
      
      {/* Search Input Bar */}
      <div className="flex items-center gap-2 bg-slate-100 dark:bg-slate-950 px-3.5 py-1.5 rounded-xl border border-slate-200 dark:border-slate-800 w-80">
        <Search className="h-4 w-4 text-slate-400 dark:text-slate-500" />
        <input
          type="text"
          placeholder="Global Search (models, settings, files)..."
          className="bg-transparent border-none text-xs text-slate-700 dark:text-slate-200 outline-none w-full placeholder-slate-400 dark:placeholder-slate-500"
        />
      </div>

      {/* Right Tools Menu */}
      <div className="flex items-center gap-4">
        
        {/* Environment Alert Badge */}
        <div className="hidden md:flex items-center gap-1.5 px-3 py-1 bg-indigo-500/10 dark:bg-indigo-500/10 border border-indigo-500/20 text-indigo-600 dark:text-indigo-400 rounded-lg text-[10px] font-mono font-bold">
          <AlertCircle className="h-3.5 w-3.5" />
          <span>DATABASE: alokwebsite2 (mysql)</span>
        </div>

        {/* Global Export Package Button */}
        <button
          onClick={handleExportZip}
          className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-bold text-white transition-all cursor-pointer shadow-sm ${
            exported 
              ? 'bg-emerald-600 hover:bg-emerald-500' 
              : 'bg-indigo-600 hover:bg-indigo-500'
          }`}
          title="Download full sjadminpanel Laravel package as a ZIP"
        >
          {exported ? <Check className="h-4 w-4 animate-bounce" /> : <Download className="h-4 w-4" />}
          <span>{exported ? 'Package Compiled!' : 'Export Package (ZIP)'}</span>
        </button>

        {/* Translation Selector */}
        <div className="flex items-center gap-1.5 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200 text-xs font-medium cursor-pointer">
          <Globe className="h-4 w-4 text-slate-400 dark:text-slate-500" />
          <span>EN</span>
        </div>

        {/* RTL Switcher */}
        <button
          onClick={() => setRtl(!isRtl)}
          className="text-xs px-2.5 py-1 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 rounded-lg border border-slate-200 dark:border-slate-700 font-mono transition"
        >
          {isRtl ? 'RTL Active' : 'LTR'}
        </button>

        {/* Appearance mode toggle */}
        <button
          onClick={() => setDarkMode(!darkMode)}
          className="p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200 transition cursor-pointer"
        >
          {darkMode ? <Sun className="h-4.5 w-4.5 text-amber-500" /> : <Moon className="h-4.5 w-4.5" />}
        </button>

        {/* Notifications Dropdown */}
        <div className="relative">
          <button
            onClick={() => {
              setShowNotifications(!showNotifications);
              setShowProfileMenu(false);
            }}
            className="p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200 transition relative cursor-pointer"
          >
            <Bell className="h-4.5 w-4.5" />
            <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-rose-500 rounded-full"></span>
          </button>

          {showNotifications && (
            <div className={`absolute top-12 ${isRtl ? 'left-0' : 'right-0'} w-80 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-xl p-4 z-40 text-slate-800 dark:text-slate-100`}>
              <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800 mb-2">
                <h4 className="text-xs font-bold text-slate-900 dark:text-slate-200">System Notifications</h4>
                <span className="text-[10px] text-indigo-600 dark:text-indigo-400 hover:underline cursor-pointer font-bold">Mark all read</span>
              </div>
              <div className="space-y-2">
                {notifications.map((notif) => (
                  <div key={notif.id} className="p-2 hover:bg-slate-50 dark:hover:bg-slate-800/40 rounded-lg text-2xs space-y-0.5 border border-transparent hover:border-slate-100 dark:hover:border-slate-850">
                    <p className="text-slate-800 dark:text-slate-200 font-medium">{notif.text}</p>
                    <span className="text-slate-400 dark:text-slate-500">{notif.time}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* User Profile dropdown */}
        <div className="relative">
          <button
            onClick={() => {
              setShowProfileMenu(!showProfileMenu);
              setShowNotifications(false);
            }}
            className="flex items-center gap-2 hover:bg-slate-100 dark:hover:bg-slate-800 p-1.5 rounded-xl transition cursor-pointer"
          >
            <div 
              style={{ borderColor: primaryColor }}
              className="w-8 h-8 rounded-full border-2 bg-slate-50 dark:bg-slate-950 flex items-center justify-center text-xs font-bold font-mono text-slate-700 dark:text-slate-200"
            >
              AD
            </div>
            <div className="hidden lg:flex flex-col text-left">
              <span className="text-xs font-semibold text-slate-800 dark:text-slate-200">Administrator</span>
              <span className="text-[9px] text-slate-400 dark:text-slate-500 font-mono">admin@example.com</span>
            </div>
            <ChevronDown className="h-3.5 w-3.5 text-slate-400 dark:text-slate-500" />
          </button>

          {showProfileMenu && (
            <div className={`absolute top-12 ${isRtl ? 'left-0' : 'right-0'} w-52 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-xl p-2.5 z-40 space-y-1 text-slate-800 dark:text-slate-200`}>
              <div className="px-3.5 py-2 border-b border-slate-100 dark:border-slate-800 mb-1.5">
                <p className="text-xs font-semibold text-slate-900 dark:text-slate-200">Default Credentials</p>
                <p className="text-[10px] text-slate-500 dark:text-slate-400 font-mono mt-0.5">Role: Super Admin</p>
              </div>
              <button className="w-full flex items-center gap-2.5 px-3.5 py-2 hover:bg-slate-100 dark:hover:bg-slate-800 text-xs rounded-xl transition text-slate-600 dark:text-slate-300">
                <User className="h-4 w-4 text-slate-400 dark:text-slate-500" /> Edit Profile
              </button>
              <button className="w-full flex items-center gap-2.5 px-3.5 py-2 hover:bg-slate-100 dark:hover:bg-slate-800 text-xs rounded-xl transition text-slate-600 dark:text-slate-300">
                <Key className="h-4 w-4 text-slate-400 dark:text-slate-500" /> Change Password
              </button>
              <button className="w-full flex items-center gap-2.5 px-3.5 py-2 hover:bg-slate-100 dark:hover:bg-slate-800 text-xs rounded-xl transition text-rose-500">
                <LogOut className="h-4 w-4 text-rose-400 dark:text-rose-400" /> Logout Panel
              </button>
            </div>
          )}
        </div>

      </div>

    </header>
  );
}
