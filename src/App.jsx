import React, { useState } from 'react';
import BeachfrontHologramStore from './components/BeachfrontHologramStore';
import ScienceWaveDragonPartyRoom from './components/ScienceWaveDragonPartyRoom';
import PwawaApp from './components/PwawaApp';
import BobbyTyremaxConfigurator from './components/BobbyTyremaxConfigurator';

const TABS = [
  { id: 'storefront', label: '3D Mall' },
  { id: 'party', label: '🐉 Xmas Party' },
  { id: 'pwawa', label: 'PWAWA' },
  { id: 'bobby', label: '3D Wheels' }
];

export default function App() {
  const [activeTab, setActiveTab] = useState('storefront');

  return (
    <div style={{ minHeight: '100vh', background: '#020810', color: '#e6f7ff', overflowX: 'hidden' }}>
      <nav
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '6px',
          padding: '6px 10px',
          background: 'rgba(2, 8, 16, 0.92)',
          borderBottom: '1px solid rgba(0, 240, 255, 0.18)',
          position: 'sticky',
          top: 0,
          zIndex: 50,
          overflowX: 'auto',
          WebkitOverflowScrolling: 'touch',
          scrollbarWidth: 'none'
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexShrink: 0 }}>
          {TABS.map((tab) => {
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                style={{
                  padding: '6px 11px',
                  borderRadius: '999px',
                  border: active ? '1px solid #00f0ff' : '1px solid transparent',
                  background: active ? 'rgba(0, 240, 255, 0.16)' : 'rgba(255,255,255,0.04)',
                  color: active ? '#00f0ff' : '#cbd5e1',
                  fontWeight: active ? 700 : 500,
                  cursor: 'pointer',
                  fontSize: '0.78rem',
                  whiteSpace: 'nowrap'
                }}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        <a
          href="/webgl.html"
          style={{
            padding: '5px 10px',
            borderRadius: '999px',
            border: '1px solid rgba(255, 170, 0, 0.45)',
            color: '#fbbf24',
            textDecoration: 'none',
            fontSize: '0.75rem',
            fontWeight: 600,
            whiteSpace: 'nowrap',
            flexShrink: 0
          }}
        >
          14-Zone 3D ↗
        </a>
      </nav>

      <main>
        {activeTab === 'storefront' && <BeachfrontHologramStore />}
        {activeTab === 'party' && <ScienceWaveDragonPartyRoom />}
        {activeTab === 'pwawa' && <PwawaApp />}
        {activeTab === 'bobby' && <BobbyTyremaxConfigurator />}
      </main>
    </div>
  );
}
