import React, { useState } from 'react';
import { DailyMission, GuestUser } from '../types';
import { Award, CheckCircle2, Sparkles, Heart, Flame, ShieldCheck, Waves } from 'lucide-react';

interface DailyMissionsProfileProps {
  guestUser: GuestUser;
  onUpdateGuest: (updated: GuestUser) => void;
  passedTreasureTestCount: number;
}

const INITIAL_MISSIONS: DailyMission[] = [
  {
    id: '1',
    title: 'Transmit D9 Radio Signal',
    description: 'Play D9 Radio and share the signal link with a fellow surfer',
    category: 'RADIO',
    completed: true,
    rewardBadge: 'Radio Pioneer 📻',
  },
  {
    id: '2',
    title: 'Carve a 9:16 Coastal Neon Vector',
    description: 'Use the Vector Art Studio to generate a story format vector piece',
    category: 'VECTOR',
    completed: false,
    rewardBadge: 'Vector Alchemist 🎨',
  },
  {
    id: '3',
    title: 'Compose an 82 BPM Dub Groove',
    description: 'Build a 16-step beat in the Sovereign Music Studio',
    category: 'BEATS',
    completed: true,
    rewardBadge: 'Dub Master 🎵',
  },
  {
    id: '4',
    title: 'Pass the Guest Treasure Test',
    description: 'Submit any creation to Studio AI for mentor treasure evaluation',
    category: 'TREASURE',
    completed: true,
    rewardBadge: 'Sovereign Treasure 🏆',
  },
];

export const DailyMissionsProfile: React.FC<DailyMissionsProfileProps> = ({
  guestUser,
  onUpdateGuest,
  passedTreasureTestCount,
}) => {
  const [missions, setMissions] = useState<DailyMission[]>(INITIAL_MISSIONS);

  const toggleMission = (id: string) => {
    setMissions((prev) =>
      prev.map((m) => (m.id === id ? { ...m, completed: !m.completed } : m))
    );
  };

  const completedCount = missions.filter((m) => m.completed).length;

  return (
    <div className="space-y-8">
      {/* User Profile Card (NO ECONOMY / NO BALANCES) */}
      <div className="bg-[#111] border-2 border-[#00FF88]/40 rounded-2xl p-6 lg:p-8 shadow-[0_0_30px_rgba(0,255,136,0.15)] relative overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-6">
          <div className="flex items-center gap-5">
            <div
              className="w-16 h-16 lg:w-20 lg:h-20 rounded-2xl border-2 border-white flex items-center justify-center text-3xl shadow-xl"
              style={{ backgroundColor: guestUser.surfboardColor || '#F27D26' }}
            >
              🏄‍♂️
            </div>

            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-2xl font-black font-heading text-white tracking-wide uppercase">
                  {guestUser.name}
                </h2>
                <span className="text-xs font-mono bg-[#00FF88]/20 border border-[#00FF88] text-[#00FF88] px-2.5 py-0.5 rounded font-bold">
                  {guestUser.title || 'Port Waikato Sovereign'}
                </span>
              </div>
              <p className="text-xs font-mono text-neutral-400 mt-1">
                WELCOMED: {guestUser.welcomedAt || 'D9 Solar Cycle 1,404'} · NODE: Port Waikato, Aotearoa
              </p>
            </div>
          </div>

          {/* Treasure Moments Stats (NO BALANCES) */}
          <div className="flex items-center gap-4 bg-[#050505] p-3 rounded-xl border border-[#262626]">
            <div className="text-center px-3">
              <div className="text-2xl font-extrabold text-[#F27D26] font-mono">
                {passedTreasureTestCount}
              </div>
              <div className="text-[10px] font-mono text-neutral-400 uppercase">TREASURE MOMENTS</div>
            </div>
            <div className="h-8 w-px bg-[#262626]" />
            <div className="text-center px-3">
              <div className="text-2xl font-extrabold text-[#00E5FF] font-mono">
                {completedCount} / {missions.length}
              </div>
              <div className="text-[10px] font-mono text-neutral-400 uppercase">DAILY MISSIONS</div>
            </div>
          </div>
        </div>
      </div>

      {/* Daily Missions Grid */}
      <div className="bg-[#111] border border-[#262626] rounded-2xl p-6 space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-xl font-black font-heading text-white tracking-wide uppercase">
              DAILY CREATIVE MISSIONS
            </h3>
            <p className="text-xs font-mono text-neutral-400 mt-0.5">
              Complete quests to earn creative surf mentor badges
            </p>
          </div>
          <div className="text-xs font-mono text-[#00FF88] bg-[#00FF88]/10 border border-[#00FF88]/30 px-3 py-1.5 rounded-md font-bold">
            PROGRESS: {Math.round((completedCount / missions.length) * 100)}%
          </div>
        </div>

        <div className="space-y-3">
          {missions.map((mission) => (
            <div
              key={mission.id}
              onClick={() => toggleMission(mission.id)}
              className={`p-4 rounded-xl border flex items-center justify-between gap-4 transition-all cursor-pointer ${
                mission.completed
                  ? 'border-[#00FF88]/60 bg-[#00FF88]/5'
                  : 'border-[#262626] bg-[#080808] hover:border-neutral-600'
              }`}
            >
              <div className="flex items-center gap-4">
                <CheckCircle2
                  className={`w-6 h-6 shrink-0 ${
                    mission.completed ? 'text-[#00FF88] fill-[#00FF88]/20' : 'text-neutral-600'
                  }`}
                />
                <div>
                  <h4
                    className={`font-bold text-sm font-heading ${
                      mission.completed ? 'text-white line-through opacity-80' : 'text-white'
                    }`}
                  >
                    {mission.title}
                  </h4>
                  <p className="text-xs text-neutral-400 font-mono mt-0.5">{mission.description}</p>
                </div>
              </div>

              <span className="text-xs font-mono font-bold text-[#FFD700] bg-[#FFD700]/10 border border-[#FFD700]/30 px-3 py-1 rounded-full shrink-0">
                {mission.rewardBadge}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
