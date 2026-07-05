import React, { useState } from 'react';
import { packageFiles as initialFiles, CodeFile } from '../data/packageCode';
import { FolderTree, FileCode, Copy, Check, Download, BrainCircuit, Play, Sparkles, Terminal } from 'lucide-react';
import JSZip from 'jszip';

interface FileManagerTabProps {
  onLogActivity: (action: 'LOGIN' | 'CREATE' | 'UPDATE' | 'DELETE' | 'BACKUP' | 'SCHEMA_CHANGE', description: string) => void;
}

export default function FileManagerTab({ onLogActivity }: FileManagerTabProps) {
  const [files, setFiles] = useState<CodeFile[]>(initialFiles);
  const [selectedFilePath, setSelectedFilePath] = useState<string>('composer.json');
  const [copied, setCopied] = useState(false);
  const [successZip, setSuccessZip] = useState(false);

  // Gemini generator states
  const [aiPrompt, setAiPrompt] = useState('');
  const [aiType, setAiType] = useState('Service');
  const [aiName, setAiName] = useState('OrderProcessingService');
  const [generating, setGenerating] = useState(false);
  const [aiLogs, setAiLogs] = useState<string[]>([]);

  const selectedFile = files.find(f => f.path === selectedFilePath) || files[0];

  const handleCopyCode = () => {
    if (!selectedFile) return;
    navigator.clipboard.writeText(selectedFile.code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownloadSingleFile = () => {
    if (!selectedFile) return;
    const blob = new Blob([selectedFile.code], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = selectedFile.name;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  // Compile entire package into ZIP via JSZip
  const handleExportPackageZip = async () => {
    onLogActivity('BACKUP', 'Compiled and exported sjadminpanel package ZIP package');
    setSuccessZip(true);

    const zip = new JSZip();
    // Add all files
    files.forEach((file) => {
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
      setSuccessZip(false);
    }, 3000);
  };

  // Call server-side Gemini API to generate new custom PHP files
  const handleAiGenerate = async () => {
    if (!aiPrompt || !aiName) return;
    setGenerating(true);
    setAiLogs(['[System] Triggering server-side Google GenAI model (gemini-2.5-flash)...', '[System] Preparing Senior Laravel Package prompt...']);

    try {
      const response = await fetch('/api/gemini/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt: aiPrompt,
          type: aiType,
          name: aiName
        })
      });

      const data = await response.json();

      if (data.success) {
        setAiLogs(prev => [
          ...prev,
          `[System] Generated code file path: packages/SJ/AdminPanel/${data.filePath}`,
          `[System] Compilation successful! Injection into active catalog completed.`
        ]);

        const newFile: CodeFile = {
          path: data.filePath,
          name: `${aiName}.php`,
          code: data.code,
          description: data.description
        };

        setFiles(prev => [...prev, newFile]);
        setSelectedFilePath(data.filePath);
        onLogActivity('CREATE', `AI generated package component "${aiName}.php" inside namespace packages/SJ/AdminPanel/src/${aiType}s/`);
      } else {
        setAiLogs(prev => [...prev, `[Error] ${data.error || 'Server error occurred during code generation'}`]);
      }
    } catch (err: any) {
      setAiLogs(prev => [...prev, `[Error] Failed to connect to backend server: ${err.message}`]);
    } finally {
      setGenerating(false);
      setAiPrompt('');
    }
  };

  return (
    <div className="space-y-6 animate-fade-in">
      
      {/* Tab head */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-slate-200 dark:border-slate-800">
        <div>
          <h2 className="text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2 font-display">
            <FolderTree className="h-5.5 w-5.5 text-indigo-600 dark:text-indigo-400" /> Package Code Explorer (IDE)
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">Browse the complete, enterprise-ready source tree of sjadminpanel, copy snippets, or download the full code structure as a ZIP.</p>
        </div>
        <button
          onClick={handleExportPackageZip}
          className={`flex items-center gap-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-bold shadow-md transition cursor-pointer ${successZip ? 'bg-emerald-600 hover:bg-emerald-500' : ''}`}
        >
          {successZip ? <Check className="h-4.5 w-4.5" /> : <Download className="h-4.5 w-4.5" />}
          {successZip ? 'Package Compiled!' : 'Export Laravel Package (ZIP)'}
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        
        {/* Directories Navigation tree */}
        <div className="bg-white dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 space-y-4 shadow-sm h-[480px] flex flex-col">
          <h3 className="text-xs font-bold uppercase text-slate-500 dark:text-slate-400 tracking-widest">File Explorer</h3>
          <div className="flex-1 overflow-y-auto space-y-1 pr-1.5 scrollbar-thin">
            {files.map((file) => {
              const isActive = selectedFilePath === file.path;
              return (
                <button
                  key={file.path}
                  onClick={() => setSelectedFilePath(file.path)}
                  className={`w-full flex items-center gap-2.5 py-1.5 px-3 rounded-xl text-[11px] font-mono font-medium text-left truncate transition cursor-pointer border ${
                    isActive
                      ? 'bg-indigo-50 dark:bg-indigo-600/10 text-indigo-600 dark:text-indigo-400 border-indigo-100 dark:border-indigo-500/15'
                      : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800/40 border-transparent'
                  }`}
                >
                  <FileCode className={`h-4 w-4 flex-shrink-0 ${isActive ? 'text-indigo-600 dark:text-indigo-400' : 'text-slate-400'}`} />
                  <span className="truncate">{file.path}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Real-time Code Editor Panel */}
        <div className="lg:col-span-3 bg-white dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 rounded-2xl flex flex-col h-[480px] overflow-hidden shadow-sm">
          
          {/* Editor Header */}
          <div className="p-3.5 bg-slate-50 dark:bg-slate-950/40 border-b border-slate-200 dark:border-slate-850 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="text-xs font-mono font-bold text-slate-800 dark:text-slate-300">{selectedFile?.path}</span>
            </div>
            
            <div className="flex items-center gap-2">
              <button
                onClick={handleCopyCode}
                className="flex items-center gap-1 text-[10px] bg-white hover:bg-slate-100 dark:bg-slate-850 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-800 rounded px-2.5 py-1 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200 transition cursor-pointer font-bold shadow-2xs"
              >
                {copied ? <Check className="h-3.5 w-3.5 text-emerald-500" /> : <Copy className="h-3.5 w-3.5" />}
                {copied ? 'Copied!' : 'Copy'}
              </button>
              <button
                onClick={handleDownloadSingleFile}
                className="flex items-center gap-1 text-[10px] bg-white hover:bg-slate-100 dark:bg-slate-850 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-800 rounded px-2.5 py-1 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200 transition cursor-pointer font-bold shadow-2xs"
              >
                <Download className="h-3.5 w-3.5" /> Download File
              </button>
            </div>
          </div>

          {/* Code Viewer Viewport */}
          <div className="flex-1 overflow-y-auto p-4 font-mono text-2xs text-slate-300 scrollbar-thin bg-slate-950">
            <pre className="whitespace-pre-wrap select-text leading-relaxed">
              <code>{selectedFile?.code}</code>
            </pre>
          </div>

          {/* Description line */}
          <div className="p-3 bg-slate-50 dark:bg-slate-950 border-t border-slate-200 dark:border-slate-850 text-[10px] text-slate-500 dark:text-slate-400 italic">
            {selectedFile?.description}
          </div>

        </div>

      </div>

      {/* AI Component generator block */}
      <div className="bg-white dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-4 shadow-sm text-slate-800 dark:text-slate-100">
        <div className="flex items-center justify-between">
          <h3 className="text-xs font-bold uppercase text-slate-500 dark:text-slate-400 tracking-widest flex items-center gap-2">
            <BrainCircuit className="h-4.5 w-4.5 text-indigo-600 dark:text-indigo-400" /> AI-Powered Package Generator (php artisan make:sj-module)
          </h3>
          <span className="text-[10px] font-mono text-slate-400 dark:text-slate-500">Google Gemini 2.5 Flash Integration</span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          <div className="space-y-3 text-xs lg:col-span-2">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-slate-500 dark:text-slate-400 mb-1 font-bold">Component Type</label>
                <select
                  value={aiType}
                  onChange={(e) => setAiType(e.target.value)}
                  className="w-full px-3 py-1.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-slate-800 dark:text-slate-200 outline-none cursor-pointer font-bold"
                >
                  <option value="Repository">Repository Class</option>
                  <option value="Service">Service Layer Class</option>
                  <option value="Controller">Controller Class</option>
                  <option value="Model">Eloquent Model</option>
                  <option value="Command">Artisan Command</option>
                  <option value="Policy">Access Policy</option>
                </select>
              </div>
              <div>
                <label className="block text-slate-500 dark:text-slate-400 mb-1 font-bold">Class Name</label>
                <input
                  type="text"
                  value={aiName}
                  onChange={(e) => setAiName(e.target.value)}
                  placeholder="e.g. OrderProcessingService"
                  className="w-full px-3 py-1.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-slate-800 dark:text-slate-200 outline-none focus:border-indigo-500 dark:focus:border-indigo-400 font-mono"
                />
              </div>
            </div>

            <div>
              <label className="block text-slate-500 dark:text-slate-400 mb-1 font-bold">Functional Design Prompt</label>
              <textarea
                value={aiPrompt}
                onChange={(e) => setAiPrompt(e.target.value)}
                placeholder="Describe how the class should behave, e.g. 'Generate a service class that handles order checkout, validates stock levels, and dispatches an OrderPlaced event.'"
                rows={3}
                className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-slate-800 dark:text-slate-200 outline-none focus:border-indigo-500 dark:focus:border-indigo-400 text-xs placeholder-slate-400 dark:placeholder-slate-600 resize-none font-medium"
              />
            </div>

            <button
              onClick={handleAiGenerate}
              disabled={generating || !aiPrompt || !aiName}
              className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-500 disabled:bg-slate-100 dark:disabled:bg-slate-800 disabled:text-slate-400 dark:disabled:text-slate-600 text-white font-bold rounded-xl text-center transition cursor-pointer flex items-center justify-center gap-1.5 shadow-md"
            >
              <Sparkles className="h-4 w-4" /> {generating ? 'Generating PHP code...' : 'Generate and Inject Package File'}
            </button>
          </div>

          {/* AI Output Terminal log */}
          <div className="bg-slate-950 border border-slate-850 rounded-xl p-4 flex flex-col justify-between h-[210px] overflow-hidden shadow-inner">
            <span className="text-[10px] font-mono text-slate-500 flex items-center gap-1"><Terminal className="h-3.5 w-3.5" /> GENERATOR TERMINAL STATUS</span>
            <div className="flex-1 my-2 overflow-y-auto text-[10px] font-mono text-slate-400 space-y-1 pr-1 scrollbar-thin">
              {aiLogs.length === 0 ? (
                <p className="text-slate-600 italic py-10 text-center">Standby. Generator terminal awaiting orders.</p>
              ) : (
                aiLogs.map((log, idx) => (
                  <div key={idx} className={log.startsWith('[Error]') ? 'text-rose-400 font-bold' : log.includes('successful') ? 'text-emerald-400 font-bold' : 'text-slate-400'}>
                    {log}
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>

    </div>
  );
}
