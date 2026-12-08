import React from 'react';
import { Code2, Database, Clock, Terminal, Shield } from 'lucide-react';

export type ActiveTab = 'script' | 'manifest' | 'transcoder' | 'terminal' | 'clock';

interface Props {
  activeTab: ActiveTab;
  onChangeTab: (tab: ActiveTab) => void;
  catalogedCount: number;
}

export const Navigation: React.FC<Props> = ({
  activeTab,
  onChangeTab,
  catalogedCount,
}) => {
  const tabs = [
    {
      id: 'script' as const,
      label: 'Universal Playwright Agent',
      icon: Code2,
      badge: 'Multi-Platform',
    },
    {
      id: 'manifest' as const,
      label: 'Master Token Compilation',
      icon: Database,
      badge: `${catalogedCount} Assets`,
    },
    {
      id: 'transcoder' as const,
      label: 'WebM Future-Proof Studio',
      icon: Shield,
      badge: 'AV1 + 432Hz',
    },
    {
      id: 'terminal' as const,
      label: 'Agent Terminal Simulator',
      icon: Terminal,
      badge: 'Live Engine',
    },
    {
      id: 'clock' as const,
      label: 'Dragon 9 Matrix (432Hz)',
      icon: Clock,
      badge: '54m Cadence',
    },
  ];

  return (
    <nav className="flex items-center gap-1.5 p-1 bg-neutral-900 border border-neutral-800 rounded-xl overflow-x-auto">
      {tabs.map((tab) => {
        const Icon = tab.icon;
        const isActive = activeTab === tab.id;
        return (
          <button
            key={tab.id}
            onClick={() => onChangeTab(tab.id)}
            className={`flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-mono transition-all whitespace-nowrap ${
              isActive
                ? 'bg-neutral-800 text-white font-bold shadow-sm border border-neutral-700/80'
                : 'text-neutral-400 hover:text-white hover:bg-neutral-800/50'
            }`}
          >
            <Icon
              className={`w-3.5 h-3.5 ${
                isActive ? 'text-emerald-400' : 'text-neutral-500'
              }`}
            />
            <span>{tab.label}</span>
            {tab.badge && (
              <span
                className={`text-[10px] px-1.5 py-0.2 rounded-full font-mono ${
                  isActive
                    ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                    : 'bg-neutral-800 text-neutral-400'
                }`}
              >
                {tab.badge}
              </span>
            )}
          </button>
        );
      })}
    </nav>
  );
};
