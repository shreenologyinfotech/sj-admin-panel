import React, { useState, useEffect } from 'react';
import { DatabaseTable, BreadConfig, BreadField } from '../types';
import { Wrench, Plus, Check, Trash2, Eye, Edit2, Play, Code, CheckCircle, ListPlus, ArrowRight } from 'lucide-react';

interface BreadBuilderTabProps {
  tables: DatabaseTable[];
  breadConfigs: BreadConfig[];
  onSaveBread: (config: BreadConfig) => void;
  onLogActivity: (action: 'LOGIN' | 'CREATE' | 'UPDATE' | 'DELETE' | 'BACKUP' | 'SCHEMA_CHANGE', description: string) => void;
}

export default function BreadBuilderTab({ tables, breadConfigs, onSaveBread, onLogActivity }: BreadBuilderTabProps) {
  const [selectedTableName, setSelectedTableName] = useState<string>('');
  const [activeConfig, setActiveConfig] = useState<BreadConfig | null>(null);
  const [generatedCode, setGeneratedCode] = useState<{ model: string; controller: string } | null>(null);
  const [isSuccess, setIsSuccess] = useState(false);

  // Load existing configuration or bootstrap new one
  useEffect(() => {
    if (!selectedTableName) {
      setActiveConfig(null);
      setGeneratedCode(null);
      return;
    }

    const existing = breadConfigs.find(c => c.table_name === selectedTableName);
    if (existing) {
      setActiveConfig(JSON.parse(JSON.stringify(existing))); // Deep copy
    } else {
      // Bootstrap new
      const table = tables.find(t => t.name === selectedTableName);
      if (table) {
        const modelName = table.name.charAt(0).toUpperCase() + table.name.slice(1).replace(/s$/, '');
        const fields: BreadField[] = table.columns.map((col, index) => ({
          field: col.name,
          type: col.name === 'id' ? 'number' : col.type === 'boolean' ? 'switch' : col.type === 'json' ? 'json' : 'text',
          display_name: col.name.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase()),
          required: !col.nullable,
          nullable: col.nullable,
          validation_rules: col.name === 'id' ? 'required|integer' : col.nullable ? 'nullable' : 'required',
          default_value: col.default || '',
          browse: col.name !== 'id' && col.name !== 'password',
          read: true,
          edit: col.name !== 'id',
          add: col.name !== 'id',
          order: index,
          options: {}
        }));

        setActiveConfig({
          id: Math.random().toString(36).substring(7),
          table_name: table.name,
          slug: table.name.replace(/_/g, '-'),
          model_name: modelName,
          display_name_singular: modelName,
          display_name_plural: table.name.toUpperCase(),
          icon: 'lucide-react/Database',
          fields,
          controller_name: `SJ\\\\AdminPanel\\\\Controllers\\\\${modelName}Controller`,
          policy_name: `SJ\\\\AdminPanel\\\\Policies\\\\${modelName}Policy`,
        });
      }
    }
    setGeneratedCode(null);
  }, [selectedTableName, tables, breadConfigs]);

  const handleFieldChange = (fieldIndex: number, key: keyof BreadField, value: any) => {
    if (!activeConfig) return;
    const updatedFields = [...activeConfig.fields];
    updatedFields[fieldIndex] = {
      ...updatedFields[fieldIndex],
      [key]: value
    };
    setActiveConfig({
      ...activeConfig,
      fields: updatedFields
    });
  };

  const handleSave = () => {
    if (!activeConfig) return;

    onSaveBread(activeConfig);
    onLogActivity('UPDATE', `Updated BREAD schema configuration for table "${activeConfig.table_name}"`);
    setIsSuccess(true);

    // Dynamic generation of perfect PHP codes based on options configured
    const modelNamespace = `SJ\\AdminPanel\\Models`;
    const controllerNamespace = `SJ\\AdminPanel\\Http\\Controllers`;

    const modelCode = `<?php

declare(strict_types=1);

namespace ${modelNamespace};

use Illuminate\\Database\\Eloquent\\Model;
use Illuminate\\Database\\Eloquent\\SoftDeletes;

class ${activeConfig.model_name} extends Model
{
    ${activeConfig.fields.some(f => f.field === 'deleted_at') ? 'use SoftDeletes;' : ''}

    protected $table = '${activeConfig.table_name}';

    protected $fillable = [
        ${activeConfig.fields.filter(f => f.add || f.edit).map(f => `'${f.field}'`).join(',\n        ')}
    ];

    protected $casts = [
        ${activeConfig.fields.filter(f => f.type === 'switch' || f.type === 'json').map(f => `'${f.field}' => '${f.type === 'switch' ? 'boolean' : 'array'}'`).join(',\n        ')}
    ];
}`;

    const controllerCode = `<?php

declare(strict_types=1);

namespace ${controllerNamespace};

use Illuminate\\Http\\Request;
use ${modelNamespace}\\${activeConfig.model_name};
use SJ\\AdminPanel\\Repositories\\${activeConfig.model_name}Repository;

class ${activeConfig.model_name}Controller extends Controller
{
    protected ${activeConfig.model_name}Repository $repository;

    public function __construct(${activeConfig.model_name}Repository $repository)
    {
        $this->repository = $repository;
    }

    public function browse(Request $request)
    {
        $this->authorize('viewAny', ${activeConfig.model_name}::class);
        $records = $this->repository->paginate(15);
        
        return view('sjadmin::bread.browse', compact('records'));
    }

    public function read($id)
    {
        $record = $this->repository->find($id);
        $this->authorize('view', $record);
        
        return view('sjadmin::bread.read', compact('record'));
    }

    public function edit($id)
    {
        $record = $this->repository->find($id);
        $this->authorize('update', $record);
        
        return view('sjadmin::bread.edit-add', compact('record'));
    }

    public function update(Request $request, $id)
    {
        $rules = [
            ${activeConfig.fields.filter(f => f.validation_rules).map(f => `'${f.field}' => '${f.validation_rules}'`).join(',\n            ')}
        ];
        
        $request->validate($rules);
        $this->repository->update($id, $request->all());
        
        return redirect()->route('sjadmin.${activeConfig.slug}.browse');
    }
}`;

    setGeneratedCode({
      model: modelCode,
      controller: controllerCode
    });

    setTimeout(() => {
      setIsSuccess(false);
    }, 3000);
  };

  return (
    <div className="space-y-6">
      
      {/* Tab intro */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-slate-200 dark:border-slate-800">
        <div>
          <h2 className="text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2 font-display">
            <Wrench className="h-5.5 w-5.5 text-indigo-600 dark:text-indigo-400" /> BREAD Builder
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">Define CRUD visibilities, validations, relations, and generate complete code scaffolds.</p>
        </div>
        <div className="flex items-center gap-3">
          <label className="text-xs text-slate-500 dark:text-slate-400 font-bold">Select Database Table:</label>
          <select
            value={selectedTableName}
            onChange={(e) => setSelectedTableName(e.target.value)}
            className="px-3.5 py-1.5 bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-slate-800 dark:text-slate-200 outline-none focus:border-indigo-500 dark:focus:border-indigo-400 font-mono text-xs cursor-pointer rounded-xl shadow-sm"
          >
            <option value="">-- Choose active table --</option>
            {tables.map(t => (
              <option key={t.name} value={t.name}>{t.name} ({t.rowCount} rows)</option>
            ))}
          </select>
        </div>
      </div>

      {activeConfig ? (
        <div className="space-y-6 animate-fade-in">
          
          {/* Config Parameters Box */}
          <div className="bg-white dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-4 shadow-sm text-slate-800 dark:text-slate-100">
            <h3 className="text-xs font-bold uppercase text-slate-500 dark:text-slate-400 tracking-widest">BREAD Entity Catalog</h3>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4 text-xs font-medium">
              <div>
                <label className="block text-slate-500 dark:text-slate-400 mb-1 font-semibold">Model Class Name</label>
                <input
                  type="text"
                  value={activeConfig.model_name}
                  onChange={(e) => setActiveConfig({ ...activeConfig, model_name: e.target.value })}
                  className="w-full px-3 py-1.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-slate-800 dark:text-slate-200 font-mono outline-none focus:border-indigo-500 dark:focus:border-indigo-400"
                />
              </div>
              <div>
                <label className="block text-slate-500 dark:text-slate-400 mb-1 font-semibold">Singular Label</label>
                <input
                  type="text"
                  value={activeConfig.display_name_singular}
                  onChange={(e) => setActiveConfig({ ...activeConfig, display_name_singular: e.target.value })}
                  className="w-full px-3 py-1.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-slate-800 dark:text-slate-200 outline-none focus:border-indigo-500 dark:focus:border-indigo-400"
                />
              </div>
              <div>
                <label className="block text-slate-500 dark:text-slate-400 mb-1 font-semibold">URL Slug</label>
                <input
                  type="text"
                  value={activeConfig.slug}
                  onChange={(e) => setActiveConfig({ ...activeConfig, slug: e.target.value })}
                  className="w-full px-3 py-1.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-slate-800 dark:text-slate-200 font-mono outline-none focus:border-indigo-500 dark:focus:border-indigo-400"
                />
              </div>
              <div>
                <label className="block text-slate-500 dark:text-slate-400 mb-1 font-semibold">Controller Name</label>
                <input
                  type="text"
                  value={activeConfig.controller_name}
                  onChange={(e) => setActiveConfig({ ...activeConfig, controller_name: e.target.value })}
                  className="w-full px-3 py-1.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-slate-700 dark:text-slate-300 font-mono outline-none focus:border-indigo-500 dark:focus:border-indigo-400"
                />
              </div>
            </div>
          </div>

          {/* Fields configuration list */}
          <div className="bg-white dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden shadow-sm">
            <div className="p-4 bg-slate-50/50 dark:bg-slate-950/40 border-b border-slate-200 dark:border-slate-800">
              <h3 className="text-xs font-bold uppercase text-slate-500 dark:text-slate-400 tracking-widest">BREAD Fields Configuration</h3>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="bg-slate-50/30 dark:bg-slate-950/40 text-slate-500 dark:text-slate-400 font-bold uppercase border-b border-slate-200 dark:border-slate-850">
                    <th className="p-3.5 text-[10px]">Field</th>
                    <th className="p-3.5 text-[10px]">Display Name</th>
                    <th className="p-3.5 text-[10px]">Input Component</th>
                    <th className="p-3.5 text-[10px]">Validation Rules</th>
                    <th className="p-3.5 text-center text-[10px]">Browse</th>
                    <th className="p-3.5 text-center text-[10px]">Read</th>
                    <th className="p-3.5 text-center text-[10px]">Edit</th>
                    <th className="p-3.5 text-center text-[10px]">Add</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {activeConfig.fields.map((field, idx) => (
                    <tr key={field.field} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/20 text-slate-800 dark:text-slate-200 transition">
                      <td className="p-3.5 font-mono font-medium text-slate-600 dark:text-slate-300 text-2xs">{field.field}</td>
                      <td className="p-3.5">
                        <input
                          type="text"
                          value={field.display_name}
                          onChange={(e) => handleFieldChange(idx, 'display_name', e.target.value)}
                          className="px-2 py-1 bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 focus:border-indigo-500 focus:outline-none rounded text-slate-800 dark:text-slate-200 text-2xs w-full font-medium"
                        />
                      </td>
                      <td className="p-3.5">
                        <select
                          value={field.type}
                          onChange={(e) => handleFieldChange(idx, 'type', e.target.value as any)}
                          className="px-2 py-1 bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 focus:border-indigo-500 focus:outline-none rounded text-slate-800 dark:text-slate-200 text-2xs outline-none cursor-pointer font-medium"
                        >
                          <option value="text">Text Input</option>
                          <option value="number">Numeric</option>
                          <option value="textarea">Textarea</option>
                          <option value="editor">Rich Text Editor</option>
                          <option value="select">Dropdown Select</option>
                          <option value="switch">Switch/Toggle</option>
                          <option value="image">Image Picker</option>
                          <option value="json">JSON Field</option>
                        </select>
                      </td>
                      <td className="p-3.5">
                        <input
                          type="text"
                          value={field.validation_rules}
                          onChange={(e) => handleFieldChange(idx, 'validation_rules', e.target.value)}
                          placeholder="e.g. required|min:3"
                          className="px-2 py-1 bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 focus:border-indigo-500 focus:outline-none rounded text-slate-700 dark:text-slate-300 font-mono text-2xs w-full font-medium"
                        />
                      </td>
                      <td className="p-3.5 text-center">
                        <input
                          type="checkbox"
                          checked={field.browse}
                          onChange={(e) => handleFieldChange(idx, 'browse', e.target.checked)}
                          className="rounded text-indigo-600 focus:ring-0 bg-white dark:bg-slate-950 border-slate-300 dark:border-slate-800 cursor-pointer"
                        />
                      </td>
                      <td className="p-3.5 text-center">
                        <input
                          type="checkbox"
                          checked={field.read}
                          onChange={(e) => handleFieldChange(idx, 'read', e.target.checked)}
                          className="rounded text-indigo-600 focus:ring-0 bg-white dark:bg-slate-950 border-slate-300 dark:border-slate-800 cursor-pointer"
                        />
                      </td>
                      <td className="p-3.5 text-center">
                        <input
                          type="checkbox"
                          checked={field.edit}
                          onChange={(e) => handleFieldChange(idx, 'edit', e.target.checked)}
                          className="rounded text-indigo-600 focus:ring-0 bg-white dark:bg-slate-950 border-slate-300 dark:border-slate-800 cursor-pointer"
                        />
                      </td>
                      <td className="p-3.5 text-center">
                        <input
                          type="checkbox"
                          checked={field.add}
                          onChange={(e) => handleFieldChange(idx, 'add', e.target.checked)}
                          className="rounded text-indigo-600 focus:ring-0 bg-white dark:bg-slate-950 border-slate-300 dark:border-slate-800 cursor-pointer"
                        />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Footer Action Bar */}
          <div className="flex gap-3 justify-end items-center">
            {isSuccess && (
              <span className="text-emerald-600 dark:text-emerald-400 text-xs font-semibold flex items-center gap-1 animate-pulse">
                <CheckCircle className="h-4.5 w-4.5" /> BREAD Saved! Code compiled below.
              </span>
            )}
            <button
              onClick={handleSave}
              className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs rounded-xl shadow-md transition cursor-pointer"
            >
              Generate BREAD Controller & Model
            </button>
          </div>

          {/* Generated Code side-by-side section */}
          {generatedCode && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 animate-slide-up">
              
              {/* Model Output code */}
              <div className="bg-slate-950 border border-slate-800 rounded-2xl overflow-hidden flex flex-col h-96 shadow-lg">
                <div className="p-3 bg-slate-900 border-b border-slate-850 flex items-center justify-between">
                  <span className="text-[10px] font-bold text-slate-400 font-mono select-all">packages/SJ/AdminPanel/src/Models/{activeConfig.model_name}.php</span>
                  <div className="flex items-center gap-1 text-[9px] bg-indigo-500/10 text-indigo-400 px-2 py-0.5 rounded border border-indigo-500/20 font-mono font-bold uppercase">
                    <Code className="h-3 w-3" /> Model Code
                  </div>
                </div>
                <pre className="flex-1 p-4 overflow-y-auto text-[10px] font-mono text-slate-300 scrollbar-thin">
                  <code>{generatedCode.model}</code>
                </pre>
              </div>

              {/* Controller Output code */}
              <div className="bg-slate-950 border border-slate-800 rounded-2xl overflow-hidden flex flex-col h-96 shadow-lg">
                <div className="p-3 bg-slate-900 border-b border-slate-850 flex items-center justify-between">
                  <span className="text-[10px] font-bold text-slate-400 font-mono select-all">packages/SJ/AdminPanel/src/Http/Controllers/{activeConfig.model_name}Controller.php</span>
                  <div className="flex items-center gap-1 text-[9px] bg-emerald-500/10 text-emerald-400 px-2 py-0.5 rounded border border-emerald-500/20 font-mono font-bold uppercase">
                    <Code className="h-3 w-3" /> Controller Code
                  </div>
                </div>
                <pre className="flex-1 p-4 overflow-y-auto text-[10px] font-mono text-slate-300 scrollbar-thin">
                  <code>{generatedCode.controller}</code>
                </pre>
              </div>

            </div>
          )}

        </div>
      ) : (
        <div className="p-16 text-center border-2 border-dashed border-slate-200 dark:border-slate-800 rounded-2xl bg-white dark:bg-slate-900/20 space-y-3 shadow-sm">
          <Wrench className="h-10 w-10 text-slate-400 dark:text-slate-600 mx-auto animate-pulse" />
          <h4 className="font-semibold text-slate-700 dark:text-slate-300 text-sm font-display">No table selected</h4>
          <p className="text-xs text-slate-400 dark:text-slate-500 max-w-sm mx-auto leading-relaxed font-medium">
            Please choose an active database table from the dropdown above to design the visual and functional fields for your BREAD layout.
          </p>
        </div>
      )}

    </div>
  );
}
