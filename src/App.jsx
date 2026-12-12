import React, { useState } from 'react';
import BeachfrontHologramStore from './components/BeachfrontHologramStore';
import ScienceWaveDragonPartyRoom from './components/ScienceWaveDragonPartyRoom';
import PwawaApp from './components/PwawaApp';
import BobbyTyremaxConfigurator from './components/BobbyTyremaxConfigurator';

const TABS = [
  { id: 'storefront', label: 'fluidmotiontv.site (3D Beachfront Mall)' },
  { id: 'party', label: '🐉 Science & Wave Dragon Gallery • Xmas Bounce Party' },
  { id: 'pwawa', label: 'PWAWA (Awa & Wai)' },
  { id: 'bobby', label: 'BobbyTyremax (3D Wheels)' }
];

export default function App() {
  const [activeTab, setActiveTab] = useState('storefront');

  return (
    <div style={{ minHeight: '100vh', background: '#020810', color: '#e6f7ff' }}>
      <nav
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: '8px',
          padding: '10px 20px',
          background: 'rgba(4, 18, 32, 0.95)',
          borderBottom: '1px solid rgba(0, 240, 255, 0.25)',
          position: 'sticky',
          top: 0,
          zIndex: 50
        }}
      >
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
          {TABS.map((tab) => {
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                style={{
                  padding: '7px 14px',
                  borderRadius: '6px',
                  border: active ? '1px solid #00f0ff' : '1px solid rgba(255, 255, 255, 0.15)',
                  background: active ? 'rgba(0, 240, 255, 0.18)' : 'transparent',
                  color: active ? '#00f0ff' : '#cde6f5',
                  fontWeight: active ? 700 : 500,
                  cursor: 'pointer',
                  fontSize: '0.85rem'
                }}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        <a
          href="/flowtouch-14-zone.html"
          target="_blank"
          rel="noopener noreferrer"
          style={{
            padding: '7px 14px',
            borderRadius: '6px',
            border: '1px solid rgba(255, 170, 0, 0.5)',
            color: '#ffaa00',
            textDecoration: 'none',
            fontSize: '0.82rem',
            fontWeight: 600
          }}
        >
          FlowTouch 3D 14-Zone World ↗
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
