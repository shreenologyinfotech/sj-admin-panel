import React, { useState } from 'react';
import { DatabaseTable, DatabaseColumn } from '../types';
import { Database, Plus, Trash2, CheckCircle, Code, HelpCircle, AlertTriangle } from 'lucide-react';

interface DatabaseTabProps {
  tables: DatabaseTable[];
  onCreateTable: (table: DatabaseTable) => void;
  onLogActivity: (action: 'LOGIN' | 'CREATE' | 'UPDATE' | 'DELETE' | 'BACKUP' | 'SCHEMA_CHANGE', description: string) => void;
}

export default function DatabaseTab({ tables, onCreateTable, onLogActivity }: DatabaseTabProps) {
  const [showCreator, setShowCreator] = useState(false);
  const [newTableName, setNewTableName] = useState('');
  const [columns, setColumns] = useState<DatabaseColumn[]>([
    { name: 'id', type: 'bigInteger', nullable: false, autoIncrement: true, isPrimaryKey: true },
    { name: 'created_at', type: 'timestamp', nullable: true },
    { name: 'updated_at', type: 'timestamp', nullable: true }
  ]);
  const [generatedMigration, setGeneratedMigration] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState(false);

  const columnTypes: DatabaseColumn['type'][] = [
    'integer', 'bigInteger', 'string', 'text', 'boolean', 'decimal', 'timestamp', 'json'
  ];

  const handleAddColumn = () => {
    setColumns([
      ...columns,
      { name: `column_${columns.length + 1}`, type: 'string', nullable: true }
    ]);
  };

  const handleColumnChange = (index: number, field: keyof DatabaseColumn, value: any) => {
    const updated = [...columns];
    updated[index] = {
      ...updated[index],
      [field]: value
    };
    setColumns(updated);
  };

  const handleRemoveColumn = (index: number) => {
    if (columns[index].name === 'id') return; // protect PK
    setColumns(columns.filter((_, i) => i !== index));
  };

  const handleCreateTable = () => {
    if (!newTableName) return;

    const formattedTableName = newTableName.trim().toLowerCase().replace(/\s+/g, '_');
    
    const newTable: DatabaseTable = {
      name: formattedTableName,
      columns: [...columns],
      rowCount: 0
    };

    onCreateTable(newTable);
    onLogActivity('SCHEMA_CHANGE', `Created new database schema table "${formattedTableName}" in "alokwebsite2"`);
    setSuccessMsg(true);

    // Generate Laravel migration code
    const datePrefix = new Date().toISOString().slice(0, 10).replace(/-/g, '_') + '_000000';
    const migrationClassName = `Create${formattedTableName.split('_').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join('')}Table`;

    const migrationCode = `<?php

declare(strict_types=1);

use Illuminate\\Database\\Migrations\\Migration;
use Illuminate\\Database\\Schema\\Blueprint;
use Illuminate\\Support\\Facades\\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::create('${formattedTableName}', function (Blueprint $table) {
            ${columns.map(col => {
              if (col.isPrimaryKey) {
                return `$table->id();`;
              }
              if (col.name === 'created_at' || col.name === 'updated_at') {
                return null;
              }
              
              let chain = `$table->${col.type}('${col.name}')`;
              if (col.nullable) chain += '->nullable()';
              if (col.default) chain += `->default('${col.default}')`;
              return chain + ';';
            }).filter(Boolean).join('\n            ')}
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('${formattedTableName}');
    }
};`;

    setGeneratedMigration(migrationCode);
    setTimeout(() => {
      setSuccessMsg(false);
    }, 3000);

    // Reset creator fields
    setNewTableName('');
    setColumns([
      { name: 'id', type: 'bigInteger', nullable: false, autoIncrement: true, isPrimaryKey: true },
      { name: 'created_at', type: 'timestamp', nullable: true },
      { name: 'updated_at', type: 'timestamp', nullable: true }
    ]);
  };

  return (
    <div className="space-y-6">
      
      {/* Header bar */}
      <div className="flex items-center justify-between pb-4 border-b border-slate-200 dark:border-slate-800">
        <div>
          <h2 className="text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2 font-display">
            <Database className="h-5.5 w-5.5 text-indigo-600 dark:text-indigo-400" /> Database Manager
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">Browse active schemas in alokwebsite2, add new tables, and generate standard Laravel migration packages.</p>
        </div>
        <button
          onClick={() => {
            setShowCreator(!showCreator);
            setGeneratedMigration(null);
          }}
          className="flex items-center gap-2 px-3.5 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-bold transition shadow-sm cursor-pointer"
        >
          <Plus className="h-4 w-4" /> {showCreator ? 'View Tables List' : 'Design New Table'}
        </button>
      </div>

      {!showCreator ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 animate-fade-in">
          {tables.map((table) => (
            <div key={table.name} className="bg-white dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden hover:border-slate-300 dark:hover:border-slate-700 hover:translate-y-[-2px] transition-all duration-200 flex flex-col justify-between shadow-sm">
              <div className="p-4 border-b border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/40">
                <div className="flex items-center justify-between">
                  <h3 className="font-mono text-xs font-bold text-slate-800 dark:text-slate-200">{table.name}</h3>
                  <span className="text-[10px] bg-indigo-50 dark:bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 px-2 py-0.5 rounded-full border border-indigo-100 dark:border-indigo-500/20 font-bold">
                    {table.rowCount} rows
                  </span>
                </div>
              </div>
              <div className="p-4 flex-1 space-y-2 max-h-48 overflow-y-auto scrollbar-thin">
                <p className="text-[9px] text-slate-400 dark:text-slate-500 font-bold uppercase tracking-widest">Columns</p>
                <div className="space-y-1">
                  {table.columns.map((col) => (
                    <div key={col.name} className="flex justify-between text-2xs font-mono">
                      <span className="text-slate-600 dark:text-slate-300 font-medium">
                        {col.name} {col.isPrimaryKey && <span className="text-rose-600 dark:text-rose-400 text-[8px] font-bold border border-rose-100 dark:border-rose-500/20 px-0.5 rounded ml-1 bg-rose-50 dark:bg-rose-500/10">PK</span>}
                      </span>
                      <span className="text-slate-400 dark:text-slate-500">{col.type} {col.nullable ? '?' : ''}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 animate-slide-up">
          
          {/* Table Schema Designer Pane */}
          <div className="lg:col-span-2 bg-white dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-5 flex flex-col shadow-sm">
            <h3 className="text-xs font-bold uppercase text-slate-500 dark:text-slate-400 tracking-widest">Table Configuration</h3>
            
            <div className="space-y-3">
              <div>
                <label className="block text-slate-600 dark:text-slate-400 text-xs mb-1.5 font-semibold">Table Name (plural format recommended, e.g. orders)</label>
                <input
                  type="text"
                  value={newTableName}
                  onChange={(e) => setNewTableName(e.target.value)}
                  placeholder="e.g. transactions"
                  className="w-full px-3.5 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-slate-800 dark:text-slate-200 font-mono outline-none focus:border-indigo-500 dark:focus:border-indigo-400 text-xs"
                />
              </div>
            </div>

            <div className="space-y-3 flex-1">
              <div className="flex items-center justify-between pb-2 border-b border-slate-100 dark:border-slate-800">
                <span className="text-xs font-bold text-slate-700 dark:text-slate-300">Columns Mapping</span>
                <button
                  onClick={handleAddColumn}
                  className="flex items-center gap-1 text-[10px] font-bold text-indigo-600 dark:text-indigo-400 hover:underline transition cursor-pointer"
                >
                  <Plus className="h-3.5 w-3.5" /> Add New Column
                </button>
              </div>

              <div className="space-y-2 max-h-80 overflow-y-auto pr-1 scrollbar-thin">
                {columns.map((col, idx) => (
                  <div key={idx} className="flex items-center gap-3.5 bg-slate-50 dark:bg-slate-950 p-2.5 rounded-xl border border-slate-200/60 dark:border-slate-850 text-2xs">
                    <div className="flex-1">
                      <label className="block text-slate-400 dark:text-slate-500 text-[10px] mb-1 font-mono font-semibold">Column Name</label>
                      <input
                        type="text"
                        value={col.name}
                        onChange={(e) => handleColumnChange(idx, 'name', e.target.value)}
                        disabled={col.isPrimaryKey || col.name === 'created_at' || col.name === 'updated_at'}
                        className="w-full px-2 py-1 bg-white dark:bg-slate-900 border border-slate-250 dark:border-slate-800 rounded text-slate-800 dark:text-slate-200 font-mono outline-none focus:border-indigo-500 dark:focus:border-indigo-400 disabled:opacity-60"
                      />
                    </div>
                    <div className="w-28">
                      <label className="block text-slate-400 dark:text-slate-500 text-[10px] mb-1 font-mono font-semibold">Data Type</label>
                      <select
                        value={col.type}
                        onChange={(e) => handleColumnChange(idx, 'type', e.target.value)}
                        disabled={col.isPrimaryKey || col.name === 'created_at' || col.name === 'updated_at'}
                        className="w-full px-2 py-1 bg-white dark:bg-slate-900 border border-slate-250 dark:border-slate-800 rounded text-slate-800 dark:text-slate-200 outline-none focus:border-indigo-500 dark:focus:border-indigo-400 disabled:opacity-60 cursor-pointer"
                      >
                        {columnTypes.map(t => (
                          <option key={t} value={t}>{t}</option>
                        ))}
                      </select>
                    </div>
                    <div className="flex flex-col items-center mt-3.5">
                      <label className="text-slate-400 dark:text-slate-500 text-[9px] mb-0.5 font-mono font-semibold">Null</label>
                      <input
                        type="checkbox"
                        checked={col.nullable}
                        onChange={(e) => handleColumnChange(idx, 'nullable', e.target.checked)}
                        disabled={col.isPrimaryKey || col.name === 'created_at' || col.name === 'updated_at'}
                        className="rounded text-indigo-600 focus:ring-0 bg-white dark:bg-slate-900 border-slate-300 dark:border-slate-800 cursor-pointer"
                      />
                    </div>
                    {!col.isPrimaryKey && col.name !== 'created_at' && col.name !== 'updated_at' && (
                      <button
                        onClick={() => handleRemoveColumn(idx)}
                        className="p-1.5 hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-500/10 dark:hover:text-rose-400 text-slate-400 rounded mt-3.5 transition cursor-pointer"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>

            <div className="flex gap-3 justify-end items-center border-t border-slate-100 dark:border-slate-800 pt-4">
              {successMsg && (
                <span className="text-emerald-600 dark:text-emerald-400 text-xs font-semibold flex items-center gap-1 animate-pulse">
                  <CheckCircle className="h-4 w-4" /> Database Table generated!
                </span>
              )}
              <button
                onClick={handleCreateTable}
                className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs rounded-xl shadow-md transition cursor-pointer"
              >
                Compile and Publish Migration
              </button>
            </div>
          </div>

          {/* Generated Migration Code Pane */}
          <div className="bg-white dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-4 flex flex-col justify-between h-[450px] shadow-sm">
            <div>
              <h3 className="text-xs font-bold uppercase text-slate-500 dark:text-slate-400 tracking-widest flex items-center gap-2">
                <Code className="h-4 w-4 text-indigo-600 dark:text-indigo-400" /> Generated Migration Script
              </h3>
              <p className="text-[10px] text-slate-500 dark:text-slate-400 mt-1">Laravel migration script compiled using schema configuration details.</p>
            </div>
            
            {generatedMigration ? (
              <div className="bg-slate-950 p-4 rounded-xl border border-slate-850 flex-1 overflow-y-auto mb-2 font-mono text-[10px] text-slate-300 scrollbar-thin">
                <pre><code>{generatedMigration}</code></pre>
              </div>
            ) : (
              <div className="flex-1 flex flex-col items-center justify-center border border-dashed border-slate-200 dark:border-slate-800 rounded-xl bg-slate-50 dark:bg-slate-950/20 text-center p-4">
                <HelpCircle className="h-8 w-8 text-slate-400 dark:text-slate-600 mb-1.5 animate-pulse" />
                <p className="text-xs text-slate-600 dark:text-slate-400 font-semibold">No migration compiled</p>
                <p className="text-[10px] text-slate-400 dark:text-slate-500 max-w-2xs mx-auto mt-0.5">Please populate the table parameters and columns map and click Compile Table.</p>
              </div>
            )}

            <div className="p-3 bg-slate-50 dark:bg-slate-950 rounded-xl border border-slate-200 dark:border-slate-800 flex gap-2">
              <AlertTriangle className="h-4.5 w-4.5 text-indigo-600 dark:text-indigo-400 mt-0.5 flex-shrink-0" />
              <p className="text-[10px] text-slate-500 dark:text-slate-400 leading-tight">
                SJ Admin Panel automatically parses the generated database schema indexes to bootstrap relational associations inside BREAD fields.
              </p>
            </div>
          </div>

        </div>
      )}

    </div>
  );
}
