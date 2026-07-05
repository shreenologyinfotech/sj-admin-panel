import React, { useState } from 'react';
import { SystemLog } from '../types';
import { FileText, Search, Trash2, Download, AlertTriangle, AlertCircle, Info, Filter } from 'lucide-react';

interface LogViewerTabProps {
  logs: SystemLog[];
  onClearLogs: () => void;
}

export default function LogViewerTab({ logs, onClearLogs }: LogViewerTabProps) {
  const [filterLevel, setFilterLevel] = useState<SystemLog['level'] | 'all'>('all');
  const [search, setSearch] = useState('');

  const filteredLogs = logs.filter(log => {
    const matchesSearch = log.message.toLowerCase().includes(search.toLowerCase()) || 
                          (log.context && log.context.toLowerCase().includes(search.toLowerCase()));
    if (filterLevel === 'all') return matchesSearch;
    return log.level === filterLevel && matchesSearch;
  });

  const handleDownloadLogs = () => {
    const rawText = filteredLogs.map(l => `[${l.timestamp}] Laravel.${l.level.toUpperCase()}: ${l.message} ${l.context || ''}`).join('\n');
    const blob = new Blob([rawText], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'laravel.log';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      
      {/* Tab head */}
      <div className="flex items-center justify-between pb-4 border-b border-slate-800">
        <div>
          <h2 className="text-xl font-bold text-slate-100 flex items-center gap-2">
            <FileText className="h-5.5 w-5.5 text-blue-400" /> Log Viewer
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">Real-time inspection of storage/logs/laravel.log files. Quickly isolate warning or exception stack traces.</p>
        </div>

        <div className="flex gap-2.5">
          <button
            onClick={handleDownloadLogs}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl text-xs font-semibold cursor-pointer border border-slate-750"
          >
            <Download className="h-4 w-4" /> Export Logs
          </button>
          <button
            onClick={onClearLogs}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-rose-600/10 hover:bg-rose-600/20 text-rose-400 rounded-xl text-xs font-semibold cursor-pointer border border-rose-500/10"
          >
            <Trash2 className="h-4 w-4" /> Clear Logs
          </button>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-slate-900 border border-slate-800 p-4 rounded-2xl flex flex-col md:flex-row gap-4 items-center justify-between shadow-sm">
        
        {/* Level Filters */}
        <div className="flex items-center gap-2 w-full md:w-auto">
          <Filter className="h-4 w-4 text-slate-500" />
          <span className="text-xs text-slate-400 font-medium mr-1">Filter Severity:</span>
          <div className="flex gap-1">
            {['all', 'info', 'warning', 'error'].map((level) => (
              <button
                key={level}
                onClick={() => setFilterLevel(level as any)}
                className={`px-3 py-1 text-2xs font-bold rounded-lg border uppercase transition cursor-pointer ${
                  filterLevel === level
                    ? 'bg-blue-600/10 border-blue-500/20 text-blue-400'
                    : 'bg-slate-950 border-slate-850 text-slate-500 hover:text-slate-300'
                }`}
              >
                {level}
              </button>
            ))}
          </div>
        </div>

        {/* Search */}
        <div className="flex items-center gap-2 bg-slate-950 px-3.5 py-1.5 rounded-xl border border-slate-850 w-full md:w-72 text-xs">
          <Search className="h-4 w-4 text-slate-500" />
          <input
            type="text"
            placeholder="Search stack traces or messages..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="bg-transparent border-none text-slate-200 outline-none w-full placeholder-slate-500"
          />
        </div>

      </div>

      {/* Logs stack traces viewer */}
      <div className="bg-slate-950 border border-slate-800 rounded-2xl overflow-hidden shadow-2xl h-[400px] flex flex-col">
        <div className="flex-1 overflow-y-auto p-4 space-y-2.5 font-mono text-2xs scrollbar-thin">
          {filteredLogs.length === 0 ? (
            <div className="text-center py-24 text-slate-600 space-y-2.5">
              <FileText className="h-8 w-8 mx-auto animate-pulse" />
              <p className="text-xs font-semibold">No logs recorded</p>
              <p className="text-[10px] text-slate-500 max-w-sm mx-auto">No laravel.log exceptions or informational parameters captured mapping your filter criteria.</p>
            </div>
          ) : (
            filteredLogs.map((log) => (
              <div
                key={log.id}
                className={`p-3 rounded-xl border flex gap-3 text-slate-300 leading-relaxed ${
                  log.level === 'error'
                    ? 'bg-rose-500/5 border-rose-500/10'
                    : log.level === 'warning'
                    ? 'bg-amber-500/5 border-amber-500/10'
                    : 'bg-blue-500/5 border-blue-500/10'
                }`}
              >
                {/* Icon wrapper */}
                <div className="mt-0.5 flex-shrink-0">
                  {log.level === 'error' ? (
                    <AlertCircle className="h-4 w-4 text-rose-400" />
                  ) : log.level === 'warning' ? (
                    <AlertTriangle className="h-4 w-4 text-amber-400" />
                  ) : (
                    <Info className="h-4 w-4 text-blue-400" />
                  )}
                </div>

                <div className="space-y-1 w-full">
                  <div className="flex items-center justify-between">
                    <span className={`font-bold uppercase text-[9px] ${
                      log.level === 'error' ? 'text-rose-400' : log.level === 'warning' ? 'text-amber-400' : 'text-blue-400'
                    }`}>
                      Laravel.{log.level}
                    </span>
                    <span className="text-[10px] text-slate-500 font-mono">{log.timestamp}</span>
                  </div>
                  <p className="font-semibold text-slate-200">{log.message}</p>
                  {log.context && (
                    <pre className="p-2 bg-slate-950 border border-slate-900 rounded text-slate-500 text-[10px] whitespace-pre-wrap overflow-x-auto font-mono">
                      {log.context}
                    </pre>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      </div>

    </div>
  );
}
