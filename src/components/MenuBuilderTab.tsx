import React, { useState } from 'react';
import { MenuItem } from '../types';
import { Menu, Plus, Trash2, ArrowUp, ArrowDown, Settings, Check, HelpCircle, Eye } from 'lucide-react';

interface MenuBuilderTabProps {
  menuItems: MenuItem[];
  onSaveMenuItems: (items: MenuItem[]) => void;
}

export default function MenuBuilderTab({ menuItems, onSaveMenuItems }: MenuBuilderTabProps) {
  const [items, setItems] = useState<MenuItem[]>(JSON.parse(JSON.stringify(menuItems)));
  const [showAdder, setShowAdder] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newUrl, setNewUrl] = useState('');
  const [newIcon, setNewIcon] = useState('lucide-react/Folder');
  const [newRoute, setNewRoute] = useState('');
  const [newPermission, setNewPermission] = useState('');

  const handleMove = (index: number, direction: 'up' | 'down') => {
    const nextIndex = direction === 'up' ? index - 1 : index + 1;
    if (nextIndex < 0 || nextIndex >= items.length) return;

    const updated = [...items];
    const temp = updated[index];
    updated[index] = updated[nextIndex];
    updated[nextIndex] = temp;

    // reset ordering indices
    const finalized = updated.map((item, idx) => ({ ...item, order: idx }));
    setItems(finalized);
    onSaveMenuItems(finalized);
  };

  const handleRemove = (id: string) => {
    const updated = items.filter(item => item.id !== id).map((item, idx) => ({ ...item, order: idx }));
    setItems(updated);
    onSaveMenuItems(updated);
  };

  const handleAddMenuItem = () => {
    if (!newTitle || !newUrl) return;

    const newItem: MenuItem = {
      id: Math.random().toString(36).substring(7),
      title: newTitle,
      url: newUrl,
      icon: newIcon,
      route_name: newRoute || undefined,
      permissions: newPermission || undefined,
      target: '_self',
      order: items.length
    };

    const updated = [...items, newItem];
    setItems(updated);
    onSaveMenuItems(updated);

    // Reset fields
    setNewTitle('');
    setNewUrl('');
    setNewIcon('lucide-react/Folder');
    setNewRoute('');
    setNewPermission('');
    setShowAdder(false);
  };

  return (
    <div className="space-y-6">
      
      {/* Tab head */}
      <div className="flex items-center justify-between pb-4 border-b border-slate-800">
        <div>
          <h2 className="text-xl font-bold text-slate-100 flex items-center gap-2">
            <Menu className="h-5.5 w-5.5 text-blue-400" /> Menu Builder
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">Drag-and-drop hierarchy navigation. Map URLs, dynamic Laravel routes, or gate permissions directly.</p>
        </div>
        <button
          onClick={() => setShowAdder(!showAdder)}
          className="flex items-center gap-2 px-3.5 py-1.5 bg-blue-600 hover:bg-blue-500 text-white rounded-xl text-xs font-semibold transition cursor-pointer"
        >
          <Plus className="h-4 w-4" /> Add Menu Node
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Main Hierarchy List Panel */}
        <div className="lg:col-span-2 bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-4 shadow-sm h-[450px] flex flex-col">
          <h3 className="text-xs font-semibold uppercase text-slate-400 tracking-wider">Active Menu Tree</h3>
          
          <div className="flex-1 overflow-y-auto space-y-2.5 pr-1.5 scrollbar-thin">
            {items.map((item, index) => (
              <div key={item.id} className="flex items-center justify-between p-3.5 bg-slate-950 border border-slate-850 rounded-xl hover:border-slate-800 transition text-xs">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-slate-900 border border-slate-800 rounded-lg text-slate-400">
                    <HelpCircle className="h-4 w-4" />
                  </div>
                  <div>
                    <h4 className="font-semibold text-slate-200">{item.title}</h4>
                    <p className="text-[10px] text-slate-500 font-mono">{item.url} {item.route_name && `• route: ${item.route_name}`}</p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  {item.permissions && (
                    <span className="text-[9px] bg-amber-500/10 text-amber-500 px-2 py-0.5 rounded border border-amber-500/20 font-mono">
                      gate: {item.permissions}
                    </span>
                  )}
                  <div className="flex gap-1 border-r border-slate-800 pr-2">
                    <button
                      onClick={() => handleMove(index, 'up')}
                      disabled={index === 0}
                      className="p-1 hover:bg-slate-800 rounded text-slate-400 hover:text-slate-200 disabled:opacity-30 cursor-pointer"
                    >
                      <ArrowUp className="h-3.5 w-3.5" />
                    </button>
                    <button
                      onClick={() => handleMove(index, 'down')}
                      disabled={index === items.length - 1}
                      className="p-1 hover:bg-slate-800 rounded text-slate-400 hover:text-slate-200 disabled:opacity-30 cursor-pointer"
                    >
                      <ArrowDown className="h-3.5 w-3.5" />
                    </button>
                  </div>
                  <button
                    onClick={() => handleRemove(item.id)}
                    className="p-1 hover:bg-rose-500/10 text-slate-500 hover:text-rose-400 rounded transition cursor-pointer"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Creator / Settings Panel */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-4 shadow-sm flex flex-col justify-between">
          <div className="space-y-4">
            <div>
              <h3 className="text-xs font-semibold uppercase text-slate-400 tracking-wider">Node Details</h3>
              <p className="text-[10px] text-slate-500 mt-0.5">{showAdder ? 'Create a brand new navigation item.' : 'Select an active item to inspect details.'}</p>
            </div>

            {showAdder ? (
              <div className="space-y-3.5 text-xs">
                <div>
                  <label className="block text-slate-400 mb-1">Item Label</label>
                  <input
                    type="text"
                    value={newTitle}
                    onChange={(e) => setNewTitle(e.target.value)}
                    placeholder="e.g. Analytics Portal"
                    className="w-full px-3 py-1.5 bg-slate-950 border border-slate-800 rounded-lg text-slate-200 outline-none focus:border-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-slate-400 mb-1">Target URL</label>
                  <input
                    type="text"
                    value={newUrl}
                    onChange={(e) => setNewUrl(e.target.value)}
                    placeholder="e.g. /admin/analytics"
                    className="w-full px-3 py-1.5 bg-slate-950 border border-slate-800 rounded-lg text-slate-200 outline-none focus:border-blue-500 font-mono"
                  />
                </div>
                <div>
                  <label className="block text-slate-400 mb-1">Laravel Named Route (Optional)</label>
                  <input
                    type="text"
                    value={newRoute}
                    onChange={(e) => setNewRoute(e.target.value)}
                    placeholder="e.g. sjadmin.analytics.browse"
                    className="w-full px-3 py-1.5 bg-slate-950 border border-slate-800 rounded-lg text-slate-200 outline-none focus:border-blue-500 font-mono"
                  />
                </div>
                <div>
                  <label className="block text-slate-400 mb-1">Permission Restriction (Optional)</label>
                  <input
                    type="text"
                    value={newPermission}
                    onChange={(e) => setNewPermission(e.target.value)}
                    placeholder="e.g. view_analytics"
                    className="w-full px-3 py-1.5 bg-slate-950 border border-slate-800 rounded-lg text-slate-200 outline-none focus:border-blue-500 font-mono"
                  />
                </div>

                <button
                  onClick={handleAddMenuItem}
                  className="w-full py-2 bg-blue-600 hover:bg-blue-500 text-white font-semibold rounded-xl text-center transition cursor-pointer shadow-md"
                >
                  Insert Node Into Tree
                </button>
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center py-12 border border-dashed border-slate-800 rounded-xl bg-slate-950/20 text-center">
                <Settings className="h-8 w-8 text-slate-600 mb-1.5 animate-pulse" />
                <p className="text-xs text-slate-400 font-medium">No Node Selected</p>
                <p className="text-[10px] text-slate-500 max-w-2xs mx-auto mt-0.5">Click "Add Menu Node" above to create custom links for your administrator dashboard panels.</p>
              </div>
            )}
          </div>

          <div className="p-3 bg-slate-950 rounded-xl border border-slate-850 flex gap-2.5">
            <Eye className="h-4.5 w-4.5 text-blue-400 mt-0.5 flex-shrink-0" />
            <p className="text-[10px] text-slate-400 leading-tight">
              Changes generated here will immediately write to your <span className="text-slate-200">sj_menu_items</span> catalog database structure.
            </p>
          </div>
        </div>

      </div>

    </div>
  );
}
