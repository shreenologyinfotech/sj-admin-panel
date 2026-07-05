import React, { useState } from 'react';
import { AuditLog } from '../types';
import { History, Search, FileDown, ShieldAlert, Monitor, Terminal } from 'lucide-react';

interface ActivityLogTabProps {
  logs: AuditLog[];
}

export default function ActivityLogTab({ logs }: ActivityLogTabProps) {
  const [search, setSearch] = useState('');

  const filteredLogs = logs.filter(log => {
    return log.action.toLowerCase().includes(search.toLowerCase()) || 
           log.description.toLowerCase().includes(search.toLowerCase()) ||
           log.user_email.toLowerCase().includes(search.toLowerCase());
  });

  const handleExportCSV = () => {
    const csvContent = "data:text/csv;charset=utf-8," 
      + ["ID,User,Action,Description,IP Address,User Agent,Timestamp"]
        .concat(filteredLogs.map(l => `"${l.id}","${l.user_email}","${l.action}","${l.description.replace(/"/g, '""')}","${l.ip_address}","${l.user_agent.replace(/"/g, '""')}","${l.timestamp}"`))
        .join("\n");
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", "sjadmin_audit_log.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-6 animate-fade-in">
      
      {/* Tab head */}
      <div className="flex items-center justify-between pb-4 border-b border-slate-200 dark:border-slate-800">
        <div>
          <h2 className="text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2 font-display">
            <History className="h-5.5 w-5.5 text-indigo-600 dark:text-indigo-400" /> Activity Logs (Audit Trail)
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">Strict compliance logging capturing logins, schema modifications, database BREAD builders, and asset removals.</p>
        </div>

        <button
          onClick={handleExportCSV}
          className="flex items-center gap-1.5 px-3 py-1.5 bg-white hover:bg-slate-50 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 rounded-xl text-xs font-bold border border-slate-200 dark:border-slate-750 shadow-sm transition cursor-pointer"
        >
          <FileDown className="h-4 w-4" /> Export CSV Log
        </button>
      </div>

      {/* Filter and Search */}
      <div className="flex items-center gap-2 bg-white dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 px-4 py-2.5 rounded-2xl shadow-sm">
        <Search className="h-4 w-4 text-slate-400 dark:text-slate-500" />
        <input
          type="text"
          placeholder="Filter audit logs by action, administrator email, or descriptors..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="bg-transparent border-none text-xs text-slate-800 dark:text-slate-200 outline-none w-full placeholder-slate-400 dark:placeholder-slate-500 font-medium"
        />
      </div>

      {/* Grid List */}
      <div className="bg-white dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="bg-slate-50/50 dark:bg-slate-950/40 text-slate-500 dark:text-slate-400 font-bold uppercase tracking-wider border-b border-slate-200 dark:border-slate-850">
                <th className="p-3.5 text-[10px]">Action</th>
                <th className="p-3.5 text-[10px]">Administrator</th>
                <th className="p-3.5 text-[10px]">Description</th>
                <th className="p-3.5 text-[10px]">IP Address</th>
                <th className="p-3.5 text-[10px]">User Agent</th>
                <th className="p-3.5 text-[10px]">Timestamp</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60">
              {filteredLogs.length === 0 ? (
                <tr>
                  <td colSpan={6} className="text-center py-24 text-slate-400 dark:text-slate-500 space-y-2">
                    <History className="h-8 w-8 mx-auto animate-pulse" />
                    <p className="text-xs font-semibold">No audit logs matched</p>
                  </td>
                </tr>
              ) : (
                filteredLogs.map((log) => {
                  let badgeClass = "bg-slate-50 dark:bg-slate-950 border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400";
                  if (log.action === 'LOGIN') badgeClass = "bg-blue-50 dark:bg-blue-500/10 border-blue-100 dark:border-blue-500/20 text-blue-600 dark:text-blue-400";
                  if (log.action === 'SCHEMA_CHANGE') badgeClass = "bg-amber-50 dark:bg-amber-500/10 border-amber-100 dark:border-amber-500/20 text-amber-600 dark:text-amber-500";
                  if (log.action === 'BACKUP') badgeClass = "bg-purple-50 dark:bg-purple-500/10 border-purple-100 dark:border-purple-500/20 text-purple-600 dark:text-purple-400";
                  if (log.action === 'CREATE') badgeClass = "bg-emerald-50 dark:bg-emerald-500/10 border-emerald-100 dark:border-emerald-500/20 text-emerald-600 dark:text-emerald-400";
                  if (log.action === 'DELETE') badgeClass = "bg-rose-50 dark:bg-rose-500/10 border-rose-100 dark:border-rose-500/20 text-rose-600 dark:text-rose-400";

                  return (
                    <tr key={log.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/10 text-slate-800 dark:text-slate-200 transition">
                      <td className="p-3.5">
                        <span className={`px-2 py-0.5 rounded text-[8px] font-mono font-bold border uppercase tracking-wider ${badgeClass}`}>
                          {log.action}
                        </span>
                      </td>
                      <td className="p-3.5 text-slate-600 dark:text-slate-300 font-mono text-[10px]">{log.user_email}</td>
                      <td className="p-3.5 text-slate-900 dark:text-slate-100 font-semibold">{log.description}</td>
                      <td className="p-3.5 text-slate-500 font-mono text-[10px]">{log.ip_address}</td>
                      <td className="p-3.5 text-slate-400 dark:text-slate-500 font-mono text-[9px] truncate max-w-40" title={log.user_agent}>
                        {log.user_agent}
                      </td>
                      <td className="p-3.5 text-slate-400 dark:text-slate-500 font-mono text-[10px] whitespace-nowrap">{log.timestamp}</td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
}
