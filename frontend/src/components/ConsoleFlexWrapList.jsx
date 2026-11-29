import React, { useState, useEffect, useRef, useMemo } from 'react';
import {
  Play,
  Search,
  Sparkles,
  Gamepad2,
  ChevronLeft,
  ChevronRight,
  MonitorPlay,
  Layers,
  X,
} from 'lucide-react';
import { playClickSound } from '../utils/audioSystem';

const MANUFACTURER_TABS = [
  { id: 'ALL', label: 'Semua Konsol' },
  { id: 'SONY', label: 'PlayStation' },
  { id: 'NINTENDO', label: 'Nintendo' },
  { id: 'SEGA', label: 'Sega' },
  { id: 'ARCADE', label: 'Arcade & Lainnya' },
];

const getManufacturerGroup = (manufacturer = '') => {
  const m = manufacturer.toUpperCase();
  if (m.includes('SONY')) return 'SONY';
  if (m.includes('NINTENDO')) return 'NINTENDO';
  if (m.includes('SEGA')) return 'SEGA';
  return 'ARCADE';
};

const ConsoleFlexWrapList = ({ consoles = [], onSelectConsole }) => {
  const [activeTab, setActiveTab] = useState('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [focusedIndex, setFocusedIndex] = useState(0);
  const searchInputRef = useRef(null);
  const cardRefs = useRef([]);
  const gridRef = useRef(null);

  const filteredConsoles = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return consoles.filter((c) => {
      const matchesTab =
        activeTab === 'ALL' || getManufacturerGroup(c.manufacturer) === activeTab;
      if (!matchesTab) return false;
      if (!q) return true;
      const inConsole =
        (c.name || '').toLowerCase().includes(q) ||
        (c.shortName || '').toLowerCase().includes(q) ||
        (c.manufacturer || '').toLowerCase().includes(q) ||
        (c.generation || '').toLowerCase().includes(q);
      const inGames = (c.gameLinks || []).some((g) =>
        (g.title || '').toLowerCase().includes(q)
      );
      return inConsole || inGames;
    });
  }, [consoles, activeTab, searchQuery]);

  // Reset focus index when filter changes
  useEffect(() => {
    setFocusedIndex(0);
  }, [activeTab, searchQuery]);

  const safeIndex =
    filteredConsoles.length > 0
      ? Math.min(focusedIndex, filteredConsoles.length - 1)
      : 0;
  const focusedConsole = filteredConsoles[safeIndex] || null;

  // Estimate columns for Up/Down arrow navigation
  const getGridColumns = () => {
    if (!gridRef.current) return 5;
    const width = gridRef.current.clientWidth;
    if (width >= 1280) return 6;
    if (width >= 1024) return 5;
    if (width >= 768) return 4;
    if (width >= 640) return 3;
    return 2;
  };

  // Keyboard navigation (Big Picture style)
  useEffect(() => {
    const handleKeyDown = (e) => {
      const tag = document.activeElement?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA') {
        if (e.key === 'Escape') {
          setSearchQuery('');
          document.activeElement.blur();
        }
        return;
      }

      if (e.key === '/') {
        e.preventDefault();
        searchInputRef.current?.focus();
        return;
      }

      if (filteredConsoles.length === 0) return;

      const cols = getGridColumns();
      if (e.key === 'ArrowRight') {
        e.preventDefault();
        setFocusedIndex((prev) => (prev + 1) % filteredConsoles.length);
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        setFocusedIndex((prev) =>
          (prev - 1 + filteredConsoles.length) % filteredConsoles.length
        );
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        setFocusedIndex((prev) =>
          Math.min(prev + cols, filteredConsoles.length - 1)
        );
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setFocusedIndex((prev) => Math.max(prev - cols, 0));
      } else if (e.key === 'Enter' && focusedConsole) {
        e.preventDefault();
        playClickSound();
        onSelectConsole(focusedConsole);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [filteredConsoles, focusedConsole, onSelectConsole]);

  // Scroll focused card into view smoothly
  useEffect(() => {
    const el = cardRefs.current[safeIndex];
    if (el && typeof el.scrollIntoView === 'function') {
      el.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'nearest' });
    }
  }, [safeIndex]);

  return (
    <div className="min-h-full flex flex-col justify-between px-4 sm:px-6 lg:px-10 py-5 gap-5">
      <div className="space-y-5 max-w-[1600px] w-full mx-auto">
        {/* HERO SPOTLIGHT BANNER (Steam Big Picture Style - Blue Theme) */}
        {focusedConsole && (
          <section className="relative rounded-3xl overflow-hidden border border-sky-400/30 bg-gradient-to-br from-[#0b1f3d]/95 via-[#081730]/95 to-[#050f22]/95 shadow-[0_20px_60px_-15px_rgba(14,165,233,0.35)] p-5 sm:p-7 transition-all duration-300">
            {/* Ambient Blue Glow Orbs */}
            <div className="pointer-events-none absolute -top-24 -right-24 w-80 h-80 rounded-full bg-sky-500/20 blur-3xl" />
            <div className="pointer-events-none absolute -bottom-24 -left-16 w-72 h-72 rounded-full bg-blue-600/25 blur-3xl" />

            <div className="relative z-10 flex flex-col md:flex-row items-center justify-between gap-6">
              {/* Left: Console Info & Launch CTA */}
              <div className="flex-1 space-y-3 text-center md:text-left">
                <div className="flex flex-wrap items-center justify-center md:justify-start gap-2">
                  <span className="px-2.5 py-0.5 rounded-full text-[10px] font-orbitron font-bold uppercase tracking-widest bg-sky-500/20 text-sky-300 border border-sky-400/40 flex items-center gap-1">
                    <MonitorPlay className="w-3 h-3" />
                    <span>BIG PICTURE SPOTLIGHT</span>
                  </span>
                  <span className="px-2.5 py-0.5 rounded-full text-[10px] font-tech font-bold bg-blue-900/70 text-blue-200 border border-blue-500/30">
                    {focusedConsole.manufacturer}
                  </span>
                  {focusedConsole.releaseYear && (
                    <span className="px-2.5 py-0.5 rounded-full text-[10px] font-tech font-bold bg-slate-900/80 text-sky-200 border border-sky-500/20">
                      {focusedConsole.releaseYear}
                    </span>
                  )}
                </div>

                <div>
                  <h2 className="font-orbitron font-black text-2xl sm:text-3xl lg:text-4xl tracking-wide text-white drop-shadow-[0_2px_16px_rgba(56,189,248,0.45)]">
                    {focusedConsole.name}
                  </h2>
                  <p className="text-xs sm:text-sm text-sky-200/80 font-tech mt-1 max-w-2xl line-clamp-2">
                    {focusedConsole.description ||
                      `${focusedConsole.shortName} • ${focusedConsole.generation || 'Retro & Classic Console'} siap dimainkan langsung di browser.`}
                  </p>
                </div>

                <div className="flex flex-wrap items-center justify-center md:justify-start gap-3 pt-1">
                  <button
                    onClick={() => {
                      playClickSound();
                      onSelectConsole(focusedConsole);
                    }}
                    className="px-6 py-2.5 rounded-2xl font-orbitron font-black text-xs sm:text-sm tracking-wider text-white bg-gradient-to-r from-blue-600 via-sky-500 to-cyan-500 hover:from-blue-500 hover:to-cyan-400 border border-sky-300/60 shadow-[0_0_25px_rgba(56,189,248,0.55)] hover:shadow-[0_0_35px_rgba(56,189,248,0.8)] transition-all transform hover:scale-[1.03] active:scale-95 flex items-center gap-2 cursor-pointer"
                  >
                    <Play className="w-4 h-4 fill-current" />
                    <span>BUKA KONSOL</span>
                  </button>

                  <div className="px-3.5 py-2 rounded-2xl bg-[#071428]/90 border border-blue-500/30 text-xs font-tech text-sky-200 flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5 text-sky-400" />
                    <span>
                      <strong className="text-white">
                        {focusedConsole.gameLinks?.length || 1}
                      </strong>{' '}
                      Game Tersedia
                    </span>
                  </div>

                  {/* Quick Prev/Next Controls */}
                  {filteredConsoles.length > 1 && (
                    <div className="hidden sm:flex items-center gap-1.5 ml-1">
                      <button
                        onClick={() => {
                          playClickSound();
                          setFocusedIndex(
                            (safeIndex - 1 + filteredConsoles.length) %
                              filteredConsoles.length
                          );
                        }}
                        className="p-2 rounded-xl bg-blue-950/80 hover:bg-blue-800/80 text-sky-300 border border-sky-500/30 transition-colors cursor-pointer"
                        title="Konsol Sebelumnya (←)"
                      >
                        <ChevronLeft className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => {
                          playClickSound();
                          setFocusedIndex(
                            (safeIndex + 1) % filteredConsoles.length
                          );
                        }}
                        className="p-2 rounded-xl bg-blue-950/80 hover:bg-blue-800/80 text-sky-300 border border-sky-500/30 transition-colors cursor-pointer"
                        title="Konsol Berikutnya (→)"
                      >
                        <ChevronRight className="w-4 h-4" />
                      </button>
                    </div>
                  )}
                </div>
              </div>

              {/* Right: Big Picture Console Showcase Emblem */}
              <div className="w-full md:w-72 lg:w-80 h-36 sm:h-44 rounded-2xl bg-gradient-to-br from-[#0e274d]/90 to-[#061226]/95 border border-sky-400/35 shadow-[inset_0_0_30px_rgba(56,189,248,0.2)] flex items-center justify-center p-5 relative overflow-hidden shrink-0">
                <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(56,189,248,0.28),transparent_70%)]" />
                {focusedConsole.logoUrl ? (
                  <img
                    src={focusedConsole.logoUrl}
                    alt={`${focusedConsole.name} Logo`}
                    className="max-h-24 sm:max-h-28 max-w-[85%] object-contain relative z-10 drop-shadow-[0_6px_18px_rgba(0,0,0,0.85)]"
                    onError={(e) => {
                      e.target.style.display = 'none';
                      if (e.target.nextSibling)
                        e.target.nextSibling.style.display = 'flex';
                    }}
                  />
                ) : null}
                <div
                  className={`flex-col items-center justify-center relative z-10 ${
                    focusedConsole.logoUrl ? 'hidden' : 'flex'
                  }`}
                >
                  <Gamepad2 className="w-12 h-12 text-sky-400 mb-1.5 drop-shadow-[0_0_12px_rgba(56,189,248,0.75)]" />
                  <span className="font-orbitron font-black text-xl tracking-widest text-white">
                    {focusedConsole.shortName}
                  </span>
                </div>
                <span className="absolute bottom-2.5 right-3 text-[10px] font-orbitron font-bold text-sky-300/70">
                  {safeIndex + 1} / {filteredConsoles.length}
                </span>
              </div>
            </div>
          </section>
        )}

        {/* FILTER BAR: Big Picture Category Tabs & Search */}
        <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3 bg-[#071428]/85 backdrop-blur-md border border-blue-500/25 rounded-2xl p-3">
          {/* Category Pills */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 md:pb-0">
            {MANUFACTURER_TABS.map((tab) => {
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => {
                    playClickSound();
                    setActiveTab(tab.id);
                  }}
                  className={`px-3.5 py-2 rounded-xl text-xs font-orbitron font-bold whitespace-nowrap transition-all cursor-pointer border ${
                    active
                      ? 'bg-gradient-to-r from-blue-600 to-sky-500 text-white border-sky-300/60 shadow-[0_0_16px_rgba(56,189,248,0.45)]'
                      : 'bg-[#0a1b36]/80 text-sky-200/75 border-blue-500/20 hover:text-white hover:border-sky-400/40'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          {/* Search Input */}
          <div className="relative w-full md:w-80 shrink-0">
            <Search className="w-4 h-4 text-sky-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              ref={searchInputRef}
              type="text"
              placeholder="Cari console atau game... (Tekan /)"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-[#040e1f] border border-blue-500/30 rounded-xl pl-10 pr-8 py-2 text-xs text-white placeholder:text-sky-300/40 focus:outline-none focus:border-sky-400 focus:ring-1 focus:ring-sky-400/50 font-tech"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-sky-300/60 hover:text-white cursor-pointer"
                title="Bersihkan pencarian"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>

        {/* BIG PICTURE CONSOLE SHELF / GRID */}
        {filteredConsoles.length === 0 ? (
          <div className="rounded-3xl border border-blue-500/25 bg-[#071428]/80 p-12 text-center space-y-2">
            <Layers className="w-10 h-10 text-sky-400/70 mx-auto" />
            <p className="font-orbitron font-bold text-sm text-white">
              Konsol atau game tidak ditemukan
            </p>
            <p className="text-xs font-tech text-sky-300/70">
              Coba kata kunci lain atau pilih tab &quot;Semua Konsol&quot;.
            </p>
          </div>
        ) : (
          <div
            ref={gridRef}
            className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4 pb-2"
          >
            {filteredConsoles.map((c, idx) => {
              const isFocused = idx === safeIndex;

              return (
                <div
                  key={c.id}
                  ref={(el) => (cardRefs.current[idx] = el)}
                  onMouseEnter={() => setFocusedIndex(idx)}
                  onClick={() => {
                    playClickSound();
                    setFocusedIndex(idx);
                    onSelectConsole(c);
                  }}
                  className={`group relative rounded-2xl p-3.5 transition-all duration-200 cursor-pointer flex flex-col justify-between overflow-hidden border ${
                    isFocused
                      ? 'bg-gradient-to-b from-[#112d57] to-[#081933] border-sky-400 ring-2 ring-sky-400/60 shadow-[0_0_28px_rgba(56,189,248,0.45)] -translate-y-1.5 scale-[1.03] z-10'
                      : 'bg-[#08162c]/90 border-blue-500/25 hover:border-sky-400/70 hover:bg-[#0d2244]/90'
                  }`}
                >
                  {/* Top Blue Focus Bar */}
                  <div
                    className={`absolute top-0 left-0 right-0 h-1 transition-opacity ${
                      isFocused
                        ? 'opacity-100 bg-gradient-to-r from-blue-400 via-sky-300 to-cyan-400'
                        : 'opacity-0 group-hover:opacity-60 bg-sky-500'
                    }`}
                  />

                  {/* Tile Artwork / Logo */}
                  <div>
                    <div
                      className={`w-full h-24 rounded-xl border flex items-center justify-center p-3 mb-3 relative overflow-hidden transition-all ${
                        isFocused
                          ? 'bg-[#061226] border-sky-400/45 shadow-[inset_0_0_20px_rgba(56,189,248,0.22)]'
                          : 'bg-[#050f20] border-blue-500/20'
                      }`}
                    >
                      <div
                        className={`absolute inset-0 transition-opacity blur-md ${
                          isFocused ? 'opacity-45' : 'opacity-15 group-hover:opacity-35'
                        }`}
                        style={{
                          background:
                            'radial-gradient(circle at center, rgba(56,189,248,0.65) 0%, transparent 75%)',
                        }}
                      />

                      {c.logoUrl ? (
                        <img
                          src={c.logoUrl}
                          alt={`${c.name} Logo`}
                          className="max-h-14 max-w-[85%] object-contain relative z-10 drop-shadow-[0_3px_10px_rgba(0,0,0,0.85)] group-hover:scale-105 transition-transform"
                          onError={(e) => {
                            e.target.style.display = 'none';
                            if (e.target.nextSibling)
                              e.target.nextSibling.style.display = 'flex';
                          }}
                        />
                      ) : null}

                      <div
                        className={`w-full h-full flex-col items-center justify-center relative z-10 ${
                          c.logoUrl ? 'hidden' : 'flex'
                        }`}
                      >
                        <Gamepad2 className="w-7 h-7 text-sky-400 mb-1" />
                        <span className="font-orbitron font-black text-xs tracking-wider text-white uppercase">
                          {c.shortName}
                        </span>
                      </div>

                      {c.releaseYear && (
                        <span className="absolute bottom-1.5 right-1.5 px-1.5 py-0.5 rounded text-[9px] font-tech font-bold bg-[#040c1a]/95 text-sky-300 border border-blue-500/25 z-10">
                          {c.releaseYear}
                        </span>
                      )}
                    </div>

                    {/* Title & Manufacturer */}
                    <div className="space-y-1">
                      <div className="flex items-center justify-between gap-1">
                        <span className="font-orbitron font-black text-xs sm:text-sm tracking-wider text-white truncate">
                          {c.shortName}
                        </span>
                        <span className="px-1.5 py-0.5 rounded text-[9px] font-tech font-bold bg-blue-900/60 text-sky-300 border border-sky-500/30 shrink-0">
                          {c.manufacturer}
                        </span>
                      </div>
                      <h4 className="text-[11px] font-tech font-semibold text-sky-100/85 truncate">
                        {c.name}
                      </h4>
                    </div>
                  </div>

                  {/* Bottom Bar */}
                  <div className="pt-2.5 mt-2.5 border-t border-blue-500/20 flex items-center justify-between">
                    <span className="text-[10px] font-tech text-sky-300 flex items-center gap-1">
                      <Sparkles className="w-3 h-3 text-sky-400" />
                      {c.gameLinks?.length || 1} Game
                    </span>

                    <span
                      className={`px-2.5 py-1 rounded-lg text-[10px] font-orbitron font-bold flex items-center gap-1 transition-all ${
                        isFocused
                          ? 'bg-sky-500 text-slate-950 shadow-[0_0_14px_rgba(56,189,248,0.65)]'
                          : 'bg-blue-900/60 text-sky-200 border border-blue-500/30 group-hover:bg-sky-500 group-hover:text-slate-950'
                      }`}
                    >
                      <Play className="w-2.5 h-2.5 fill-current" />
                      <span>MAIN</span>
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* BIG PICTURE CONTROLLER / KEYBOARD HINT FOOTER */}
      <footer className="hidden sm:flex max-w-[1600px] w-full mx-auto items-center justify-between px-4 py-2.5 rounded-2xl bg-[#061226]/90 border border-blue-500/20 text-[11px] font-tech text-sky-200/80">
        <div className="flex items-center gap-4">
          <span className="flex items-center gap-1.5">
            <kbd className="px-1.5 py-0.5 rounded bg-blue-950 border border-sky-400/40 text-sky-300 font-orbitron text-[10px]">
              ←↑↓→
            </kbd>
            <span>Navigasi</span>
          </span>
          <span className="flex items-center gap-1.5">
            <kbd className="px-1.5 py-0.5 rounded bg-blue-950 border border-sky-400/40 text-sky-300 font-orbitron text-[10px]">
              ENTER
            </kbd>
            <span>Buka Konsol</span>
          </span>
          <span className="flex items-center gap-1.5">
            <kbd className="px-1.5 py-0.5 rounded bg-blue-950 border border-sky-400/40 text-sky-300 font-orbitron text-[10px]">
              /
            </kbd>
            <span>Cari</span>
          </span>
        </div>
        <div className="text-sky-300/70">
          GAMEPORTAL BIG PICTURE • BLUE EDITION
        </div>
      </footer>
    </div>
  );
};

export default ConsoleFlexWrapList;
