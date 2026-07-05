import React from 'react';
import { Settings, Moon, Sun, AlignLeft, AlignRight, Check, X } from 'lucide-react';

interface ThemeConfiguratorProps {
  darkMode: boolean;
  setDarkMode: (val: boolean) => void;
  rtl: boolean;
  setRtl: (val: boolean) => void;
  primaryColor: string;
  setPrimaryColor: (val: string) => void;
  isOpen: boolean;
  setIsOpen: (val: boolean) => void;
}

export default function ThemeConfigurator({
  darkMode,
  setDarkMode,
  rtl,
  setRtl,
  primaryColor,
  setPrimaryColor,
  isOpen,
  setIsOpen,
}: ThemeConfiguratorProps) {
  const colors = [
    { name: 'Classic Blue', value: '#3b82f6' },
    { name: 'Indigo Aura', value: '#6366f1' },
    { name: 'Emerald Forest', value: '#10b981' },
    { name: 'Ruby Wine', value: '#ef4444' },
    { name: 'Amber Sunset', value: '#f59e0b' },
    { name: 'Cyber Violet', value: '#8b5cf6' },
  ];

  if (!isOpen) {
    return (
      <button
        onClick={() => setIsOpen(true)}
        style={{ backgroundColor: primaryColor }}
        className="fixed bottom-6 right-6 p-3 text-white rounded-full shadow-2xl z-40 hover:scale-110 transition duration-150 cursor-pointer flex items-center justify-center border border-white/10"
        title="Theme Configurator"
        id="theme-configurator-toggle"
      >
        <Settings className="h-5.5 w-5.5 animate-spin-slow" />
      </button>
    );
  }

  return (
    <div className="fixed inset-y-0 right-0 w-80 bg-white dark:bg-slate-900 border-l border-slate-200 dark:border-slate-800 text-slate-800 dark:text-slate-100 z-50 flex flex-col shadow-2xl p-6 transition-all">
      <div className="flex items-center justify-between pb-4 border-b border-slate-100 dark:border-slate-850">
        <div>
          <h3 className="font-bold text-sm text-slate-900 dark:text-slate-100 flex items-center gap-2 font-display">
            <Settings className="h-4.5 w-4.5" style={{ color: primaryColor }} /> Theme Configurator
          </h3>
          <p className="text-[10px] text-slate-500 dark:text-slate-400 mt-0.5">Sleek Package Studio Settings</p>
        </div>
        <button
          onClick={() => setIsOpen(false)}
          className="p-1.5 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition cursor-pointer"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto py-5 space-y-6 scrollbar-thin pr-1">
        {/* Theme Mode */}
        <div className="space-y-2.5">
          <label className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest">Appearance Mode</label>
          <div className="grid grid-cols-2 gap-2">
            <button
              onClick={() => setDarkMode(false)}
              className="flex items-center justify-center gap-2 py-2 px-3 rounded-xl border text-xs font-semibold transition cursor-pointer"
              style={!darkMode ? { backgroundColor: `${primaryColor}12`, borderColor: primaryColor, color: primaryColor } : {
                backgroundColor: 'transparent',
                borderColor: 'rgba(148, 163, 184, 0.15)',
                color: '#64748b'
              }}
            >
              <Sun className="h-4 w-4" /> Light
            </button>
            <button
              onClick={() => setDarkMode(true)}
              className="flex items-center justify-center gap-2 py-2 px-3 rounded-xl border text-xs font-semibold transition cursor-pointer"
              style={darkMode ? { backgroundColor: `${primaryColor}12`, borderColor: primaryColor, color: primaryColor } : {
                backgroundColor: 'transparent',
                borderColor: 'rgba(148, 163, 184, 0.15)',
                color: '#64748b'
              }}
            >
              <Moon className="h-4 w-4" /> Dark
            </button>
          </div>
        </div>

        {/* RTL Layout */}
        <div className="space-y-2.5">
          <label className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest">Layout Direction</label>
          <div className="grid grid-cols-2 gap-2">
            <button
              onClick={() => setRtl(false)}
              className="flex items-center justify-center gap-2 py-2 px-3 rounded-xl border text-xs font-semibold transition cursor-pointer"
              style={!rtl ? { backgroundColor: `${primaryColor}12`, borderColor: primaryColor, color: primaryColor } : {
                backgroundColor: 'transparent',
                borderColor: 'rgba(148, 163, 184, 0.15)',
                color: '#64748b'
              }}
            >
              <AlignLeft className="h-4 w-4" /> LTR
            </button>
            <button
              onClick={() => setRtl(true)}
              className="flex items-center justify-center gap-2 py-2 px-3 rounded-xl border text-xs font-semibold transition cursor-pointer"
              style={rtl ? { backgroundColor: `${primaryColor}12`, borderColor: primaryColor, color: primaryColor } : {
                backgroundColor: 'transparent',
                borderColor: 'rgba(148, 163, 184, 0.15)',
                color: '#64748b'
              }}
            >
              <AlignRight className="h-4 w-4" /> RTL
            </button>
          </div>
        </div>

        {/* Primary Color Selector */}
        <div className="space-y-2.5">
          <label className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest">Primary Accents</label>
          <div className="grid grid-cols-3 gap-2">
            {colors.map((color) => (
              <button
                key={color.value}
                onClick={() => setPrimaryColor(color.value)}
                className="flex flex-col items-center gap-1.5 p-2 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-100 dark:border-slate-850 hover:border-slate-200 dark:hover:border-slate-800 transition cursor-pointer"
              >
                <span
                  style={{ backgroundColor: color.value }}
                  className="w-6 h-6 rounded-full flex items-center justify-center shadow-md shadow-slate-400/20"
                >
                  {primaryColor === color.value && <Check className="h-3 w-3 text-white stroke-[4px]" />}
                </span>
                <span className="text-[10px] text-slate-500 dark:text-slate-400 font-bold whitespace-nowrap overflow-hidden text-ellipsis w-full text-center">
                  {color.name}
                </span>
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="pt-4 border-t border-slate-100 dark:border-slate-850">
        <div className="p-3 bg-slate-50 dark:bg-slate-950 rounded-xl border border-slate-100 dark:border-slate-850 space-y-1">
          <p className="text-[9px] font-mono font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">CONFIG PREVIEW</p>
          <pre className="text-[10px] font-mono overflow-x-auto" style={{ color: primaryColor }}>
{`'theme' => [
    'mode' => '${darkMode ? 'dark' : 'light'}',
    'rtl' => ${rtl ? 'true' : 'false'},
    'primary_color' => '${primaryColor}',
]`}
          </pre>
        </div>
        <button
          onClick={() => setIsOpen(false)}
          className="w-full mt-4 py-2 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 font-bold rounded-xl text-xs transition cursor-pointer"
        >
          Close Configurator
        </button>
      </div>
    </div>
  );
}
