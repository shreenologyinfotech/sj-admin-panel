import React, { useState } from 'react';
import { Terminal, Database, Shield, Layout, CheckCircle, Play, Server, ArrowRight } from 'lucide-react';

interface InstallerModalProps {
  onInstallComplete: (dbConfig: { host: string; database: string; username: string }) => void;
  isOpen: boolean;
}

export default function InstallerModal({ onInstallComplete, isOpen }: InstallerModalProps) {
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [dbHost, setDbHost] = useState('localhost');
  const [dbName, setDbName] = useState('alokwebsite2');
  const [dbUser, setDbUser] = useState('root');
  const [dbPass, setDbPass] = useState('');
  const [installLogs, setInstallLogs] = useState<string[]>([]);
  const [installing, setInstalling] = useState(false);

  if (!isOpen) return null;

  const handleStartInstall = async () => {
    setStep(3);
    setInstalling(true);
    setInstallLogs([]);

    const steps = [
      { text: '> composer require sj/adminpanel', delay: 400 },
      { text: 'Info: Discovered package: SJ\\AdminPanel\\Providers\\AdminPanelServiceProvider', delay: 800 },
      { text: '> php artisan sjadmin:install', delay: 1200 },
      { text: 'Info: Publishing config/sjadminpanel.php...', delay: 1500 },
      { text: 'Info: Publishing CSS and static assets (public/vendor/sjadmin)...', delay: 1800 },
      { text: 'Info: Publishing blade views (resources/views/vendor/sjadmin)...', delay: 2100 },
      { text: `Info: Establishing Database Connection (mysql://${dbUser}@${dbHost}/${dbName})...`, delay: 2500 },
      { text: 'Success: Connected successfully to the MySQL database!', delay: 2800 },
      { text: 'Info: Executing table migrations...', delay: 3100 },
      { text: 'Migrating: 2026_07_05_000000_create_admin_tables -> Migrated', delay: 3500 },
      { text: 'Info: Seeding default administrator account...', delay: 3800 },
      { text: 'Seeded: admin@example.com (password: password)', delay: 4100 },
      { text: 'Info: Creating storage symlink...', delay: 4400 },
      { text: 'Success: public/storage symlinked to storage/app/public', delay: 4600 },
      { text: '==================================================', delay: 4800 },
      { text: '✓ SJ Admin Panel is successfully installed and active!', delay: 5000 }
    ];

    for (const log of steps) {
      await new Promise((resolve) => setTimeout(resolve, log.delay - (log.delay > 400 ? steps[steps.indexOf(log) - 1].delay : 0)));
      setInstallLogs((prev) => [...prev, log.text]);
    }

    setInstalling(false);
    setTimeout(() => {
      onInstallComplete({ host: dbHost, database: dbName, username: dbUser });
    }, 1500);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/80 backdrop-blur-md p-4">
      <div className="w-full max-w-2xl bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl overflow-hidden text-slate-100 flex flex-col max-h-[90vh]">
        
        {/* Header */}
        <div className="p-6 border-b border-slate-800 bg-slate-950 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-blue-600/20 text-blue-400 rounded-lg border border-blue-500/30">
              <Terminal className="h-6 w-6 animate-pulse" />
            </div>
            <div>
              <h2 className="text-xl font-bold font-sans">SJ Admin Panel Installer</h2>
              <p className="text-xs text-slate-400 font-mono">php artisan sjadmin:install</p>
            </div>
          </div>
          <div className="flex items-center gap-1.5 px-3 py-1 bg-slate-800 rounded-full border border-slate-700">
            <span className="w-2.5 h-2.5 bg-emerald-500 rounded-full animate-ping"></span>
            <span className="text-xs font-mono font-medium text-slate-300">v12.0 (Laravel 12)</span>
          </div>
        </div>

        {/* Content */}
        <div className="p-6 flex-1 overflow-y-auto">
          {step === 1 && (
            <div className="space-y-6">
              <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-2">
                <h3 className="font-semibold text-slate-200">Welcome to sjadminpanel!</h3>
                <p className="text-sm text-slate-400 leading-relaxed">
                  You are about to install and initialize the package environment. This wizard will verify your environmental parameters, configure database tables, seed administrators, and mount the templates.
                </p>
              </div>

              <div className="space-y-3">
                <h4 className="text-sm font-semibold text-slate-300 uppercase tracking-wider">System Prerequisites</h4>
                <div className="grid grid-cols-2 gap-3">
                  <div className="p-3.5 bg-slate-950/60 border border-slate-800 rounded-xl flex items-center gap-3">
                    <CheckCircle className="text-emerald-500 h-5 w-5" />
                    <div>
                      <p className="text-xs text-slate-400">PHP Version</p>
                      <p className="text-sm font-semibold text-slate-200">PHP 8.2+</p>
                    </div>
                  </div>
                  <div className="p-3.5 bg-slate-950/60 border border-slate-800 rounded-xl flex items-center gap-3">
                    <CheckCircle className="text-emerald-500 h-5 w-5" />
                    <div>
                      <p className="text-xs text-slate-400">Framework</p>
                      <p className="text-sm font-semibold text-slate-200">Laravel 12.x</p>
                    </div>
                  </div>
                  <div className="p-3.5 bg-slate-950/60 border border-slate-800 rounded-xl flex items-center gap-3">
                    <CheckCircle className="text-emerald-500 h-5 w-5" />
                    <div>
                      <p className="text-xs text-slate-400">Auth Engine</p>
                      <p className="text-sm font-semibold text-slate-200">Eloquent Guard</p>
                    </div>
                  </div>
                  <div className="p-3.5 bg-slate-950/60 border border-slate-800 rounded-xl flex items-center gap-3">
                    <CheckCircle className="text-emerald-500 h-5 w-5" />
                    <div>
                      <p className="text-xs text-slate-400">UI Architecture</p>
                      <p className="text-sm font-semibold text-slate-200">Axelit Blade Views</p>
                    </div>
                  </div>
                </div>
              </div>

              <button
                onClick={() => setStep(2)}
                className="w-full flex items-center justify-center gap-2 py-3 bg-blue-600 hover:bg-blue-500 text-white font-medium rounded-xl transition shadow-lg shadow-blue-500/20 group"
              >
                Configure Database Connection <ArrowRight className="h-4 w-4 group-hover:translate-x-1 transition" />
              </button>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-5">
              <div className="flex items-center gap-2.5 text-blue-400">
                <Database className="h-5 w-5" />
                <h3 className="font-semibold text-slate-200">Database Connection Configuration</h3>
              </div>
              <p className="text-xs text-slate-400 -mt-2">
                Configure your active connection string. The system will create and format all necessary tables on 'alokwebsite2'.
              </p>

              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-mono text-slate-400 mb-1.5">DB_CONNECTION</label>
                    <input
                      type="text"
                      value="mysql"
                      disabled
                      className="w-full px-3.5 py-2 bg-slate-950 border border-slate-800 rounded-lg text-slate-300 font-mono text-sm opacity-60"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-mono text-slate-400 mb-1.5">DB_HOST</label>
                    <input
                      type="text"
                      value={dbHost}
                      onChange={(e) => setDbHost(e.target.value)}
                      className="w-full px-3.5 py-2 bg-slate-950 border border-slate-800 focus:border-blue-500 focus:outline-none rounded-lg text-slate-200 font-mono text-sm"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-mono text-slate-400 mb-1.5">DB_DATABASE</label>
                    <input
                      type="text"
                      value={dbName}
                      onChange={(e) => setDbName(e.target.value)}
                      className="w-full px-3.5 py-2 bg-slate-950 border border-slate-800 focus:border-blue-500 focus:outline-none rounded-lg text-slate-200 font-mono text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-mono text-slate-400 mb-1.5">DB_USERNAME</label>
                    <input
                      type="text"
                      value={dbUser}
                      onChange={(e) => setDbUser(e.target.value)}
                      className="w-full px-3.5 py-2 bg-slate-950 border border-slate-800 focus:border-blue-500 focus:outline-none rounded-lg text-slate-200 font-mono text-sm"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-mono text-slate-400 mb-1.5">DB_PASSWORD (Leave blank as instructed)</label>
                  <input
                    type="password"
                    value={dbPass}
                    onChange={(e) => setDbPass(e.target.value)}
                    placeholder="blank"
                    className="w-full px-3.5 py-2 bg-slate-950 border border-slate-800 focus:border-blue-500 focus:outline-none rounded-lg text-slate-200 font-mono text-sm"
                  />
                </div>
              </div>

              <div className="bg-slate-950/60 p-3.5 rounded-lg border border-slate-800 flex gap-2.5">
                <Shield className="h-5 w-5 text-amber-500 flex-shrink-0 mt-0.5" />
                <p className="text-xs text-slate-400 leading-relaxed">
                  Notice: Setting credentials correctly will ensure that your published <span className="text-slate-200">config/sjadminpanel.php</span> and environment file match your running host.
                </p>
              </div>

              <div className="flex gap-3">
                <button
                  onClick={() => setStep(1)}
                  className="px-5 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-300 font-medium rounded-xl transition"
                >
                  Back
                </button>
                <button
                  onClick={handleStartInstall}
                  className="flex-1 flex items-center justify-center gap-2 py-2.5 bg-blue-600 hover:bg-blue-500 text-white font-medium rounded-xl transition shadow-lg"
                >
                  <Play className="h-4 w-4" /> Start Installation Process
                </button>
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-sm font-semibold text-slate-300">Installing Laravel Package...</span>
                <span className="text-xs font-mono text-slate-400">
                  {installing ? 'Executing tasks...' : 'Complete'}
                </span>
              </div>

              {/* Progress bar */}
              <div className="w-full bg-slate-950 h-2 rounded-full overflow-hidden border border-slate-800">
                <div
                  className={`h-full bg-blue-500 transition-all duration-300 ${installing ? 'w-4/5 animate-pulse' : 'w-full'}`}
                ></div>
              </div>

              {/* Console log */}
              <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 h-64 overflow-y-auto font-mono text-xs text-slate-300 space-y-1.5 flex flex-col scroll-smooth">
                {installLogs.map((log, index) => (
                  <div
                    key={index}
                    className={
                      log.startsWith('✓') || log.includes('Success:')
                        ? 'text-emerald-400 font-semibold'
                        : log.startsWith('>')
                        ? 'text-blue-400'
                        : 'text-slate-300'
                    }
                  >
                    {log}
                  </div>
                ))}
                {installing && (
                  <div className="flex items-center gap-1 text-slate-500 animate-pulse">
                    <span>■</span>
                    <span className="text-2xs">Running command...</span>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
