import React, { useState } from 'react';
import { ToggleLeft, Plus, Trash2, Eye, FileCode, CheckCircle, ListPlus, Sparkles } from 'lucide-react';

export default function FormComponentsTab() {
  // Repeater dynamic items
  const [repeaterItems, setRepeaterItems] = useState<{ id: string; key: string; value: string }[]>([
    { id: '1', key: 'og:title', value: 'SJ Admin Panel Packages' },
    { id: '2', key: 'og:image', value: 'https://alokwebsite2.com/meta.jpg' },
  ]);

  // Code editor state
  const [jsonCode, setJsonCode] = useState(`{
  "theme": "dark",
  "rtl": false,
  "sidebar_collapsed": false,
  "allowed_ips": ["127.0.0.1", "192.168.1.1"]
}`);

  // Dynamic tags selection
  const [tags, setTags] = useState<string[]>(['PHP 8.2', 'Laravel 12', 'BREAD', 'SQL']);
  const [newTagInput, setNewTagInput] = useState('');

  // Rich text simulated markdown editor
  const [markdown, setMarkdown] = useState(`### SJ Admin Panel Feature Checklist
* **Strict Types** in PHP 8.2 & Laravel 12
* **Database Manager** connecting to alokwebsite2
* **Drag & Drop** Nested Menu Trees`);

  const handleAddRepeater = () => {
    setRepeaterItems([...repeaterItems, { id: Math.random().toString(36).substring(7), key: '', value: '' }]);
  };

  const handleRemoveRepeater = (id: string) => {
    setRepeaterItems(repeaterItems.filter(item => item.id !== id));
  };

  const handleRepeaterChange = (id: string, field: 'key' | 'value', val: string) => {
    setRepeaterItems(repeaterItems.map(item => item.id === id ? { ...item, [field]: val } : item));
  };

  const handleAddTag = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && newTagInput.trim()) {
      if (!tags.includes(newTagInput.trim())) {
        setTags([...tags, newTagInput.trim()]);
      }
      setNewTagInput('');
    }
  };

  return (
    <div className="space-y-6">
      
      {/* Tab head */}
      <div className="pb-4 border-b border-slate-800">
        <h2 className="text-xl font-bold text-slate-100 flex items-center gap-2">
          <ToggleLeft className="h-5.5 w-5.5 text-blue-400" /> Form Components Playground
        </h2>
        <p className="text-xs text-slate-400 mt-0.5">Browse and test custom components rendered dynamically on BREAD add/edit pages: Editors, repeaters, tags, and JSON blocks.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Left Side: Repeater & Tags */}
        <div className="space-y-6">
          
          {/* Dynamic Repeater */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-4 shadow-sm">
            <div className="flex items-center justify-between border-b border-slate-800 pb-2">
              <h3 className="text-xs font-semibold uppercase text-slate-400 tracking-wider flex items-center gap-2">
                <ListPlus className="h-4 w-4 text-blue-400" /> Dynamic Form Repeater (Meta Tags)
              </h3>
              <button
                onClick={handleAddRepeater}
                className="flex items-center gap-1 text-[10px] bg-blue-600 hover:bg-blue-500 text-white px-2 py-1 rounded-lg font-bold transition cursor-pointer"
              >
                <Plus className="h-3 w-3" /> Add Item
              </button>
            </div>

            <div className="space-y-2.5 max-h-56 overflow-y-auto pr-1">
              {repeaterItems.map((item, idx) => (
                <div key={item.id} className="flex gap-3 text-xs items-center">
                  <span className="text-[10px] font-mono text-slate-500 w-4">#{idx + 1}</span>
                  <input
                    type="text"
                    value={item.key}
                    placeholder="Meta Key (e.g. title)"
                    onChange={(e) => handleRepeaterChange(item.id, 'key', e.target.value)}
                    className="flex-1 px-2.5 py-1.5 bg-slate-950 border border-slate-850 rounded-lg text-slate-200 outline-none focus:border-blue-500 font-mono text-2xs"
                  />
                  <input
                    type="text"
                    value={item.value}
                    placeholder="Meta Value"
                    onChange={(e) => handleRepeaterChange(item.id, 'value', e.target.value)}
                    className="flex-1 px-2.5 py-1.5 bg-slate-950 border border-slate-850 rounded-lg text-slate-200 outline-none focus:border-blue-500 text-2xs"
                  />
                  <button
                    onClick={() => handleRemoveRepeater(item.id)}
                    className="p-1.5 bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 rounded-lg transition cursor-pointer"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Dynamic Tags Input */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-4 shadow-sm">
            <h3 className="text-xs font-semibold uppercase text-slate-400 tracking-wider flex items-center gap-2">
              <Sparkles className="h-4.5 w-4.5 text-blue-400" /> Dynamic Tagging System
            </h3>
            
            <div className="p-3 bg-slate-950 border border-slate-850 rounded-xl flex flex-wrap gap-2 items-center">
              {tags.map(t => (
                <span key={t} className="flex items-center gap-1.5 bg-blue-600/15 border border-blue-500/20 text-blue-400 px-2.5 py-1 rounded-lg text-[10px] font-bold font-mono">
                  {t}
                  <button
                    onClick={() => setTags(tags.filter(tg => tg !== t))}
                    className="hover:text-rose-400 font-bold ml-0.5"
                  >
                    ×
                  </button>
                </span>
              ))}
              <input
                type="text"
                value={newTagInput}
                onChange={(e) => setNewTagInput(e.target.value)}
                onKeyDown={handleAddTag}
                placeholder="Type tag & hit Enter..."
                className="bg-transparent border-none text-2xs text-slate-300 outline-none w-32 placeholder-slate-650"
              />
            </div>
            <p className="text-[10px] text-slate-500 italic">Enter parameters, keywords, or SEO tags dynamically in BREAD listings.</p>
          </div>

        </div>

        {/* Right Side: Markdown and JSON Code Editor */}
        <div className="space-y-6">
          
          {/* Markdown Simulated WYSIWYG */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-4 shadow-sm">
            <h3 className="text-xs font-semibold uppercase text-slate-400 tracking-wider flex items-center gap-2">
              <Eye className="h-4.5 w-4.5 text-blue-400" /> Markdown / Code Editors (Simulated WYSIWYG)
            </h3>
            <div className="grid grid-cols-2 gap-4 h-48">
              <textarea
                value={markdown}
                onChange={(e) => setMarkdown(e.target.value)}
                className="p-3 bg-slate-950 border border-slate-850 rounded-xl text-slate-300 outline-none focus:border-blue-500 text-2xs font-mono h-full resize-none"
              />
              <div className="p-3 bg-slate-950/40 border border-slate-850 rounded-xl text-slate-400 text-2xs overflow-y-auto scrollbar-thin h-full space-y-1">
                <span className="text-[9px] font-bold uppercase text-slate-500 font-mono tracking-wider block">Compiled HTML Output</span>
                <p className="font-sans leading-relaxed whitespace-pre-wrap">{markdown}</p>
              </div>
            </div>
          </div>

          {/* JSON Block Configuration Component */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-4 shadow-sm">
            <h3 className="text-xs font-semibold uppercase text-slate-400 tracking-wider flex items-center gap-2">
              <FileCode className="h-4.5 w-4.5 text-blue-400" /> Advanced JSON Settings Editor
            </h3>
            <div className="h-44">
              <textarea
                value={jsonCode}
                onChange={(e) => setJsonCode(e.target.value)}
                className="w-full h-full p-3 bg-slate-950 border border-slate-850 rounded-xl text-slate-300 focus:border-blue-500 outline-none text-2xs font-mono resize-none"
              />
            </div>
            <div className="flex items-center gap-2 text-[10px] text-emerald-400 bg-emerald-500/10 border border-emerald-500/15 px-3 py-1.5 rounded-xl font-bold font-mono">
              <CheckCircle className="h-4 w-4" /> VALID JSON STRUCTURE
            </div>
          </div>

        </div>

      </div>

    </div>
  );
}
