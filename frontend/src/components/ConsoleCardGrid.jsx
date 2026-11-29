import React, { useState } from 'react';
import { Gamepad2, Play, Search, Sparkles } from 'lucide-react';

const ConsoleCardGrid = ({ consoles, onSelectConsole }) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [activeBrand, setActiveBrand] = useState('ALL');

  const brands = [
    { label: 'Semua (25)', value: 'ALL' },
    { label: 'Sony PlayStation', value: 'Sony' },
    { label: 'Nintendo', value: 'Nintendo' },
    { label: 'SEGA', value: 'SEGA' },
    { label: 'Arcade & SNK', value: 'SNK' },
    { label: 'Klasik Lainnya', value: 'OTHER' },
  ];

  const filteredConsoles = consoles.filter((c) => {
    // Search match
    const matchSearch =
      c.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.shortName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.manufacturer.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.gameLinks?.some((g) => g.title.toLowerCase().includes(searchQuery.toLowerCase()));

    if (!matchSearch) return false;

    // Brand match
    if (activeBrand === 'ALL') return true;
    if (activeBrand === 'Sony') return c.manufacturer.toLowerCase().includes('sony');
    if (activeBrand === 'Nintendo') return c.manufacturer.toLowerCase().includes('nintendo');
    if (activeBrand === 'SEGA') return c.manufacturer.toLowerCase().includes('sega');
    if (activeBrand === 'SNK') return c.manufacturer.toLowerCase().includes('snk') || c.slug === 'arcade';
    if (activeBrand === 'OTHER') return c.manufacturer.toLowerCase().includes('atari') || c.manufacturer.toLowerCase().includes('bandai');

    return true;
  });

  return (
    <div className="w-full max-w-7xl mx-auto px-4 py-8 space-y-6">
      {/* Top Filter and Search Bar */}
      <div className="flex flex-col md:flex-row items-center justify-between gap-4 glass-panel p-4 rounded-2xl border border-slate-800">
        {/* Brand Tabs */}
        <div className="flex flex-wrap items-center gap-2">
          {brands.map((b) => (
            <button
              key={b.value}
              onClick={() => setActiveBrand(b.value)}
              className={`px-3 py-1.5 rounded-xl text-xs font-orbitron font-bold transition-all cursor-pointer ${
                activeBrand === b.value
                  ? 'bg-cyan-500 text-black shadow-neon-cyan'
                  : 'text-slate-400 hover:text-white hover:bg-slate-800'
              }`}
            >
              {b.label}
            </button>
          ))}
        </div>

        {/* Search Input */}
        <div className="relative w-full md:w-72">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Cari console atau game..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-slate-900 border border-slate-700 rounded-xl pl-9 pr-3 py-2 text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-cyan-400 font-tech"
          />
        </div>
      </div>

      {/* Grid Cards (25 Consoles) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
        {filteredConsoles.map((c) => (
          <div
            key={c.id}
            onClick={() => onSelectConsole(c)}
            className="group relative bg-gaming-card rounded-2xl border border-slate-800 hover:border-cyan-400/80 p-4 transition-all duration-300 hover:-translate-y-1 hover:shadow-neon-cyan cursor-pointer overflow-hidden flex flex-col justify-between"
          >
            {/* Top Glow Accent Bar */}
            <div
              className="absolute top-0 left-0 right-0 h-1 transition-all group-hover:h-1.5"
              style={{ backgroundColor: c.themeColor || '#00f0ff' }}
            />

            <div>
              {/* Cover Image */}
              <div className="relative w-full h-36 rounded-xl overflow-hidden mb-3 bg-slate-900 border border-slate-800">
                <img
                  src={c.coverImage}
                  alt={c.name}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-gaming-darkest/90 via-transparent to-transparent" />

                {/* Short Tag badge */}
                <span className="absolute top-2 right-2 px-2 py-0.5 rounded text-[10px] font-orbitron font-bold bg-black/75 border border-cyan-400/50 text-cyan-300 backdrop-blur-xs">
                  {c.shortName}
                </span>

                {/* Release Year badge */}
                {c.releaseYear && (
                  <span className="absolute bottom-2 left-2 px-1.5 py-0.5 rounded text-[9px] font-tech font-bold bg-black/60 text-slate-300">
                    {c.releaseYear}
                  </span>
                )}
              </div>

              {/* Title & Info */}
              <h3 className="font-orbitron font-bold text-sm text-white group-hover:text-cyan-300 transition-colors line-clamp-1">
                {c.name}
              </h3>
              <p className="text-[11px] font-tech text-slate-400 mt-0.5">
                {c.manufacturer} • {c.generation || 'Retro'}
              </p>

              <p className="text-[11px] text-slate-400 line-clamp-2 mt-2 leading-relaxed">
                {c.description}
              </p>
            </div>

            {/* Bottom Actions */}
            <div className="pt-4 border-t border-slate-800/80 mt-3 flex items-center justify-between">
              <span className="text-[10px] font-tech text-cyan-400 flex items-center gap-1">
                <Sparkles className="w-3 h-3 text-amber-400" />
                {c.gameLinks?.length || 1} Game Siap
              </span>

              <button className="px-3 py-1 bg-cyan-950 hover:bg-cyan-900 text-cyan-300 border border-cyan-500/40 rounded-lg text-xs font-orbitron font-bold flex items-center gap-1 group-hover:bg-cyan-500 group-hover:text-black transition-all">
                <Play className="w-3 h-3 fill-current" />
                <span>Main</span>
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default ConsoleCardGrid;

