import { useEffect, useMemo, useState } from 'react';
import { CheckCircle2, Lock, RefreshCw, Search } from 'lucide-react';
import {
  EcosystemClockStatus,
  computeDragonNonaryState,
  computeEcosystemItemStatus,
} from '../core/harmonicEngine';
import { ECOSYSTEM_REGISTRY, EcosystemAsset, EcosystemCategory } from '../data/ecosystemRegistry';

type FilterTab = 'all' | 'live-app' | 'studio-simulator' | 'assets-deploy';
type StatusFilter = 'all' | EcosystemClockStatus;

const FILTER_TABS: readonly { readonly id: FilterTab; readonly label: string }[] = [
  { id: 'all', label: 'All Inventory' },
  { id: 'live-app', label: 'Live Sites & Apps' },
  { id: 'studio-simulator', label: 'Studios & Simulators' },
  { id: 'assets-deploy', label: 'Media, Manifests & Deploy' },
];

const STATUS_TABS: readonly { readonly id: StatusFilter; readonly label: string }[] = [
  { id: 'all', label: 'All States' },
  { id: 'Active', label: 'Active' },
  { id: 'Syncing', label: 'Syncing' },
  { id: 'Locked', label: 'Locked' },
];

function matchesTab(category: EcosystemCategory, tab: FilterTab): boolean {
  if (tab === 'all') return true;
  if (tab === 'live-app') return category === 'live-app';
  if (tab === 'studio-simulator') return category === 'studio-simulator';
  return category === 'media-audio' || category === 'manifest-data' || category === 'entrypoint-deploy';
}

interface EcosystemRegistryPanelProps {
  readonly onSimulateAssetPath: (pathPattern: string) => void;
}

