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
  Star,
  ExternalLink,
  FolderOpen,
} from 'lucide-react';
import { playClickSound } from '../utils/audioSystem';
import { resolveGameUrl } from '../utils/urlHelper';

const MANUFACTURER_TABS = [
  { id: 'ALL', label: 'Semua Game' },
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

const ConsoleFlexWrapList = ({ consoles = [], onSelectConsole, onLaunchGame }) => {
  const [activeTab, setActiveTab] = useState('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [focusedIndex, setFocusedIndex] = useState(0);
  const searchInputRef = useRef(null);
  const cardRefs = useRef([]);
  const gridRef = useRef(null);

  // Flatten all games from all consoles into a unified Big Picture game library
  const allGames = useMemo(() => {
    const list = [];
    consoles.forEach((c) => {
      const games = c.gameLinks || [];
      games.forEach((g) => {
        list.push({
          ...g,
          console: c,
        });
      });
    });
    // Sort featured games first, then by rating/id
    return list.sort((a, b) => {
      if (Boolean(b.isFeatured) !== Boolean(a.isFeatured)) {
        return b.isFeatured ? 1 : -1;
      }
      return (b.rating || 0) - (a.rating || 0);
    });
  }, [consoles]);

  const filteredGames = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return allGames.filter((g) => {
      const c = g.console || {};
      const matchesTab =
        activeTab === 'ALL' || getManufacturerGroup(c.manufacturer) === activeTab;
      if (!matchesTab) return false;
      if (!q) return true;
      return (
        (g.title || '').toLowerCase().includes(q) ||
        (g.genre || '').toLowerCase().includes(q) ||
        (c.name || '').toLowerCase().includes(q) ||
        (c.shortName || '').toLowerCase().includes(q) ||
        (c.manufacturer || '').toLowerCase().includes(q)
      );
    });
  }, [allGames, activeTab, searchQuery]);

  // Reset focus index when filter changes
  useEffect(() => {
    setFocusedIndex(0);
  }, [activeTab, searchQuery]);

  const safeIndex =
    filteredGames.length > 0
      ? Math.min(focusedIndex, filteredGames.length - 1)
      : 0;
  const focusedGame = filteredGames[safeIndex] || null;

  const launchGame = (gameItem) => {
    if (!gameItem) return;
    playClickSound();
    if (onLaunchGame) {
      onLaunchGame(gameItem.console, gameItem);
    } else if (onSelectConsole) {
      onSelectConsole(gameItem.console);
    }
  };

  // Estimate columns for Up/Down arrow navigation
  const getGridColumns = () => {
    if (!gridRef.current) return 5;
    const width = gridRef.current.clientWidth;
    if (width >= 1280) return 5;
    if (width >= 1024) return 4;
    if (width >= 768) return 3;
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

      if (filteredGames.length === 0) return;

      const cols = getGridColumns();
      if (e.key === 'ArrowRight') {
        e.preventDefault();
        setFocusedIndex((prev) => (prev + 1) % filteredGames.length);
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        setFocusedIndex((prev) =>
          (prev - 1 + filteredGames.length) % filteredGames.length
        );
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        setFocusedIndex((prev) =>
          Math.min(prev + cols, filteredGames.length - 1)
        );
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setFocusedIndex((prev) => Math.max(prev - cols, 0));
      } else if (e.key === 'Enter' && focusedGame) {
        e.preventDefault();
        launchGame(focusedGame);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [filteredGames, focusedGame]);

  // Scroll focused card into view smoothly
  useEffect(() => {
    const el = cardRefs.current[safeIndex];
    if (el && typeof el.scrollIntoView === 'function') {
      el.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'nearest' });
    }
  }, [safeIndex]);

  const getGameCover = (g) => g?.coverImage || g?.console?.coverImage || null;

  return (
    <div className="min-h-full flex flex-col justify-between px-4 sm:px-6 lg:px-10 py-5 gap-5">
      <div className="space-y-5 max-w-[1600px] w-full mx-auto">
        {/* HERO SPOTLIGHT BANNER: FEATURED / FOCUSED GAME */}
        {focusedGame && (
          <section className="relative rounded-3xl overflow-hidden border border-sky-400/30 bg-gradient-to-br from-[#0b1f3d]/95 via-[#081730]/95 to-[#050f22]/95 shadow-[0_20px_60px_-15px_rgba(14,165,233,0.35)] p-5 sm:p-7 transition-all duration-300">
            {/* Ambient Blue Glow Orbs */}
            <div className="pointer-events-none absolute -top-24 -right-24 w-80 h-80 rounded-full bg-sky-500/20 blur-3xl" />
            <div className="pointer-events-none absolute -bottom-24 -left-16 w-72 h-72 rounded-full bg-blue-600/25 blur-3xl" />

            <div className="relative z-10 flex flex-col md:flex-row items-center justify-between gap-6">
              {/* Left: Game Info & Launch CTA */}
              <div className="flex-1 space-y-3 text-center md:text-left">
                <div className="flex flex-wrap items-center justify-center md:justify-start gap-2">
                  <span className="px-2.5 py-0.5 rounded-full text-[10px] font-orbitron font-bold uppercase tracking-widest bg-sky-500/20 text-sky-300 border border-sky-400/40 flex items-center gap-1">
                    <MonitorPlay className="w-3 h-3" />
                    <span>GAME SPOTLIGHT</span>
                  </span>
                  <span className="px-2.5 py-0.5 rounded-full text-[10px] font-orbitron font-bold bg-blue-600/80 text-white border border-sky-400/40">
                    {focusedGame.console?.shortName}
                  </span>
                  <span className="px-2.5 py-0.5 rounded-full text-[10px] font-tech font-bold bg-blue-900/70 text-blue-200 border border-blue-500/30">
                    {focusedGame.genre || 'Action'}
                  </span>
                  <span className="px-2.5 py-0.5 rounded-full text-[10px] font-tech font-bold bg-slate-900/80 text-amber-300 border border-amber-500/30 flex items-center gap-1">
                    <Star className="w-3 h-3 fill-current" />
                    {focusedGame.rating || 5.0}
                  </span>
                </div>

                <div>
                  <h2 className="font-orbitron font-black text-2xl sm:text-3xl lg:text-4xl tracking-wide text-white drop-shadow-[0_2px_16px_rgba(56,189,248,0.45)]">
                    {focusedGame.title}
                  </h2>
                  <p className="text-xs sm:text-sm text-sky-200/80 font-tech mt-1 max-w-2xl line-clamp-2">
                    {focusedGame.description ||
                      `Mainkan ${focusedGame.title} (${focusedGame.console?.name}) langsung di browser.`}
                  </p>
                </div>

                <div className="flex flex-wrap items-center justify-center md:justify-start gap-2.5 pt-1">
                  <button
                    onClick={() => launchGame(focusedGame)}
                    className="px-6 py-2.5 rounded-2xl font-orbitron font-black text-xs sm:text-sm tracking-wider text-white bg-gradient-to-r from-blue-600 via-sky-500 to-cyan-500 hover:from-blue-500 hover:to-cyan-400 border border-sky-300/60 shadow-[0_0_25px_rgba(56,189,248,0.55)] hover:shadow-[0_0_35px_rgba(56,189,248,0.8)] transition-all transform hover:scale-[1.03] active:scale-95 flex items-center gap-2 cursor-pointer"
                  >
                    <Play className="w-4 h-4 fill-current" />
                    <span>MAINKAN SEKARANG</span>
                  </button>

                  <a
                    href={resolveGameUrl(focusedGame.embedUrl)}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={playClickSound}
                    className="px-4 py-2.5 rounded-2xl bg-[#071428]/90 hover:bg-blue-900/70 border border-sky-400/35 text-xs font-orbitron font-bold text-sky-200 hover:text-white flex items-center gap-1.5 transition-all"
                    title="Buka di Tab Baru"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                    <span>Tab Baru</span>
                  </a>

                  {onSelectConsole && focusedGame.console && (
                    <button
                      onClick={() => {
                        playClickSound();
                        onSelectConsole(focusedGame.console);
                      }}
                      className="px-3.5 py-2.5 rounded-2xl bg-[#071428]/90 hover:bg-blue-900/70 border border-blue-500/30 text-xs font-tech font-bold text-sky-300 hover:text-white flex items-center gap-1.5 transition-all cursor-pointer"
                      title={`Lihat semua game ${focusedGame.console.name}`}
                    >
                      <FolderOpen className="w-3.5 h-3.5" />
                      <span>Konsol {focusedGame.console.shortName}</span>
                    </button>
                  )}

                  {filteredGames.length > 1 && (
                    <div className="hidden sm:flex items-center gap-1.5 ml-1">
                      <button
                        onClick={() => {
                          playClickSound();
                          setFocusedIndex(
                            (safeIndex - 1 + filteredGames.length) %
                              filteredGames.length
                          );
                        }}
                        className="p-2 rounded-xl bg-blue-950/80 hover:bg-blue-800/80 text-sky-300 border border-sky-500/30 transition-colors cursor-pointer"
                        title="Game Sebelumnya (←)"
                      >
                        <ChevronLeft className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => {
                          playClickSound();
                          setFocusedIndex(
                            (safeIndex + 1) % filteredGames.length
                          );
                        }}
                        className="p-2 rounded-xl bg-blue-950/80 hover:bg-blue-800/80 text-sky-300 border border-sky-500/30 transition-colors cursor-pointer"
                        title="Game Berikutnya (→)"
                      >
                        <ChevronRight className="w-4 h-4" />
                      </button>
                    </div>
                  )}
                </div>
              </div>

              {/* Right: Big Picture Game Cover Showcase */}
              <div className="w-full md:w-80 lg:w-96 h-44 sm:h-48 rounded-2xl bg-gradient-to-br from-[#0e274d]/90 to-[#061226]/95 border border-sky-400/40 shadow-[0_10px_35px_rgba(14,165,233,0.3)] flex items-center justify-center relative overflow-hidden shrink-0">
                {getGameCover(focusedGame) ? (
                  <img
                    src={getGameCover(focusedGame)}
                    alt={focusedGame.title}
                    className="w-full h-full object-cover"
                    onError={(e) => {
                      e.currentTarget.style.display = 'none';
                      if (e.currentTarget.nextSibling)
                        e.currentTarget.nextSibling.style.display = 'flex';
                    }}
                  />
                ) : null}
                <div
                  className={`w-full h-full flex-col items-center justify-center p-5 relative z-10 ${
                    getGameCover(focusedGame) ? 'hidden' : 'flex'
                  }`}
                >
                  <Gamepad2 className="w-12 h-12 text-sky-400 mb-2 drop-shadow-[0_0_12px_rgba(56,189,248,0.75)]" />
                  <span className="font-orbitron font-black text-base text-center text-white">
                    {focusedGame.title}
                  </span>
                </div>
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#050f22]/85 via-transparent to-transparent" />
                <span className="absolute bottom-2.5 right-3 px-2 py-0.5 rounded-lg bg-[#050f22]/85 border border-sky-400/30 text-[10px] font-orbitron font-bold text-sky-200 z-10">
                  {safeIndex + 1} / {filteredGames.length}
                </span>
              </div>
            </div>
          </section>
        )}

        {/* FILTER BAR: Big Picture Category Tabs & Search */}
        <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3 bg-[#071428]/85 backdrop-blur-md border border-blue-500/25 rounded-2xl p-3">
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

          <div className="relative w-full md:w-80 shrink-0">
            <Search className="w-4 h-4 text-sky-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              ref={searchInputRef}
              type="text"
              placeholder="Cari judul game atau konsol... (Tekan /)"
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

        {/* BIG PICTURE ALL-GAMES GRID */}
        {filteredGames.length === 0 ? (
          <div className="rounded-3xl border border-blue-500/25 bg-[#071428]/80 p-12 text-center space-y-2">
            <Layers className="w-10 h-10 text-sky-400/70 mx-auto" />
            <p className="font-orbitron font-bold text-sm text-white">
              Game tidak ditemukan
            </p>
            <p className="text-xs font-tech text-sky-300/70">
              Coba kata kunci lain atau pilih tab &quot;Semua Game&quot;.
            </p>
          </div>
        ) : (
          <div
            ref={gridRef}
            className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4 pb-2"
          >
            {filteredGames.map((g, idx) => {
              const isFocused = idx === safeIndex;
              const coverSrc = getGameCover(g);

              return (
                <div
                  key={g.id || `${g.console?.id}-${idx}`}
                  ref={(el) => (cardRefs.current[idx] = el)}
                  onMouseEnter={() => setFocusedIndex(idx)}
                  onClick={() => {
                    setFocusedIndex(idx);
                    launchGame(g);
                  }}
                  className={`group relative rounded-2xl overflow-hidden transition-all duration-200 cursor-pointer flex flex-col justify-between border ${
                    isFocused
                      ? 'bg-gradient-to-b from-[#112d57] to-[#081933] border-sky-400 ring-2 ring-sky-400/60 shadow-[0_0_28px_rgba(56,189,248,0.45)] -translate-y-1.5 scale-[1.03] z-10'
                      : 'bg-[#08162c]/90 border-blue-500/25 hover:border-sky-400/70 hover:bg-[#0d2244]/90'
                  }`}
                >
                  {/* Game Cover Artwork */}
                  <div className="w-full h-36 sm:h-40 bg-[#050f20] relative overflow-hidden border-b border-blue-500/20">
                    {coverSrc ? (
                      <img
                        src={coverSrc}
                        alt={g.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                        onError={(e) => {
                          e.currentTarget.style.display = 'none';
                          if (e.currentTarget.nextSibling)
                            e.currentTarget.nextSibling.style.display = 'flex';
                        }}
                      />
                    ) : null}

                    {/* Fallback if cover fails or missing */}
                    <div
                      className={`w-full h-full flex-col items-center justify-center p-3 bg-gradient-to-br from-[#0d2549] to-[#050f20] ${
                        coverSrc ? 'hidden' : 'flex'
                      }`}
                    >
                      {g.console?.logoUrl ? (
                        <img
                          src={g.console.logoUrl}
                          alt={g.console.shortName}
                          className="max-h-12 max-w-[75%] object-contain opacity-85 mb-1"
                        />
                      ) : (
                        <Gamepad2 className="w-8 h-8 text-sky-400 mb-1" />
                      )}
                      <span className="font-orbitron font-bold text-[10px] text-sky-200/80 text-center line-clamp-1">
                        {g.title}
                      </span>
                    </div>

                    <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#08162c] via-transparent to-transparent opacity-80" />

                    {/* Console Badge (Top Left) */}
                    <span className="absolute top-2 left-2 px-2 py-0.5 rounded-md text-[9px] font-orbitron font-bold bg-[#050f22]/90 text-sky-300 border border-sky-400/40 backdrop-blur-sm">
                      {g.console?.shortName}
                    </span>

                    {/* Rating Badge (Top Right) */}
                    <span className="absolute top-2 right-2 px-1.5 py-0.5 rounded-md text-[9px] font-tech font-bold bg-[#050f22]/90 text-amber-300 border border-amber-400/30 flex items-center gap-0.5">
                      <Star className="w-2.5 h-2.5 fill-current" />
                      {g.rating || 5.0}
                    </span>
                  </div>

                  {/* Card Body */}
                  <div className="p-3.5 flex-1 flex flex-col justify-between gap-2.5">
                    <div>
                      <h4 className="font-orbitron font-bold text-xs sm:text-sm text-white group-hover:text-sky-300 transition-colors line-clamp-1">
                        {g.title}
                      </h4>
                      <p className="text-[11px] font-tech text-sky-200/65 line-clamp-1 mt-0.5">
                        {g.genre || 'Action'} • {g.console?.name}
                      </p>
                    </div>

                    <div className="pt-2 border-t border-blue-500/20 flex items-center justify-between">
                      <span className="text-[10px] font-tech text-sky-300/80 flex items-center gap-1">
                        <Sparkles className="w-3 h-3 text-sky-400" />
                        {g.playCount || 0}x main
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
            <span>Navigasi Game</span>
          </span>
          <span className="flex items-center gap-1.5">
            <kbd className="px-1.5 py-0.5 rounded bg-blue-950 border border-sky-400/40 text-sky-300 font-orbitron text-[10px]">
              ENTER
            </kbd>
            <span>Mainkan</span>
          </span>
          <span className="flex items-center gap-1.5">
            <kbd className="px-1.5 py-0.5 rounded bg-blue-950 border border-sky-400/40 text-sky-300 font-orbitron text-[10px]">
              /
            </kbd>
            <span>Cari</span>
          </span>
        </div>
        <div className="text-sky-300/70">
          {filteredGames.length} GAME TERSEDIA • BIG PICTURE BLUE EDITION
        </div>
      </footer>
    </div>
  );
};

export default ConsoleFlexWrapList;
