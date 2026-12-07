import React, { useState } from 'react';
import { NodePost, WeatherWatchData } from '../types';
import { Compass, Waves, Wind, Thermometer, Sun, Send, Heart, MessageSquare, Sparkles, ShieldCheck } from 'lucide-react';

interface WeatherWatchNodeFeedProps {
  onPassTreasureTest: (title: string, type: string, desc: string) => void;
  guestName: string;
}

const DEFAULT_WEATHER: WeatherWatchData = {
  tideStatus: 'HIGH TIDE INCOMING (88% FULL)',
  swellHeight: '1.8m @ 12s WSW',
  swellPeriod: '12s',
  windSpeed: '14 KNOTS OFFSHORE (SSW)',
  windDir: 'SSW',
  waterTemp: '17°C (SPRING REEF)',
  solarAlignment: 'MIDDAY APEX SOLAR SYNC',
  surfGrade: 'EPIC GLASSY BARRELS 🤙',
};

const INITIAL_POSTS: NodePost[] = [
  {
    id: '1',
    author: 'Kāhu the Wave Carver',
    avatar: '🏄‍♂️',
    content: 'Pee Dub bar is breaking ultra clean today! D9 Midday Apex set is going to be legendary. See you legends out in the lineup!',
    timestamp: '15 mins ago',
    category: 'SURF REPORT',
    likes: 42,
  },
  {
    id: '2',
    author: 'Waiuka Wave Club',
    avatar: '🌊',
    content: 'New 78 BPM Dub track dropped on D9 Radio! Give it a spin before dropping into the afternoon swell.',
    timestamp: '1 hour ago',
    category: 'SIGNAL RELEASE',
    likes: 38,
  },
  {
    id: '3',
    author: 'Tāne of Pee Dub',
    avatar: '🎨',
    content: 'Just finished a 9:16 coastal neon vector art piece in the studio. Guest Treasure Doctrine is feeling extra strong today!',
    timestamp: '3 hours ago',
    category: 'ART DROP',
    likes: 64,
  },
];

