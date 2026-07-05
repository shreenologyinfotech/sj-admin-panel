import React, { useState } from 'react';
import { SystemBackup } from '../types';
import { Archive, Plus, Trash2, Download, RefreshCw, CheckCircle, Database } from 'lucide-react';

interface BackupManagerTabProps {
  backups: SystemBackup[];
  onCreateBackup: (backup: SystemBackup) => void;
  onRemoveBackup: (id: string) => void;
  onLogActivity: (action: 'LOGIN' | 'CREATE' | 'UPDATE' | 'DELETE' | 'BACKUP' | 'SCHEMA_CHANGE', description: string) => void;
}

export default function BackupManagerTab({ backups, onCreateBackup, onRemoveBackup, onLogActivity }: BackupManagerTabProps) {
  const [runningBackup, setRunningBackup] = useState(false);
  const [progressMsg, setProgressMsg] = useState('');

  const handleCreateBackup = async () => {
    setRunningBackup(true);
    setProgressMsg('Gathering database schema from alokwebsite2...');
    await new Promise(r => setTimeout(r, 600));

    setProgressMsg('Exporting database records into SQL dumps...');
    await new Promise(r => setTimeout(r, 800));

    setProgressMsg('Compressing storage upload assets...');
    await new Promise(r => setTimeout(r, 600));

    setProgressMsg('Compiling ZIP archive...');
    await new Promise(r => setTimeout(r, 600));

    const dateStr = new Date().toISOString().slice(0, 10).replace(/-/g, '_') + '_' + Math.floor(Math.random() * 9000 + 1000);
    const newBackup: SystemBackup = {
      id: Math.random().toString(36).substring(7),
      file_name: `alokwebsite2_backup_${dateStr}.zip`,
      size: `${(Math.random() * 5 + 1.2).toFixed(2)} MB`,
      timestamp: new Date().toLocaleString()
    };

    onCreateBackup(newBackup);
    onLogActivity('BACKUP', `Successfully generated system backup archive: "${newBackup.file_name}"`);
    setRunningBackup(false);
  };

  return (
    <div className="space-y-6">
      
      {/* Tab head */}
      <div className="flex items-center justify-between pb-4 border-b border-slate-800">
        <div>
          <h2 className="text-xl font-bold text-slate-100 flex items-center gap-2">
            <Archive className="h-5.5 w-5.5 text-blue-400" /> Backup Manager
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">Generate full backups of alokwebsite2 records and storage directories. Schedule recurring backup tasks.</p>
        </div>

        <button
          onClick={handleCreateBackup}
          disabled={runningBackup}
          className="flex items-center gap-2 px-3.5 py-1.5 bg-blue-600 hover:bg-blue-500 disabled:bg-slate-800 disabled:text-slate-600 text-white rounded-xl text-xs font-semibold transition cursor-pointer shadow-md"
        >
          {runningBackup ? <RefreshCw className="h-4 w-4 animate-spin" /> : <Plus className="h-4 w-4" />}
          {runningBackup ? 'Backing up...' : 'Create Backup'}
        </button>
      </div>

      {runningBackup && (
        <div className="bg-slate-900 border border-slate-850 p-4.5 rounded-2xl flex items-center gap-3 animate-pulse">
          <Database className="h-5 w-5 text-blue-400 animate-spin-slow" />
          <div className="space-y-0.5">
            <p className="text-xs font-semibold text-slate-200">Executing background backup process...</p>
            <p className="text-[10px] text-slate-500 font-mono">{progressMsg}</p>
          </div>
        </div>
      )}

      {/* Backups List */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-sm">
        <div className="p-4 bg-slate-950 border-b border-slate-800">
          <h3 className="text-xs font-semibold uppercase text-slate-400 tracking-wider">Storage Archives (storage/app/backups)</h3>
        </div>
        
        {backups.length === 0 ? (
          <div className="text-center py-20 text-slate-500 space-y-2">
            <Archive className="h-8 w-8 mx-auto animate-pulse" />
            <p className="text-xs font-semibold">No backups found</p>
            <p className="text-[10px] text-slate-600">Click "Create Backup" above to bundle the system records and package parameters.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="bg-slate-950/40 text-slate-400 font-medium border-b border-slate-850">
                  <th className="p-3.5">Backup File Name</th>
                  <th className="p-3.5">Archive Size</th>
                  <th className="p-3.5">Date Created</th>
                  <th className="p-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60">
                {backups.map((bak) => (
                  <tr key={bak.id} className="hover:bg-slate-800/10 text-slate-200">
                    <td className="p-3.5 font-mono text-2xs text-slate-300">{bak.file_name}</td>
                    <td className="p-3.5 font-mono text-slate-500">{bak.size}</td>
                    <td className="p-3.5 text-slate-400">{bak.timestamp}</td>
                    <td className="p-3.5 text-right">
                      <div className="flex gap-2 justify-end">
                        <button
                          onClick={() => {
                            const blob = new Blob(['Mock ZIP Content'], { type: 'application/zip' });
                            const url = URL.createObjectURL(blob);
                            const a = document.createElement('a');
                            a.href = url;
                            a.download = bak.file_name;
                            document.body.appendChild(a);
                            a.click();
                            document.body.removeChild(a);
                          }}
                          className="p-1.5 hover:bg-slate-800 rounded text-slate-400 hover:text-slate-200 transition cursor-pointer"
                          title="Download Backup"
                        >
                          <Download className="h-4 w-4" />
                        </button>
                        <button
                          onClick={() => {
                            onRemoveBackup(bak.id);
                            onLogActivity('DELETE', `Deleted backup file: "${bak.file_name}"`);
                          }}
                          className="p-1.5 hover:bg-rose-500/10 text-slate-500 hover:text-rose-400 rounded transition cursor-pointer"
                          title="Delete Backup"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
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
