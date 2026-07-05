import React, { useState, useEffect } from 'react';
import Sidebar from './components/Sidebar';
import Header from './components/Header';
import ThemeConfigurator from './components/ThemeConfigurator';
import InstallerModal from './components/InstallerModal';

// Interactive sub-tab components
import DashboardTab from './components/DashboardTab';
import BreadBuilderTab from './components/BreadBuilderTab';
import DatabaseTab from './components/DatabaseTab';
import MenuBuilderTab from './components/MenuBuilderTab';
import MediaManagerTab from './components/MediaManagerTab';
import SettingsManagerTab from './components/SettingsManagerTab';
import FileManagerTab from './components/FileManagerTab';
import LogViewerTab from './components/LogViewerTab';
import BackupManagerTab from './components/BackupManagerTab';
import ActivityLogTab from './components/ActivityLogTab';
import FormComponentsTab from './components/FormComponentsTab';
import ApiDocsTab from './components/ApiDocsTab';
import DevTerminal from './components/DevTerminal';

import { DatabaseTable, BreadConfig, MenuItem, MediaFile, SettingItem, SystemLog, SystemBackup, AuditLog } from './types';

export default function App() {
  const [isInstalled, setIsInstalled] = useState<boolean>(false);
  const [activeTab, setActiveTab] = useState<string>('dashboard');
  
  // Theme configs
  const [isDarkMode, setIsDarkMode] = useState<boolean>(true);
  const [isRtl, setIsRtl] = useState<boolean>(false);
  const [primaryColor, setPrimaryColor] = useState<string>('#3b82f6');
  const [isConfigOpen, setIsConfigOpen] = useState<boolean>(false);

  // Core package states representing database 'alokwebsite2'
  const [tables, setTables] = useState<DatabaseTable[]>([
    {
      name: 'users',
      rowCount: 4,
      columns: [
        { name: 'id', type: 'bigInteger', nullable: false, autoIncrement: true, isPrimaryKey: true },
        { name: 'name', type: 'string', nullable: false },
        { name: 'email', type: 'string', nullable: false },
        { name: 'password', type: 'string', nullable: false },
        { name: 'avatar', type: 'string', nullable: true },
        { name: 'role_id', type: 'integer', nullable: true },
        { name: 'created_at', type: 'timestamp', nullable: true },
        { name: 'updated_at', type: 'timestamp', nullable: true }
      ]
    },
    {
      name: 'posts',
      rowCount: 12,
      columns: [
        { name: 'id', type: 'bigInteger', nullable: false, autoIncrement: true, isPrimaryKey: true },
        { name: 'title', type: 'string', nullable: false },
        { name: 'slug', type: 'string', nullable: false },
        { name: 'body', type: 'text', nullable: false },
        { name: 'status', type: 'string', nullable: false, default: 'DRAFT' },
        { name: 'created_at', type: 'timestamp', nullable: true }
      ]
    },
    {
      name: 'sj_settings',
      rowCount: 5,
      columns: [
        { name: 'id', type: 'bigInteger', nullable: false, autoIncrement: true, isPrimaryKey: true },
        { name: 'key', type: 'string', nullable: false },
        { name: 'display_name', type: 'string', nullable: false },
        { name: 'value', type: 'text', nullable: true },
        { name: 'type', type: 'string', nullable: false },
        { name: 'group', type: 'string', nullable: false }
      ]
    }
  ]);

  const [breadConfigs, setBreadConfigs] = useState<BreadConfig[]>([]);

  const [menuItems, setMenuItems] = useState<MenuItem[]>([
    { id: '1', title: 'Dashboard', url: '/admin', icon: 'lucide-react/LayoutDashboard', order: 0 },
    { id: '2', title: 'Users Management', url: '/admin/users', icon: 'lucide-react/Users', order: 1, permissions: 'browse_users' },
    { id: '3', title: 'Settings Console', url: '/admin/settings', icon: 'lucide-react/Sliders', order: 2 }
  ]);

  const [mediaFiles, setMediaFiles] = useState<MediaFile[]>([
    { id: '1', name: 'admin_avatar.png', type: 'image', size: '142 KB', path: 'avatars/admin_avatar.png' },
    { id: '2', name: 'company_logo.svg', type: 'image', size: '12 KB', path: 'logos/company_logo.svg' },
    { id: '3', name: 'config_backup.json', type: 'file', size: '8 KB', path: 'config/config_backup.json' }
  ]);

  const [settings, setSettings] = useState<SettingItem[]>([
    { id: '1', key: 'site.name', display_name: 'Site Name', value: 'SJ Admin Panel', type: 'text', group: 'Site' },
    { id: '2', key: 'site.logo', display_name: 'Brand Logo Icon', value: 'company_logo.svg', type: 'text', group: 'Site' },
    { id: '3', key: 'mail.host', display_name: 'SMTP Server Host', value: 'smtp.mailtrap.io', type: 'text', group: 'Mail' },
    { id: '4', key: 'mail.port', display_name: 'SMTP Port Address', value: '2525', type: 'number', group: 'Mail' },
    { id: '5', key: 'seo.meta_title', display_name: 'SEO Default Title', value: 'Enterprise Laravel Package Studio', type: 'text', group: 'SEO' },
    { id: '6', key: 'analytics.google_tag', display_name: 'Google Analytics Tag', value: 'G-2394801-X', type: 'text', group: 'Analytics' }
  ]);

  const [logs, setLogs] = useState<SystemLog[]>([
    { id: '1', level: 'info', message: 'Loaded AdminPanelServiceProvider into Laravel 12 framework.', timestamp: '2026-07-05 08:00:11' },
    { id: '2', level: 'warning', message: 'Missing STRIPE_SECRET_KEY in environment configuration variables.', timestamp: '2026-07-05 08:15:30' },
    { id: '3', level: 'error', message: 'Failed to establish local Redis cache connection; falling back to DB caching.', timestamp: '2026-07-05 08:22:45', context: 'RedisException: Connection refused in /vendor/laravel/framework/src/Illuminate/Redis/Connectors/PhpRedisConnector.php:120' }
  ]);

  const [backups, setBackups] = useState<SystemBackup[]>([
    { id: '1', file_name: 'alokwebsite2_backup_2026_07_01_3910.zip', size: '2.45 MB', timestamp: '2026-07-01 04:00:00' }
  ]);

  const [activities, setActivities] = useState<AuditLog[]>([
    { id: '1', user_email: 'admin@example.com', action: 'LOGIN', description: 'Administrator logged into sjadminpanel dashboard', ip_address: '127.0.0.1', user_agent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)', timestamp: new Date().toLocaleString() }
  ]);

  // Logging triggers helpers
  const handleLogActivity = (action: AuditLog['action'], description: string) => {
    const newLog: AuditLog = {
      id: Math.random().toString(36).substring(7),
      user_email: 'admin@example.com',
      action,
      description,
      ip_address: '127.0.0.1',
      user_agent: navigator.userAgent,
      timestamp: new Date().toLocaleString()
    };
    setActivities(prev => [newLog, ...prev]);

    // Push matching log item
    const newSysLog: SystemLog = {
      id: Math.random().toString(36).substring(7),
      level: action === 'SCHEMA_CHANGE' ? 'warning' : 'info',
      message: `${action}: ${description}`,
      timestamp: new Date().toLocaleString().split(',')[0]
    };
    setLogs(prev => [newSysLog, ...prev]);
  };

  // Sync state modifications
  const handleSaveBread = (config: BreadConfig) => {
    setBreadConfigs(prev => {
      const idx = prev.findIndex(c => c.table_name === config.table_name);
      if (idx !== -1) {
        const copy = [...prev];
        copy[idx] = config;
        return copy;
      }
      return [...prev, config];
    });
  };

  const handleCreateTable = (newTable: DatabaseTable) => {
    setTables(prev => [...prev, newTable]);
  };

  const handleAddMedia = (file: MediaFile) => {
    setMediaFiles(prev => [...prev, file]);
  };

  const handleRemoveMedia = (id: string) => {
    setMediaFiles(prev => prev.filter(f => f.id !== id));
  };

  const handleSaveSetting = (id: string, value: string) => {
    setSettings(prev => prev.map(s => s.id === id ? { ...s, value } : s));
  };

  const handleAddSetting = (item: SettingItem) => {
    setSettings(prev => [...prev, item]);
  };

  const handleCreateBackup = (backup: SystemBackup) => {
    setBackups(prev => [backup, ...prev]);
  };

  const handleRemoveBackup = (id: string) => {
    setBackups(prev => prev.filter(b => b.id !== id));
  };

  // Sync themes to DOM
  useEffect(() => {
    const root = document.documentElement;
    if (isDarkMode) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [isDarkMode]);

  // Derived counts
  const dashboardStats = {
    users: tables.find(t => t.name === 'users')?.rowCount || 0,
    tables: tables.length,
    backups: backups.length,
    settings: settings.length
  };

  return (
    <div className={`min-h-screen bg-slate-50 dark:bg-slate-950 font-sans antialiased text-slate-900 dark:text-slate-100 flex flex-col`} style={{ direction: isRtl ? 'rtl' : 'ltr' }}>
      
      {/* Top Header bar */}
      <Header
        darkMode={isDarkMode}
        setDarkMode={setIsDarkMode}
        isRtl={isRtl}
        setRtl={setIsRtl}
        primaryColor={primaryColor}
      />

      <div className="flex flex-1 relative overflow-hidden">
        
        {/* Left Drawer Navigation */}
        <Sidebar
          activeTab={activeTab}
          setActiveTab={setActiveTab}
          primaryColor={primaryColor}
          isRtl={isRtl}
        />

        {/* Primary Viewport Dashboard Canvas wrapper with sleek footer */}
        <div className="flex-1 flex flex-col overflow-hidden h-[calc(100vh-64px)]">
          <main className="flex-1 p-6 lg:p-8 overflow-y-auto max-w-7xl mx-auto w-full space-y-6 scrollbar-thin">
            
            {/* Active rendering block based on state */}
            {activeTab === 'dashboard' && (
              <DashboardTab
                stats={dashboardStats}
                setActiveTab={setActiveTab}
                activities={activities}
              />
            )}

            {activeTab === 'bread' && (
              <BreadBuilderTab
                tables={tables}
                breadConfigs={breadConfigs}
                onSaveBread={handleSaveBread}
                onLogActivity={handleLogActivity}
              />
            )}

            {activeTab === 'database' && (
              <DatabaseTab
                tables={tables}
                onCreateTable={handleCreateTable}
                onLogActivity={handleLogActivity}
              />
            )}

            {activeTab === 'menus' && (
              <MenuBuilderTab
                menuItems={menuItems}
                onSaveMenuItems={setMenuItems}
              />
            )}

            {activeTab === 'media' && (
              <MediaManagerTab
                mediaFiles={mediaFiles}
                onAddMedia={handleAddMedia}
                onRemoveMedia={handleRemoveMedia}
                onLogActivity={handleLogActivity}
              />
            )}

            {activeTab === 'settings' && (
              <SettingsManagerTab
                settings={settings}
                onSaveSetting={handleSaveSetting}
                onAddSetting={handleAddSetting}
                onLogActivity={handleLogActivity}
              />
            )}

            {activeTab === 'files' && (
              <FileManagerTab
                onLogActivity={handleLogActivity}
              />
            )}

            {activeTab === 'logs' && (
              <LogViewerTab
                logs={logs}
                onClearLogs={() => setLogs([])}
              />
            )}

            {activeTab === 'backups' && (
              <BackupManagerTab
                backups={backups}
                onCreateBackup={handleCreateBackup}
                onRemoveBackup={handleRemoveBackup}
                onLogActivity={handleLogActivity}
              />
            )}

            {activeTab === 'audit' && (
              <ActivityLogTab
                logs={activities}
              />
            )}

            {activeTab === 'forms' && (
              <FormComponentsTab />
            )}

            {activeTab === 'api' && (
              <ApiDocsTab />
            )}

            {activeTab === 'terminal' && (
              <DevTerminal
                onInstalledState={() => setIsInstalled(true)}
                onLogActivity={handleLogActivity}
              />
            )}

          </main>

          {/* Footer Info Bar */}
          <footer className="h-10 bg-white dark:bg-slate-900 border-t border-slate-200 dark:border-slate-800 px-8 flex items-center justify-between text-[10px] text-slate-400 dark:text-slate-500 shrink-0 font-medium">
            <div className="flex items-center gap-4">
              <span>© 2026 SJAdminPanel Enterprise Edition</span>
              <span className="w-1 h-1 bg-slate-300 dark:bg-slate-700 rounded-full"></span>
              <span>Connected to: <span className="text-indigo-500 dark:text-indigo-400 font-bold uppercase font-mono">alokwebsite2</span></span>
            </div>
            <div className="flex items-center gap-4 uppercase">
              <span className="hover:text-slate-600 dark:hover:text-slate-300 cursor-pointer">Documentation</span>
              <span className="hover:text-slate-600 dark:hover:text-slate-300 cursor-pointer">API Reference</span>
              <span className="text-slate-900 dark:text-slate-300 font-bold">v1.0.4</span>
            </div>
          </footer>
        </div>

        {/* Sidebar Theme Selector Configurator */}
        <ThemeConfigurator
          darkMode={isDarkMode}
          setDarkMode={setIsDarkMode}
          rtl={isRtl}
          setRtl={setIsRtl}
          primaryColor={primaryColor}
          setPrimaryColor={setPrimaryColor}
          isOpen={isConfigOpen}
          setIsOpen={setIsConfigOpen}
        />

      </div>

      {/* Installer modal when first opened */}
      <InstallerModal
        isOpen={!isInstalled}
        onInstallComplete={(dbConfig) => {
          setIsInstalled(true);
          handleLogActivity('CREATE', `Instantiated database tables on host "${dbConfig.host}" using database "${dbConfig.database}"`);
        }}
      />

    </div>
  );
}