export function EcosystemRegistryPanel({ onSimulateAssetPath }: EcosystemRegistryPanelProps) {
  const [activeTab, setActiveTab] = useState<FilterTab>('all');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [nowMs, setNowMs] = useState<number>(() => Date.now());
  const [reduceMotion, setReduceMotion] = useState<boolean>(false);

  // Sync live Dragon 9 Nonary Clock at ~4 Hz so pulse transitions (1.463s) render immediately
  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReduceMotion(mq.matches);

    const intervalId = window.setInterval(() => {
      setNowMs(Date.now());
    }, 250);

    return () => window.clearInterval(intervalId);
  }, []);

  const nonaryState = useMemo(() => computeDragonNonaryState(nowMs), [nowMs]);

  const evaluatedRegistry = useMemo(() => {
    return ECOSYSTEM_REGISTRY.map((asset) => ({
      asset,
      clock: computeEcosystemItemStatus(asset.id, asset.protectedBoundary, nonaryState),
    }));
  }, [nonaryState]);

  const statusCounts = useMemo(() => {
    let active = 0;
    let syncing = 0;
    let locked = 0;
    for (const item of evaluatedRegistry) {
      if (item.clock.status === 'Active') active++;
      else if (item.clock.status === 'Syncing') syncing++;
      else locked++;
    }
    return { active, syncing, locked };
  }, [evaluatedRegistry]);

  const filteredAssets = useMemo<
    readonly { readonly asset: EcosystemAsset; readonly clock: ReturnType<typeof computeEcosystemItemStatus> }[]
  >(() => {
    const q = searchQuery.trim().toLowerCase();
    return evaluatedRegistry.filter(({ asset, clock }) => {
      if (!matchesTab(asset.category, activeTab)) return false;
      if (statusFilter !== 'all' && clock.status !== statusFilter) return false;
      if (!q) return true;
      return (
        asset.name.toLowerCase().includes(q) ||
        asset.pathPattern.toLowerCase().includes(q) ||
        asset.scopeLabel.toLowerCase().includes(q) ||
        asset.summary.toLowerCase().includes(q)
      );
    });
  }, [evaluatedRegistry, activeTab, statusFilter, searchQuery]);

  return (
    <section aria-labelledby="ecosystem-heading" className="space-y-6">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <h2 id="ecosystem-heading" className="text-xl font-semibold tracking-tight text-slate-900">
            02. Sovereign Ecosystem &amp; Asset Registry
          </h2>
          <p className="mt-1 text-sm text-slate-600 max-w-2xl">
            Real-time registry synchronized to Dragon 9 clock register{' '}
            <span className="font-mono tabular-nums font-medium text-slate-900">
              {nonaryState.formattedCode}
            </span>{' '}
            (Pulse <span className="font-mono tabular-nums">{nonaryState.pulse}</span> / 8).
          </p>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center gap-3">
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" aria-hidden="true" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Filter apps, manifests, paths..."
              aria-label="Filter ecosystem registry"
              className="w-full sm:w-60 pl-8 pr-3 py-1.5 text-xs bg-white border border-slate-200 rounded-lg text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-teal-600"
            />
          </div>
        </div>
      </div>

      {/* Category & Status Filter Controls */}
      <div className="flex flex-col xl:flex-row xl:items-center xl:justify-between gap-3">
        <div className="flex flex-wrap items-center gap-3">
          <div className="inline-flex flex-wrap items-center gap-1 p-1 bg-slate-100 rounded-lg" role="group" aria-label="Ecosystem categories">
            {FILTER_TABS.map((tab) => {
              const active = tab.id === activeTab;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          <div className="inline-flex flex-wrap items-center gap-1 p-1 bg-slate-100 rounded-lg" role="group" aria-label="Filter by Dragon 9 status">
            {STATUS_TABS.map((tab) => {
              const active = tab.id === statusFilter;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setStatusFilter(tab.id)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Unboxed Tabular Live Status Summary */}
        <div className="flex flex-wrap items-center gap-2 text-xs font-mono tabular-nums text-slate-600 shrink-0">
          <span className="text-emerald-700 font-medium">{statusCounts.active} Active</span>
          <span aria-hidden="true">·</span>
          <span className="text-teal-700 font-medium">{statusCounts.syncing} Syncing</span>
          <span aria-hidden="true">·</span>
          <span className="text-amber-700 font-medium">{statusCounts.locked} Locked</span>
          <span aria-hidden="true">·</span>
          <span className="text-slate-500">{filteredAssets.length} shown</span>
        </div>
      </div>

      {/* High-Density Registry Table */}
      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        {filteredAssets.length === 0 ? (
          <div className="p-8 text-center space-y-3">
            <p className="text-sm font-medium text-slate-900">No matching ecosystem targets found</p>
            <p className="text-xs text-slate-500">Reset your category, status, or search filters to view all 19 registered targets.</p>
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                setActiveTab('all');
                setStatusFilter('all');
              }}
              className="px-3.5 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-200 rounded-md hover:bg-slate-50 cursor-pointer"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-xs font-medium text-slate-600">
                  <th className="py-3 px-4">Application / Asset</th>
                  <th className="py-3 px-4">Tracked Path Pattern</th>
                  <th className="py-3 px-4">Dragon 9 Status</th>
                  <th className="py-3 px-4">Repoman Scope</th>
                  <th className="py-3 px-4 text-right">Triage Check</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {filteredAssets.map(({ asset, clock }) => (
                  <tr key={asset.id} className="hover:bg-slate-50/70 transition-colors">
                    <td className="py-3 px-4">
                      <div className="font-medium text-slate-900 text-sm">{asset.name}</div>
                      <div className="text-xs text-slate-500 mt-0.5 flex flex-wrap items-center gap-1.5">
                        <span>{asset.statusNote}</span>
                        <span aria-hidden="true">·</span>
                        <span>{asset.summary}</span>
                      </div>
                    </td>
                    <td className="py-3 px-4 font-mono text-xs text-slate-700 max-w-[240px] truncate" title={asset.pathPattern}>
                      {asset.pathPattern}
                    </td>
                    <td className="py-3 px-4 whitespace-nowrap">
                      <div className="flex flex-col items-start gap-0.5">
                        {clock.status === 'Active' && (
                          <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md border border-emerald-200 bg-emerald-50 text-emerald-800 text-xs font-medium">
                            <CheckCircle2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                            <span>Active</span>
                          </span>
                        )}
                        {clock.status === 'Syncing' && (
                          <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md border border-teal-200 bg-teal-50 text-teal-800 text-xs font-medium">
                            <RefreshCw
                              className={`w-3.5 h-3.5 shrink-0 ${reduceMotion ? '' : 'animate-spin'}`}
                              aria-hidden="true"
                            />
                            <span>Syncing</span>
                          </span>
                        )}
                        {clock.status === 'Locked' && (
                          <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md border border-amber-200 bg-amber-50 text-amber-800 text-xs font-medium">
                            <Lock className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                            <span>Locked</span>
                          </span>
                        )}
                        <span className="text-[11px] font-mono tabular-nums text-slate-500">
                          {clock.registerReason}
                        </span>
                      </div>
                    </td>
                    <td className="py-3 px-4 font-mono text-xs text-slate-700 whitespace-nowrap">
                      {asset.scopeLabel}
                    </td>
                    <td className="py-3 px-4 text-right whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => onSimulateAssetPath(asset.pathPattern)}
                        className="px-3 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-200 rounded-md hover:bg-slate-50 transition-colors cursor-pointer"
                      >
                        Simulate PR
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </section>
  );
}