export const WeatherWatchNodeFeed: React.FC<WeatherWatchNodeFeedProps> = ({
  onPassTreasureTest,
  guestName,
}) => {
  const [posts, setPosts] = useState<NodePost[]>(INITIAL_POSTS);
  const [newPostText, setNewPostText] = useState<string>('');
  const [selectedCategory, setSelectedCategory] = useState<NodePost['category']>('SURF REPORT');

  const handleCreatePost = async () => {
    if (!newPostText.trim()) return;

    let cleanText = newPostText;
    try {
      const res = await fetch('/api/gemini/profanity-filter', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: newPostText }),
      });
      const data = await res.json();
      if (data.cleanText) cleanText = data.cleanText;
    } catch (e) {}

    const newPost: NodePost = {
      id: Date.now().toString(),
      author: guestName || 'Honored Guest',
      avatar: '🤙',
      content: cleanText,
      timestamp: 'Just now',
      category: selectedCategory,
      likes: 1,
    };

    setPosts([newPost, ...posts]);
    setNewPostText('');
  };

  const handleLikePost = (id: string) => {
    setPosts((prev) =>
      prev.map((p) => (p.id === id ? { ...p, likes: p.likes + 1 } : p))
    );
  };

  return (
    <div className="space-y-8">
      {/* 1. PORT WAIKATO WEATHER WATCH DASHBOARD */}
      <div className="bg-[#111] border-2 border-[#F27D26]/50 rounded-2xl p-6 lg:p-8 shadow-[0_0_30px_rgba(242,125,38,0.15)] relative overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-4 mb-6 pb-4 border-b border-[#262626]">
          <div>
            <div className="flex items-center gap-2">
              <Compass className="w-5 h-5 text-[#F27D26]" />
              <h2 className="text-2xl font-black font-heading text-white tracking-wide uppercase">
                PORT WAIKATO WEATHER & SURF WATCH
              </h2>
            </div>
            <p className="text-xs font-mono text-neutral-400 mt-1">
              Live Coastal Telemetry · Pee Dub Barometer · D9 Solar Alignment
            </p>
          </div>

          <div className="bg-[#F27D26]/20 border border-[#F27D26] text-[#F27D26] px-4 py-2 rounded-xl text-xs font-mono font-bold">
            SURF GRADE: {DEFAULT_WEATHER.surfGrade}
          </div>
        </div>

        {/* Telemetry Metric Cards Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-[#050505] border border-[#262626] p-4 rounded-xl space-y-1">
            <div className="flex items-center gap-2 text-[#00E5FF]">
              <Waves className="w-4 h-4" />
              <span className="text-[10px] font-mono uppercase font-bold">TIDE STATUS</span>
            </div>
            <div className="text-sm font-bold text-white font-mono">{DEFAULT_WEATHER.tideStatus}</div>
          </div>

          <div className="bg-[#050505] border border-[#262626] p-4 rounded-xl space-y-1">
            <div className="flex items-center gap-2 text-[#00FF88]">
              <Compass className="w-4 h-4" />
              <span className="text-[10px] font-mono uppercase font-bold">SWELL HEIGHT & PERIOD</span>
            </div>
            <div className="text-sm font-bold text-white font-mono">{DEFAULT_WEATHER.swellHeight}</div>
          </div>

          <div className="bg-[#050505] border border-[#262626] p-4 rounded-xl space-y-1">
            <div className="flex items-center gap-2 text-[#FFD700]">
              <Wind className="w-4 h-4" />
              <span className="text-[10px] font-mono uppercase font-bold">WIND VECTOR</span>
            </div>
            <div className="text-sm font-bold text-white font-mono">{DEFAULT_WEATHER.windSpeed}</div>
          </div>

          <div className="bg-[#050505] border border-[#262626] p-4 rounded-xl space-y-1">
            <div className="flex items-center gap-2 text-[#FF007F]">
              <Thermometer className="w-4 h-4" />
              <span className="text-[10px] font-mono uppercase font-bold">WATER TEMP</span>
            </div>
            <div className="text-sm font-bold text-white font-mono">{DEFAULT_WEATHER.waterTemp}</div>
          </div>
        </div>
      </div>

      {/* 2. PORT WAIKATO NODE FEED & COMMUNITY WALL */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Post Composer & Feed List */}
        <div className="lg:col-span-8 space-y-6">
          {/* Post Composer */}
          <div className="bg-[#111] border border-[#262626] rounded-2xl p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-extrabold text-sm text-white uppercase font-heading">
                TRANSMIT TO PORT WAIKATO NODE FEED
              </h3>
              <span className="text-[10px] font-mono text-[#00FF88] bg-[#00FF88]/10 px-2.5 py-0.5 rounded border border-[#00FF88]/30">
                PG SURF TRANSLATOR ACTIVE
              </span>
            </div>

            <textarea
              value={newPostText}
              onChange={(e) => setNewPostText(e.target.value)}
              placeholder="Share surf notes, signal drops, or shoutouts to the Pee Dub crew..."
              rows={3}
              className="w-full bg-[#050505] border border-[#333] focus:border-[#F27D26] text-white p-3 rounded-xl text-xs font-mono focus:outline-none resize-none"
            />

            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                {(['SURF REPORT', 'SIGNAL RELEASE', 'ART DROP', 'GUEST SHOUTOUT'] as const).map((cat) => (
                  <button
                    key={cat}
                    onClick={() => setSelectedCategory(cat)}
                    className={`px-3 py-1 rounded text-[10px] font-mono font-bold transition-all ${
                      selectedCategory === cat
                        ? 'bg-[#F27D26] text-black'
                        : 'bg-[#161616] text-neutral-400 hover:text-white'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>

              <button
                onClick={handleCreatePost}
                className="bg-[#F27D26] hover:bg-[#e06d19] text-black font-extrabold px-5 py-2.5 rounded-lg text-xs uppercase flex items-center gap-1.5 shadow-[0_0_15px_rgba(242,125,38,0.3)] transition-transform active:scale-95"
              >
                <Send className="w-3.5 h-3.5" />
                <span>POST TO FEED 🤙</span>
              </button>
            </div>
          </div>

          {/* Posts List */}
          <div className="space-y-4">
            {posts.map((post) => (
              <div
                key={post.id}
                className="bg-[#111] border border-[#262626] hover:border-neutral-700 rounded-2xl p-5 space-y-3 transition-colors"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <span className="text-2xl">{post.avatar}</span>
                    <div>
                      <div className="text-xs font-extrabold text-white font-heading">{post.author}</div>
                      <div className="text-[10px] text-neutral-500 font-mono">{post.timestamp}</div>
                    </div>
                  </div>
                  <span className="text-[10px] font-mono font-bold text-[#00E5FF] bg-[#00E5FF]/10 px-2.5 py-0.5 rounded border border-[#00E5FF]/30">
                    {post.category}
                  </span>
                </div>

                <p className="text-xs text-neutral-300 font-mono leading-relaxed">{post.content}</p>

                <div className="flex items-center justify-between pt-2 border-t border-[#222]">
                  <button
                    onClick={() => handleLikePost(post.id)}
                    className="text-xs font-mono text-[#FF007F] hover:text-[#ff3399] flex items-center gap-1.5"
                  >
                    <Heart className="w-4 h-4 fill-[#FF007F]" />
                    <span>{post.likes} STOKED LIKES</span>
                  </button>

                  <button
                    onClick={() =>
                      onPassTreasureTest(
                        `Post by ${post.author}`,
                        'Node Feed Broadcast',
                        `Shared high-energy surf notes on the Port Waikato community feed!`
                      )
                    }
                    className="text-[10px] font-mono text-[#FFD700] hover:underline"
                  >
                    Treasure Test 🏆
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Guest Wall & Node Rules Sidebar */}
        <div className="lg:col-span-4 space-y-6">
          <div className="bg-[#111] border border-[#262626] rounded-2xl p-5 space-y-3">
            <h3 className="font-extrabold text-sm text-white uppercase font-heading">
              GUEST TREASURE PRINCIPLES
            </h3>
            <ul className="text-xs font-mono text-neutral-400 space-y-2">
              <li className="flex items-start gap-2">
                <span className="text-[#00FF88]">✓</span>
                <span>"Our guests are our treasures" — he tāngata, he tāngata, he tāngata.</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-[#00FF88]">✓</span>
                <span>Reciprocity first: Always prompt crediting collaborators.</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-[#00FF88]">✓</span>
                <span>PG filter automatically converts harsh words into surf slang.</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-[#00FF88]">✓</span>
                <span>Privacy first: No tagging minors; uploads private until authorized.</span>
              </li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};
