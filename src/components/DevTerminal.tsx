import React, { useState, useRef, useEffect } from 'react';
import { Terminal as TerminalIcon, Play, RefreshCw, AlertCircle } from 'lucide-react';

interface DevTerminalProps {
  onInstalledState: () => void;
  onLogActivity: (action: 'LOGIN' | 'CREATE' | 'UPDATE' | 'DELETE' | 'BACKUP' | 'SCHEMA_CHANGE', description: string) => void;
}

export default function DevTerminal({ onInstalledState, onLogActivity }: DevTerminalProps) {
  const [command, setCommand] = useState('php artisan sjadmin:install');
  const [history, setHistory] = useState<string[]>([
    'Welcome to sjadminpanel SSH Client Terminal v1.2',
    'Simulating connection with: database="alokwebsite2" host="localhost" user="root"',
    'Awaiting administrative commands... Type "help" or run "php artisan sjadmin:install" to bootstrap.',
    ''
  ]);
  const [running, setRunning] = useState(false);
  const terminalEndRef = useRef<HTMLDivElement>(null);

  const commandShortcuts = [
    'php artisan sjadmin:install',
    'php artisan route:list',
    'php artisan sjadmin:make-bread posts',
    'php artisan db:seed --class=SJAdminSeeder'
  ];

  useEffect(() => {
    terminalEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [history]);

  const handleRunCommand = async (cmdToRun: string) => {
    const trimmed = cmdToRun.trim();
    if (!trimmed) return;

    setRunning(true);
    setHistory(prev => [...prev, `$ ${trimmed}`]);

    try {
      const response = await fetch('/api/artisan', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ command: trimmed })
      });

      const data = await response.json();

      if (data.success) {
        // Print stdout lines
        setHistory(prev => [...prev, ...data.stdout, '']);
        
        // If they successfully installed, trigger callback
        if (trimmed.includes('sjadmin:install')) {
          onInstalledState();
          onLogActivity('CREATE', 'Bootstrapped full sjadminpanel packages via Artisan installation terminal command');
        }
      } else {
        setHistory(prev => [...prev, `[Error] Failed to execute: ${data.error || 'Server error'}`, '']);
      }
    } catch (err: any) {
      setHistory(prev => [...prev, `[Error] API connection failure: ${err.message}`, '']);
    } finally {
      setRunning(false);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      handleRunCommand(command);
      setCommand('');
    }
  };

  return (
    <div className="space-y-6">
      
      {/* Tab head */}
      <div className="pb-4 border-b border-slate-800">
        <h2 className="text-xl font-bold text-slate-100 flex items-center gap-2">
          <TerminalIcon className="h-5.5 w-5.5 text-blue-400" /> Interactive SSH / Artisan Console
        </h2>
        <p className="text-xs text-slate-400 mt-0.5">Directly execute package migration scripts, seed DB tables, or compile custom code. Fully integrated with our backend compiler.</p>
      </div>

      {/* Terminal Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        
        {/* Shortcuts / Helpers Panel */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4.5 space-y-4 shadow-sm">
          <h3 className="text-xs font-semibold uppercase text-slate-400 tracking-wider">Command Shortcuts</h3>
          <div className="space-y-2 text-2xs">
            {commandShortcuts.map((sc) => (
              <button
                key={sc}
                onClick={() => {
                  setCommand(sc);
                  handleRunCommand(sc);
                }}
                disabled={running}
                className="w-full flex items-center justify-between p-2.5 bg-slate-950 border border-slate-850 rounded-xl hover:border-slate-850 hover:text-blue-400 transition text-left text-slate-400 font-mono text-[10px] cursor-pointer disabled:opacity-40"
              >
                <span>{sc}</span>
                <Play className="h-3 w-3" />
              </button>
            ))}
          </div>

          <div className="p-3 bg-slate-950 rounded-xl border border-slate-850 flex gap-2 pt-4">
            <AlertCircle className="h-4 w-4 text-blue-400 mt-0.5 flex-shrink-0" />
            <p className="text-[10px] text-slate-400 leading-tight">
              Executing `php artisan sjadmin:install` publishes files, runs database migrations on `alokwebsite2`, and seeds the default admin credentials.
            </p>
          </div>
        </div>

        {/* Command Shell Shell */}
        <div className="lg:col-span-3 bg-slate-950 border border-slate-800 rounded-2xl overflow-hidden flex flex-col h-[400px] shadow-2xl">
          
          {/* Shell Output Viewport */}
          <div className="flex-1 p-5 overflow-y-auto font-mono text-2xs text-slate-300 space-y-1.5 scrollbar-thin">
            {history.map((line, i) => (
              <div
                key={i}
                className={
                  line.startsWith('$') 
                    ? 'text-blue-400 font-bold' 
                    : line.startsWith('[Success]') || line.includes('successfully')
                    ? 'text-emerald-400'
                    : line.startsWith('[Error]')
                    ? 'text-rose-400'
                    : 'text-slate-400'
                }
              >
                {line}
              </div>
            ))}
            <div ref={terminalEndRef} />
          </div>

          {/* Interactive Shell Input Bar */}
          <div className="bg-slate-900 border-t border-slate-800 p-3 flex items-center gap-3">
            <span className="font-mono text-xs font-bold text-blue-400">$</span>
            <input
              type="text"
              value={command}
              onChange={(e) => setCommand(e.target.value)}
              onKeyDown={handleKeyPress}
              disabled={running}
              placeholder="Type command and press Enter (e.g. php artisan help)..."
              className="flex-1 bg-transparent border-none text-xs text-slate-200 font-mono outline-none placeholder-slate-650"
            />
            {running && (
              <RefreshCw className="h-4 w-4 text-blue-400 animate-spin mr-1" />
            )}
          </div>

        </div>

      </div>

    </div>
  );
}
