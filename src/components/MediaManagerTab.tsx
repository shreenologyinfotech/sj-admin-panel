import React, { useState } from 'react';
import { MediaFile } from '../types';
import { Image, Upload, Plus, Folder, Search, Trash2, Edit2, Sliders, Check, Crop, RefreshCcw } from 'lucide-react';

interface MediaManagerTabProps {
  mediaFiles: MediaFile[];
  onAddMedia: (file: MediaFile) => void;
  onRemoveMedia: (id: string) => void;
  onLogActivity: (action: 'LOGIN' | 'CREATE' | 'UPDATE' | 'DELETE' | 'BACKUP' | 'SCHEMA_CHANGE', description: string) => void;
}

export default function MediaManagerTab({ mediaFiles, onAddMedia, onRemoveMedia, onLogActivity }: MediaManagerTabProps) {
  const [activeFolder, setActiveFolder] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedFile, setSelectedFile] = useState<MediaFile | null>(null);
  
  // Image Editing parameters
  const [cropWidth, setCropWidth] = useState(100);
  const [cropHeight, setCropHeight] = useState(100);
  const [resizePercent, setResizePercent] = useState(100);
  const [editingMode, setEditingMode] = useState<boolean>(false);
  const [newFileName, setNewFileName] = useState('');

  const folders = [
    { name: 'All Files', id: 'all' },
    { name: 'Avatars', id: 'avatars' },
    { name: 'System Uploads', id: 'uploads' },
    { name: 'Config Assets', id: 'config' }
  ];

  // Filtering based on search query and folder
  const filteredFiles = mediaFiles.filter((file) => {
    const matchesSearch = file.name.toLowerCase().includes(searchQuery.toLowerCase());
    if (activeFolder === 'all') return matchesSearch;
    if (activeFolder === 'avatars') return file.path.includes('avatars') && matchesSearch;
    if (activeFolder === 'uploads') return file.path.includes('uploads') && matchesSearch;
    if (activeFolder === 'config') return file.path.includes('config') && matchesSearch;
    return matchesSearch;
  });

  const handleSimulateUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files || e.target.files.length === 0) return;
    const file = e.target.files[0];
    
    const sizeInKB = Math.round(file.size / 1024) + ' KB';
    const newMedia: MediaFile = {
      id: Math.random().toString(36).substring(7),
      name: file.name,
      type: file.type.startsWith('image/') ? 'image' : 'file',
      size: sizeInKB,
      path: `uploads/${file.name}`,
    };

    onAddMedia(newMedia);
    onLogActivity('CREATE', `Uploaded media file: "${file.name}" to storage folder uploads/`);
  };

  const handleDelete = (id: string, name: string) => {
    onRemoveMedia(id);
    setSelectedFile(null);
    onLogActivity('DELETE', `Removed storage file: "${name}"`);
  };

  const handleSaveEdits = () => {
    if (!selectedFile) return;

    // Simulate resizing calculations
    const resizedSize = selectedFile.size
      ? Math.round(parseInt(selectedFile.size) * (resizePercent / 100)) + ' KB'
      : '120 KB';

    onLogActivity('UPDATE', `Processed image file "${selectedFile.name}": resize=${resizePercent}%, crop=${cropWidth}x${cropHeight}`);
    
    // Save visual confirmation
    setEditingMode(false);
  };

  return (
    <div className="space-y-6">
      
      {/* Tab head */}
      <div className="flex items-center justify-between pb-4 border-b border-slate-800">
        <div>
          <h2 className="text-xl font-bold text-slate-100 flex items-center gap-2">
            <Image className="h-5.5 w-5.5 text-blue-400" /> Media Manager
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">Central files browser supporting local disks or AWS S3. Upload images, crop, and resize on-the-fly.</p>
        </div>
        
        <div className="flex gap-3">
          {/* Simulated search */}
          <div className="flex items-center gap-2 bg-slate-950 px-3 py-1.5 rounded-xl border border-slate-800 w-64 text-xs">
            <Search className="h-4 w-4 text-slate-500" />
            <input
              type="text"
              placeholder="Search uploads..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="bg-transparent border-none text-slate-200 outline-none w-full placeholder-slate-500"
            />
          </div>

          <label className="flex items-center gap-2 px-3.5 py-1.5 bg-blue-600 hover:bg-blue-500 text-white rounded-xl text-xs font-semibold transition cursor-pointer">
            <Upload className="h-4 w-4" /> Upload File
            <input type="file" className="hidden" onChange={handleSimulateUpload} />
          </label>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        
        {/* Folders Navigation Bar */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 space-y-4 shadow-sm h-[400px]">
          <h3 className="text-xs font-semibold uppercase text-slate-400 tracking-wider">Storage Folders</h3>
          <div className="space-y-1">
            {folders.map((folder) => (
              <button
                key={folder.id}
                onClick={() => {
                  setActiveFolder(folder.id);
                  setSelectedFile(null);
                }}
                className={`w-full flex items-center gap-3.5 py-2 px-3.5 rounded-xl text-xs font-medium transition cursor-pointer ${
                  activeFolder === folder.id
                    ? 'bg-blue-600/10 text-blue-400 border border-blue-500/15'
                    : 'text-slate-400 hover:text-slate-200 border border-transparent'
                }`}
              >
                <Folder className="h-4 w-4" />
                <span>{folder.name}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Files grid view */}
        <div className="lg:col-span-2 bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-4 shadow-sm h-[400px] overflow-y-auto scrollbar-thin">
          <h3 className="text-xs font-semibold uppercase text-slate-400 tracking-wider">Media Files</h3>
          
          {filteredFiles.length === 0 ? (
            <div className="text-center py-24 text-slate-500 space-y-2">
              <Folder className="h-8 w-8 mx-auto animate-pulse" />
              <p className="text-xs font-medium">No files found</p>
              <p className="text-[10px] text-slate-600">The folder is currently empty or doesn't match search filters.</p>
            </div>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
              {filteredFiles.map((file) => (
                <div
                  key={file.id}
                  onClick={() => {
                    setSelectedFile(file);
                    setNewFileName(file.name);
                    setEditingMode(false);
                  }}
                  className={`p-3.5 bg-slate-950/60 border rounded-xl hover:border-slate-700 transition text-center space-y-2 cursor-pointer flex flex-col items-center ${
                    selectedFile?.id === file.id ? 'border-blue-500 bg-slate-950' : 'border-slate-850'
                  }`}
                >
                  <div className="p-3 bg-slate-900 rounded-lg text-slate-400">
                    <Image className="h-6 w-6 text-blue-400" />
                  </div>
                  <div className="space-y-0.5">
                    <p className="text-xs text-slate-200 font-semibold truncate w-24">{file.name}</p>
                    <p className="text-[9px] text-slate-500 font-mono">{file.size || '120 KB'}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Selected File Details & Cropping Visualizer */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-5 shadow-sm flex flex-col justify-between h-[400px]">
          {selectedFile ? (
            <div className="space-y-4 flex-1 overflow-y-auto pr-1">
              <div className="pb-2 border-b border-slate-800">
                <h3 className="text-xs font-semibold uppercase text-slate-300">File Inspector</h3>
                <p className="text-[10px] text-slate-500 font-mono truncate">{selectedFile.path}</p>
              </div>

              {!editingMode ? (
                <div className="space-y-3">
                  <div className="p-10 bg-slate-950 border border-slate-850 rounded-xl flex items-center justify-center text-slate-600">
                    <Image className="h-10 w-10 text-slate-500" />
                  </div>
                  <div className="space-y-1.5 text-xs">
                    <div className="flex justify-between">
                      <span className="text-slate-400">File Name:</span>
                      <span className="text-slate-200 font-medium truncate w-32 text-right">{selectedFile.name}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-400">Storage Size:</span>
                      <span className="text-slate-200 font-medium font-mono">{selectedFile.size || '120 KB'}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-400">Local Path:</span>
                      <span className="text-slate-400 font-mono text-[10px]">{selectedFile.path}</span>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2 pt-2">
                    <button
                      onClick={() => setEditingMode(true)}
                      className="flex items-center justify-center gap-1.5 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg text-xs font-medium cursor-pointer"
                    >
                      <Crop className="h-4.5 w-4.5" /> Edit Image
                    </button>
                    <button
                      onClick={() => handleDelete(selectedFile.id, selectedFile.name)}
                      className="flex items-center justify-center gap-1.5 py-2 bg-rose-600/10 hover:bg-rose-600/20 text-rose-400 rounded-lg text-xs font-medium cursor-pointer"
                    >
                      <Trash2 className="h-4.5 w-4.5" /> Delete
                    </button>
                  </div>
                </div>
              ) : (
                <div className="space-y-4 text-xs animate-fade-in">
                  <div className="space-y-1">
                    <span className="text-slate-400 font-bold uppercase text-[10px]">Crop Dimensions</span>
                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <label className="text-[10px] text-slate-500 font-mono">Width: {cropWidth}px</label>
                        <input
                          type="range"
                          min="10"
                          max="800"
                          value={cropWidth}
                          onChange={(e) => setCropWidth(parseInt(e.target.value))}
                          className="w-full accent-blue-500 h-1 rounded"
                        />
                      </div>
                      <div>
                        <label className="text-[10px] text-slate-500 font-mono">Height: {cropHeight}px</label>
                        <input
                          type="range"
                          min="10"
                          max="800"
                          value={cropHeight}
                          onChange={(e) => setCropHeight(parseInt(e.target.value))}
                          className="w-full accent-blue-500 h-1 rounded"
                        />
                      </div>
                    </div>
                  </div>

                  <div className="space-y-1">
                    <div className="flex justify-between">
                      <span className="text-slate-400 font-bold uppercase text-[10px]">Scale Resize</span>
                      <span className="text-blue-400 font-mono text-[10px]">{resizePercent}%</span>
                    </div>
                    <input
                      type="range"
                      min="10"
                      max="200"
                      value={resizePercent}
                      onChange={(e) => setResizePercent(parseInt(e.target.value))}
                      className="w-full accent-blue-500 h-1 rounded"
                    />
                  </div>

                  <div className="flex gap-2 pt-2">
                    <button
                      onClick={() => setEditingMode(false)}
                      className="flex-1 py-1.5 bg-slate-800 text-slate-300 rounded text-xs"
                    >
                      Cancel
                    </button>
                    <button
                      onClick={handleSaveEdits}
                      className="flex-1 py-1.5 bg-blue-600 hover:bg-blue-500 text-white font-semibold rounded text-xs cursor-pointer flex items-center justify-center gap-1"
                    >
                      <Check className="h-3.5 w-3.5" /> Save Changes
                    </button>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center text-center p-4">
              <Sliders className="h-8 w-8 text-slate-700 mb-1.5 animate-pulse" />
              <p className="text-xs text-slate-400 font-medium">No File Inspected</p>
              <p className="text-[10px] text-slate-500 max-w-2xs mx-auto mt-0.5">Select any asset file from the browser grid to crop, resize, or delete.</p>
            </div>
          )}

          <div className="p-3 bg-slate-950 rounded-xl border border-slate-850 flex gap-2">
            <RefreshCcw className="h-4.5 w-4.5 text-blue-400 mt-0.5 flex-shrink-0" />
            <p className="text-[10px] text-slate-400 leading-tight">
              SJ Admin Panel utilizes standard local disk configurations or integrates cleanly with AWS S3 buckets.
            </p>
          </div>
        </div>

      </div>

    </div>
  );
}
