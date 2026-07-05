import React, { useState } from 'react';
import { Shield, Sparkles, CheckCircle, Code, Play } from 'lucide-react';

export default function ApiDocsTab() {
  const [activeRoute, setActiveRoute] = useState<string>('browse');
  const [testResponse, setTestResponse] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const apiEndpoints = [
    {
      id: 'browse',
      method: 'GET',
      path: '/api/v1/sjadmin/browse/{slug}',
      desc: 'Retrieve paginated collection of BREAD table rows.',
      params: [
        { name: 'slug', type: 'string', desc: 'The URL slug of the registered table (e.g. posts)' },
        { name: 'page', type: 'integer', desc: 'Active page query pagination' },
      ],
      mockOutput: {
        success: true,
        data: [
          { id: 1, title: "Laravel 12 Upgrade Guide", slug: "laravel-12-upgrade", status: "published", created_at: "2026-07-05 08:30:11" },
          { id: 2, title: "Building sjadminpanel Package", slug: "building-sjadminpanel", status: "published", created_at: "2026-07-05 09:12:40" }
        ],
        pagination: {
          current_page: 1,
          per_page: 15,
          total: 2
        }
      }
    },
    {
      id: 'read',
      method: 'GET',
      path: '/api/v1/sjadmin/read/{slug}/{id}',
      desc: 'Retrieve specific record details by ID parameter.',
      params: [
        { name: 'slug', type: 'string', desc: 'The URL slug of the table' },
        { name: 'id', type: 'integer', desc: 'Primary key record identifier' }
      ],
      mockOutput: {
        success: true,
        record: {
          id: 1,
          title: "Laravel 12 Upgrade Guide",
          slug: "laravel-12-upgrade",
          body: "Comprehensive package documentation detailing PSR-12 and strict types compatibility inside Laravel 12.",
          status: "published",
          created_at: "2026-07-05 08:30:11"
        }
      }
    },
    {
      id: 'add',
      method: 'POST',
      path: '/api/v1/sjadmin/add/{slug}',
      desc: 'Inject / insert a new record row into the database table.',
      params: [
        { name: 'slug', type: 'string', desc: 'The URL slug of the table' }
      ],
      mockOutput: {
        success: true,
        message: "Record successfully created.",
        inserted_id: 104
      }
    }
  ];

  const currentRoute = apiEndpoints.find(r => r.id === activeRoute) || apiEndpoints[0];

  const handleTryIt = async () => {
    setLoading(true);
    setTestResponse(null);
    await new Promise(r => setTimeout(r, 650));
    setTestResponse(JSON.stringify(currentRoute.mockOutput, null, 2));
    setLoading(false);
  };

  return (
    <div className="space-y-6">
      
      {/* Tab head */}
      <div className="pb-4 border-b border-slate-800">
        <h2 className="text-xl font-bold text-slate-100 flex items-center gap-2">
          <Shield className="h-5.5 w-5.5 text-blue-400" /> REST API Documentation
        </h2>
        <p className="text-xs text-slate-400 mt-0.5">sjadminpanel exposes ready-to-use JSON API controllers out-of-the-box. Access database parameters through JWT or token authorization.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Endpoints navigator */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 space-y-4 shadow-sm h-[400px]">
          <h3 className="text-xs font-semibold uppercase text-slate-400 tracking-wider">API Endpoints</h3>
          <div className="space-y-2">
            {apiEndpoints.map((endpoint) => (
              <button
                key={endpoint.id}
                onClick={() => {
                  setActiveRoute(endpoint.id);
                  setTestResponse(null);
                }}
                className={`w-full flex flex-col text-left py-2.5 px-3.5 rounded-xl border transition cursor-pointer text-xs ${
                  activeRoute === endpoint.id
                    ? 'bg-blue-600/10 border-blue-500/15 text-blue-400'
                    : 'bg-slate-950 border-slate-850 hover:border-slate-800'
                }`}
              >
                <div className="flex items-center gap-2">
                  <span className={`px-1.5 py-0.5 rounded text-[8px] font-extrabold font-mono border ${
                    endpoint.method === 'GET'
                      ? 'bg-blue-500/10 border-blue-500/20 text-blue-400'
                      : 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400'
                  }`}>
                    {endpoint.method}
                  </span>
                  <span className="font-mono text-2xs truncate font-medium text-slate-300">{endpoint.path}</span>
                </div>
                <p className="text-[10px] text-slate-500 mt-1 truncate">{endpoint.desc}</p>
              </button>
            ))}
          </div>
        </div>

        {/* Detailed documentation panel */}
        <div className="lg:col-span-2 bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-sm h-[400px] flex flex-col justify-between">
          
          <div className="space-y-4 overflow-y-auto flex-1 pr-1.5 scrollbar-thin">
            <div className="flex items-center gap-2">
              <span className={`px-2 py-0.5 rounded text-[10px] font-black font-mono border ${
                currentRoute.method === 'GET'
                  ? 'bg-blue-500/10 border-blue-500/20 text-blue-400'
                  : 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400'
              }`}>
                {currentRoute.method}
              </span>
              <span className="font-mono text-xs font-semibold text-slate-200">{currentRoute.path}</span>
            </div>

            <p className="text-xs text-slate-400 leading-relaxed">{currentRoute.desc}</p>

            {/* Parameters section */}
            <div className="space-y-2 text-xs">
              <p className="font-bold text-slate-300 uppercase text-[10px] tracking-wider border-b border-slate-800 pb-1">Request Parameters</p>
              <div className="space-y-1">
                {currentRoute.params.map(param => (
                  <div key={param.name} className="flex justify-between p-2 bg-slate-950/60 rounded-lg border border-slate-850">
                    <div>
                      <span className="font-mono font-bold text-slate-300">{param.name}</span>
                      <span className="text-[10px] text-slate-500 font-mono ml-2">({param.type})</span>
                    </div>
                    <span className="text-slate-400 text-2xs">{param.desc}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Action Trigger / Response Sandbox */}
          <div className="border-t border-slate-800 pt-4 flex gap-4">
            <button
              onClick={handleTryIt}
              disabled={loading}
              className="flex items-center gap-1.5 px-4.5 py-2 bg-blue-600 hover:bg-blue-500 disabled:bg-slate-800 text-white rounded-xl text-xs font-semibold cursor-pointer transition shadow-md"
            >
              <Play className="h-4 w-4" /> {loading ? 'Querying REST...' : 'Try It Out'}
            </button>
            
            {testResponse && (
              <div className="flex-1 bg-slate-950 p-3 rounded-xl border border-slate-850 font-mono text-[10px] text-slate-300 max-h-36 overflow-y-auto">
                <pre><code>{testResponse}</code></pre>
              </div>
            )}
          </div>

        </div>

      </div>

    </div>
  );
}
