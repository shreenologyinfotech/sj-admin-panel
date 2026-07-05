import React, { useState } from 'react';
import { SettingItem } from '../types';
import { Sliders, CheckCircle, Plus, Info, Globe, Mail, Eye, Shield, Save } from 'lucide-react';

interface SettingsManagerTabProps {
  settings: SettingItem[];
  onSaveSetting: (id: string, value: string) => void;
  onAddSetting: (item: SettingItem) => void;
  onLogActivity: (action: 'LOGIN' | 'CREATE' | 'UPDATE' | 'DELETE' | 'BACKUP' | 'SCHEMA_CHANGE', description: string) => void;
}

export default function SettingsManagerTab({ settings, onSaveSetting, onAddSetting, onLogActivity }: SettingsManagerTabProps) {
  const [activeGroup, setActiveGroup] = useState<SettingItem['group']>('Site');
  const [success, setSuccess] = useState(false);
  const [showAdder, setShowAdder] = useState(false);

  // New setting fields
  const [newKey, setNewKey] = useState('');
  const [newDisplayName, setNewDisplayName] = useState('');
  const [newValue, setNewValue] = useState('');
  const [newType, setNewType] = useState<SettingItem['type']>('text');
  const [newGroup, setNewGroup] = useState<SettingItem['group']>('Site');

  const groups: SettingItem['group'][] = ['Site', 'Mail', 'SEO', 'Social', 'Analytics'];

  const filteredSettings = settings.filter(s => s.group === activeGroup);

  const handleUpdateSetting = (id: string, value: string, keyName: string) => {
    onSaveSetting(id, value);
    onLogActivity('UPDATE', `Updated configuration setting key "${keyName}" value`);
  };

  const handleSaveAll = () => {
    setSuccess(true);
    onLogActivity('UPDATE', `Committed bulk configurations updates for group "${activeGroup}" settings.`);
    setTimeout(() => {
      setSuccess(false);
    }, 3000);
  };

  const handleAddSetting = () => {
    if (!newKey || !newDisplayName) return;

    const formattedKey = `${newGroup.toLowerCase()}.${newKey.trim().toLowerCase().replace(/\s+/g, '_')}`;

    const newItem: SettingItem = {
      id: Math.random().toString(36).substring(7),
      key: formattedKey,
      display_name: newDisplayName,
      value: newValue,
      type: newType,
      group: newGroup
    };

    onAddSetting(newItem);
    onLogActivity('CREATE', `Registered custom configuration parameter "${formattedKey}"`);
    
    // Reset fields
    setNewKey('');
    setNewDisplayName('');
    setNewValue('');
    setNewType('text');
    setShowAdder(false);
  };

  return (
    <div className="space-y-6 animate-fade-in">
      
      {/* Tab head */}
      <div className="flex items-center justify-between pb-4 border-b border-slate-800">
        <div>
          <h2 className="text-xl font-bold text-slate-100 flex items-center gap-2">
            <Sliders className="h-5.5 w-5.5 text-blue-400" /> Settings Manager
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">Control global site values, SMTP parameters, SEO metadata, and tracker IDs. Organized beautifully in tabbed groups.</p>
        </div>
        <button
          onClick={() => setShowAdder(!showAdder)}
          className="flex items-center gap-2 px-3.5 py-1.5 bg-blue-600 hover:bg-blue-500 text-white rounded-xl text-xs font-semibold transition cursor-pointer"
        >
          <Plus className="h-4 w-4" /> Add Config Key
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        
        {/* Navigation panel */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 space-y-4 shadow-sm h-[400px]">
          <h3 className="text-xs font-semibold uppercase text-slate-400 tracking-wider">Settings Groups</h3>
          <div className="space-y-1">
            {groups.map((group) => (
              <button
                key={group}
                onClick={() => {
                  setActiveGroup(group);
                  setShowAdder(false);
                }}
                className={`w-full flex items-center gap-3.5 py-2 px-3.5 rounded-xl text-xs font-medium transition cursor-pointer ${
                  activeGroup === group && !showAdder
                    ? 'bg-blue-600/10 text-blue-400 border border-blue-500/15'
                    : 'text-slate-400 hover:text-slate-200 border border-transparent'
                }`}
              >
                {group === 'Site' ? <Globe className="h-4 w-4" /> : group === 'Mail' ? <Mail className="h-4 w-4" /> : <Info className="h-4 w-4" />}
                <span>{group} Settings</span>
              </button>
            ))}
          </div>
        </div>

        {/* Configurations Fields Editing Workspace */}
        <div className="lg:col-span-3 bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-sm min-h-[400px] flex flex-col justify-between">
          
          {!showAdder ? (
            <div className="space-y-5 flex-1">
              <div className="pb-2 border-b border-slate-800">
                <h3 className="text-xs font-semibold uppercase text-slate-300">{activeGroup} Parameters Configuration</h3>
              </div>

              <div className="space-y-4 max-h-[350px] overflow-y-auto pr-1">
                {filteredSettings.map((setting) => (
                  <div key={setting.id} className="grid grid-cols-1 md:grid-cols-3 gap-4 items-center text-xs">
                    <div>
                      <span className="font-semibold text-slate-200 block">{setting.display_name}</span>
                      <span className="text-[10px] font-mono text-slate-500">{setting.key}</span>
                    </div>

                    <div className="md:col-span-2">
                      {setting.type === 'text' && (
                        <input
                          type="text"
                          value={setting.value}
                          onChange={(e) => handleUpdateSetting(setting.id, e.target.value, setting.key)}
                          className="w-full px-3 py-1.5 bg-slate-950 border border-slate-850 rounded-lg text-slate-200 focus:border-blue-500 outline-none text-xs"
                        />
                      )}
                      {setting.type === 'number' && (
                        <input
                          type="number"
                          value={setting.value}
                          onChange={(e) => handleUpdateSetting(setting.id, e.target.value, setting.key)}
                          className="w-full px-3 py-1.5 bg-slate-950 border border-slate-850 rounded-lg text-slate-200 focus:border-blue-500 outline-none font-mono text-xs"
                        />
                      )}
                      {setting.type === 'boolean' && (
                        <div className="flex items-center gap-2.5">
                          <input
                            type="checkbox"
                            checked={setting.value === 'true'}
                            onChange={(e) => handleUpdateSetting(setting.id, e.target.checked ? 'true' : 'false', setting.key)}
                            className="rounded text-blue-600 focus:ring-0 bg-slate-950 border-slate-800 h-4.5 w-4.5 cursor-pointer"
                          />
                          <span className="text-2xs text-slate-400 font-mono">
                            {setting.value === 'true' ? 'Enabled' : 'Disabled'}
                          </span>
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>

              <div className="flex gap-3 justify-end items-center border-t border-slate-800 pt-4 mt-4">
                {success && (
                  <span className="text-emerald-400 text-xs font-semibold flex items-center gap-1">
                    <CheckCircle className="h-4 w-4" /> Parameters bulk committed!
                  </span>
                )}
                <button
                  onClick={handleSaveAll}
                  className="flex items-center gap-1.5 px-4.5 py-2 bg-blue-600 hover:bg-blue-500 text-white font-semibold text-xs rounded-xl shadow-lg transition cursor-pointer"
                >
                  <Save className="h-4 w-4" /> Save Configuration Group
                </button>
              </div>
            </div>
          ) : (
            // Custom Config Key Registration Wizard
            <div className="space-y-4 animate-fade-in flex-1">
              <div className="pb-2 border-b border-slate-800">
                <h3 className="text-xs font-semibold uppercase text-slate-300">Register Custom Parameter</h3>
                <p className="text-[10px] text-slate-500 mt-0.5">Define metadata options to register a new parameter in sj_settings.</p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                <div>
                  <label className="block text-slate-400 mb-1">Configuration Group</label>
                  <select
                    value={newGroup}
                    onChange={(e) => setNewGroup(e.target.value as any)}
                    className="w-full px-3 py-1.5 bg-slate-950 border border-slate-800 rounded-lg text-slate-200 outline-none cursor-pointer"
                  >
                    {groups.map(g => (
                      <option key={g} value={g}>{g} Settings</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-slate-400 mb-1">Input Control Type</label>
                  <select
                    value={newType}
                    onChange={(e) => setNewType(e.target.value as any)}
                    className="w-full px-3 py-1.5 bg-slate-950 border border-slate-800 rounded-lg text-slate-200 outline-none cursor-pointer"
                  >
                    <option value="text">Single Line Text</option>
                    <option value="number">Numeric</option>
                    <option value="boolean">Boolean Checkbox</option>
                  </select>
                </div>
                <div>
                  <label className="block text-slate-400 mb-1">Key Name (e.g. tracking_id)</label>
                  <input
                    type="text"
                    value={newKey}
                    onChange={(e) => setNewKey(e.target.value)}
                    placeholder="tracking_id"
                    className="w-full px-3 py-1.5 bg-slate-950 border border-slate-800 rounded-lg text-slate-200 font-mono outline-none focus:border-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-slate-400 mb-1">Display Label</label>
                  <input
                    type="text"
                    value={newDisplayName}
                    onChange={(e) => setNewDisplayName(e.target.value)}
                    placeholder="e.g. Analytics Tracking ID"
                    className="w-full px-3 py-1.5 bg-slate-950 border border-slate-800 rounded-lg text-slate-200 outline-none focus:border-blue-500"
                  />
                </div>
                <div className="md:col-span-2">
                  <label className="block text-slate-400 mb-1">Default Configuration Value</label>
                  <input
                    type="text"
                    value={newValue}
                    onChange={(e) => setNewValue(e.target.value)}
                    placeholder="e.g. UA-2394801-1"
                    className="w-full px-3 py-1.5 bg-slate-950 border border-slate-800 rounded-lg text-slate-200 outline-none focus:border-blue-500 text-xs font-mono"
                  />
                </div>
              </div>

              <div className="flex gap-3 justify-end items-center border-t border-slate-800 pt-4 mt-4">
                <button
                  onClick={() => setShowAdder(false)}
                  className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl font-semibold text-xs cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  onClick={handleAddSetting}
                  className="px-4.5 py-2 bg-blue-600 hover:bg-blue-500 text-white font-semibold text-xs rounded-xl shadow-lg transition cursor-pointer"
                >
                  Register Parameter Key
                </button>
              </div>
            </div>
          )}

        </div>

      </div>

    </div>
  );
}
