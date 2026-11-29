import React, { useState } from 'react';
import { 
  X, 
  Gamepad2, 
  Globe, 
  Database, 
  Play, 
  ExternalLink, 
  Plus, 
  Sparkles, 
  Star, 
  Tv, 
  Layers, 
  Compass,
  Flame,
  CheckCircle2,
  Lock,
  ShieldCheck
} from 'lucide-react';
import { playClickSound, playLaunchSound } from '../utils/audioSystem';
import { resolveGameUrl } from '../utils/urlHelper';

// Helper pemetaan URL kategori spesifik ke https://playretrogames.online/
const getPlayRetroGamesCategoryUrl = (consoleItem) => {
  const slug = (consoleItem?.slug || '').toLowerCase();
  const shortName = (consoleItem?.shortName || '').toLowerCase();
  const name = (consoleItem?.name || '').toLowerCase();

  // Mapping spesifik sesuai struktur kategori playretrogames.online
  const categoryMap = {
    ps2: 'https://playretrogames.online/category/ps2/',
    ps1: 'https://playretrogames.online/category/ps1/',
    psx: 'https://playretrogames.online/category/ps1/',
    arcade: 'https://playretrogames.online/category/arcade/',
    neogeo: 'https://playretrogames.online/category/arcade/',
    'neo-geo-cd': 'https://playretrogames.online/category/arcade/',
    'neo-geo-pocket': 'https://playretrogames.online/category/arcade/',
    psp: 'https://playretrogames.online/category/psp/',
    gba: 'https://playretrogames.online/category/gameboy-advance/',
    'game-boy-advance': 'https://playretrogames.online/category/gameboy-advance/',
    gbc: 'https://playretrogames.online/category/gameboy-color/',
    'game-boy-color': 'https://playretrogames.online/category/gameboy-color/',
    gb: 'https://playretrogames.online/category/gameboy/',
    'game-boy': 'https://playretrogames.online/category/gameboy/',
    nes: 'https://playretrogames.online/category/nes/',
    snes: 'https://playretrogames.online/category/snes/',
    n64: 'https://playretrogames.online/category/nintendo-64/',
    nds: 'https://playretrogames.online/category/nintendo-ds/',
    'sega-mega-drive': 'https://playretrogames.online/category/sega-genesis/',
    genesis: 'https://playretrogames.online/category/sega-genesis/',
    'sega-saturn': 'https://playretrogames.online/category/sega-saturn/',
    'sega-32x': 'https://playretrogames.online/category/sega-32x/',
    'sega-cd': 'https://playretrogames.online/category/sega-cd/',
    'game-gear': 'https://playretrogames.online/category/game-gear/',
    'master-system': 'https://playretrogames.online/category/sega-master-system/',
    atari2600: 'https://playretrogames.online/category/atari-2600/',
    gamecube: 'https://playretrogames.online/category/gamecube/',
  };

  if (categoryMap[slug]) return categoryMap[slug];
  if (categoryMap[shortName]) return categoryMap[shortName];

  for (const [key, url] of Object.entries(categoryMap)) {
    if (slug.includes(key) || shortName.includes(key) || name.includes(key)) {
      return url;
    }
  }

  return `https://playretrogames.online/?s=${encodeURIComponent(consoleItem?.shortName || consoleItem?.name || '')}`;
};

const ConsoleDetailModal = ({ 
  consoleData, 
  isAdmin = false,
  onRequireAdminLogin,
  onClose, 
  onLaunchGame, 
  onOpenManageLinks 
}) => {
  const [activeTab, setActiveTab] = useState('database'); // 'database' | 'explore'

  if (!consoleData) return null;

  const gameList = consoleData.gameLinks || [];
  const themeColor = consoleData.themeColor || '#00f0ff';
  const playRetroGamesCategoryUrl = getPlayRetroGamesCategoryUrl(consoleData);

  // Daftar portal game luar (Khusus PlayRetroGames.online sesuai permintaan user)
  const explorePortals = [
    {
      id: 'playretrogames-category',
      title: `PlayRetroGames.online - Kategori ${consoleData.shortName}`,
      provider: 'PlayRetroGames.online (Kategori Spesifik)',
      description: `Katalog game & ROM online khusus konsol ${consoleData.name} di playretrogames.online. Bisa dimainkan langsung di iframe atau buka link kategori aslinya.`,
      url: playRetroGamesCategoryUrl,
      tag: 'Kategori Resmi',
      isDefault: true,
    },
    {
      id: 'playretrogames-home',
      title: `PlayRetroGames.online - Portal Utama`,
      provider: 'PlayRetroGames.online (All Consoles)',
      description: `Jelajahi seluruh kategori retro console, koleksi game arcade, PS1, PS2, Nintendo, dan SEGA di portal utama https://playretrogames.online/.`,
      url: 'https://playretrogames.online/',
      tag: 'Portal Lengkap',
    },
    {
      id: 'default-hub',
      title: `${consoleData.shortName} Cloud Web Emulator`,
      provider: 'EmulatorJS Web Player',
      description: `Server emulator online langsung untuk menjalankan game ${consoleData.name} dengan controller keyboard/gamepad.`,
      url: consoleData.defaultIframeUrl,
      tag: 'Cloud Player',
    },
    {
      id: 'emulatorgames',
      title: `EmulatorGames.online (${consoleData.shortName})`,
      provider: 'Emulator Games Online',
      description: `Katalog game populer dan save state cloud untuk konsol ${consoleData.name}.`,
      url: `https://emulatorgames.online/search?q=${encodeURIComponent(consoleData.shortName || consoleData.name)}`,
      tag: 'Web Player',
    },
  ];

  const handleLaunchGame = (game) => {
    playLaunchSound();
    onLaunchGame(consoleData, game);
  };

  const handleLaunchPortalIframe = (portal) => {
    playLaunchSound();
    onLaunchGame(consoleData, {
      title: portal.title,
      embedUrl: portal.url,
      genre: 'Web Portal',
      rating: 5.0,
      description: portal.description,
    });
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-3 sm:p-5 animate-in fade-in duration-200 select-none">
      <div 
        className="w-full max-w-4xl max-h-[92vh] bg-gaming-darkest border rounded-3xl shadow-2xl flex flex-col overflow-hidden animate-in zoom-in-95 duration-200 relative"
        style={{
          borderColor: `${themeColor}66`,
          boxShadow: `0 0 50px -10px ${themeColor}55, inset 0 0 25px -15px ${themeColor}22`,
        }}
      >
        {/* Top Accent Glowing Bar */}
        <div 
          className="h-1.5 w-full shrink-0 shadow-lg" 
          style={{ 
            background: `linear-gradient(90deg, transparent, ${themeColor}, transparent)`,
            boxShadow: `0 0 15px ${themeColor}`
          }}
        />

        {/* Modal Header */}
        <div className="p-4 sm:p-6 bg-slate-900/90 border-b border-slate-800 flex items-center justify-between gap-4 shrink-0">
          <div className="flex items-center gap-3.5 sm:gap-4 min-w-0">
            {/* Logo Console */}
            <div 
              className="w-14 h-14 sm:w-16 sm:h-16 rounded-2xl bg-slate-950 p-2 flex items-center justify-center shrink-0 shadow-inner relative overflow-hidden border"
              style={{ borderColor: `${themeColor}55` }}
            >
              <div 
                className="absolute inset-0 opacity-25 blur-sm"
                style={{ backgroundColor: themeColor }}
              />
              {consoleData.logoUrl ? (
                <img
                  src={consoleData.logoUrl}
                  alt={consoleData.name}
                  className="max-h-full max-w-full object-contain filter drop-shadow-md relative z-10"
                />
              ) : (
                <Gamepad2 className="w-8 h-8 relative z-10" style={{ color: themeColor }} />
              )}
            </div>

            {/* Title & Badges */}
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h2 
                  className="font-orbitron font-black text-lg sm:text-2xl truncate tracking-wide"
                  style={{
                    color: themeColor,
                    textShadow: `0 0 15px ${themeColor}88`
                  }}
                >
                  {consoleData.name}
                </h2>
                <span 
                  className="px-2.5 py-0.5 rounded-md text-[10px] font-orbitron font-bold text-black shrink-0 shadow-sm"
                  style={{ backgroundColor: themeColor, boxShadow: `0 0 10px ${themeColor}88` }}
                >
                  {consoleData.shortName}
                </span>
                <span className="px-2 py-0.5 rounded-md text-[10px] font-tech font-bold bg-slate-800 text-slate-300 border border-slate-700 shrink-0">
                  {consoleData.manufacturer}
                </span>
              </div>
              <p className="text-xs text-slate-400 font-tech mt-1 line-clamp-1">
                {consoleData.generation || 'Retro Classic'} {consoleData.releaseYear ? `• Rilis Tahun ${consoleData.releaseYear}` : ''}
              </p>
            </div>
          </div>

          {/* Close Button */}
          <button
            onClick={() => {
              playClickSound();
              onClose();
            }}
            className="w-10 h-10 rounded-2xl bg-slate-800/80 hover:bg-red-500/20 text-slate-400 hover:text-red-400 border border-slate-700/60 flex items-center justify-center transition-all cursor-pointer shrink-0"
            title="Tutup Modal (ESC)"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab Switcher (Database vs Explore Web Luar) */}
        <div className="px-4 sm:px-6 pt-3 bg-slate-950/80 border-b border-slate-800 flex items-center gap-2 shrink-0">
          <button
            onClick={() => {
              playClickSound();
              setActiveTab('database');
            }}
            className={`px-4 py-2.5 rounded-t-xl text-xs sm:text-sm font-orbitron font-bold flex items-center gap-2 transition-all border-b-2 cursor-pointer ${
              activeTab === 'database'
                ? 'border-cyan-400 text-cyan-300 bg-slate-900 shadow-sm'
                : 'border-transparent text-slate-400 hover:text-white hover:bg-slate-900/50'
            }`}
          >
            <Database className="w-4 h-4 text-cyan-400" />
            <span>List Game di Database</span>
            <span className="px-1.5 py-0.2 rounded-full text-[10px] bg-cyan-950 text-cyan-300 border border-cyan-500/40">
              {gameList.length}
            </span>
          </button>

          <button
            onClick={() => {
              playClickSound();
              setActiveTab('explore');
            }}
            className={`px-4 py-2.5 rounded-t-xl text-xs sm:text-sm font-orbitron font-bold flex items-center gap-2 transition-all border-b-2 cursor-pointer ${
              activeTab === 'explore'
                ? 'border-purple-400 text-purple-300 bg-slate-900 shadow-sm'
                : 'border-transparent text-slate-400 hover:text-white hover:bg-slate-900/50'
            }`}
          >
            <Globe className="w-4 h-4 text-purple-400" />
            <span>Explore PlayRetroGames.online</span>
            <span className="px-1.5 py-0.2 rounded-full text-[10px] bg-purple-950 text-purple-300 border border-purple-500/40">
              {explorePortals.length} Link
            </span>
          </button>
        </div>

        {/* Tab Body Content (Scrollable) */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4">
          {/* TAB 1: LIST GAME DI DATABASE */}
          {activeTab === 'database' && (
            <div className="space-y-4">
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 pb-2 border-b border-slate-800">
                <div>
                  <h3 className="text-sm font-orbitron font-bold text-white flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-cyan-400" />
                    <span>Game Tersimpan di Database ({gameList.length})</span>
                  </h3>
                  <p className="text-xs text-slate-400 font-tech">
                    Pilih game untuk dimainkan langsung di emulator player atau buka link aslinya.
                  </p>
                </div>

                {/* Tombol Tambah Game: Hanya Tampil Saat Mode Superadmin Aktif */}
                {isAdmin && (
                  <button
                    onClick={() => {
                      playClickSound();
                      onOpenManageLinks(consoleData);
                    }}
                    className="px-3 py-1.5 rounded-xl bg-cyan-950/80 hover:bg-cyan-900 border border-cyan-500/40 text-cyan-300 text-xs font-orbitron font-semibold flex items-center gap-1.5 transition-all cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>+ Tambah Game (Admin)</span>
                  </button>
                )}
              </div>

              {gameList.length === 0 ? (
                <div className="p-8 text-center glass-panel rounded-2xl border border-slate-800">
                  <Gamepad2 className="w-10 h-10 text-slate-600 mx-auto mb-2" />
                  <p className="text-slate-300 font-orbitron text-sm">Belum ada game terdaftar untuk console ini.</p>
                  <p className="text-xs text-slate-500 font-tech mt-1 mb-4">
                    Jelajahi tab "Explore PlayRetroGames.online" untuk memainkan ribuan game online.
                  </p>
                  {isAdmin && (
                    <button
                      onClick={() => onOpenManageLinks(consoleData)}
                      className="px-4 py-2 bg-cyan-500 text-black font-orbitron font-bold text-xs rounded-xl shadow-neon-cyan hover:bg-cyan-400 transition-all cursor-pointer"
                    >
                      + Tambah Link Game ke MySQL
                    </button>
                  )}
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                  {gameList.map((game) => (
                    <div
                      key={game.id}
                      className="group bg-[#081730]/95 hover:bg-[#0d2244]/95 border border-blue-500/25 hover:border-sky-400/70 rounded-2xl overflow-hidden transition-all duration-200 flex flex-col justify-between shadow-sm hover:shadow-[0_0_24px_rgba(56,189,248,0.3)]"
                    >
                      <div>
                        {game.coverImage && (
                          <div className="w-full h-36 bg-[#050f20] overflow-hidden relative border-b border-blue-500/20">
                            <img
                              src={game.coverImage}
                              alt={game.title}
                              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                              onError={(e) => {
                                e.currentTarget.parentElement.style.display = 'none';
                              }}
                            />
                            <div className="absolute inset-0 bg-gradient-to-t from-[#081730] via-transparent to-transparent opacity-70" />
                          </div>
                        )}
                        <div className="p-4">
                        {/* Header Game Card */}
                        <div className="flex items-start justify-between gap-2">
                          <h4 className="font-orbitron font-black text-sm text-white group-hover:text-cyan-300 transition-colors line-clamp-1">
                            {game.title}
                          </h4>
                          <span className="px-2 py-0.5 rounded text-[10px] font-tech font-bold bg-slate-950 text-cyan-400 border border-cyan-500/30 shrink-0">
                            {game.genre || 'Action'}
                          </span>
                        </div>

                        {/* Description */}
                        <p className="text-xs text-slate-400 font-tech mt-1.5 line-clamp-2">
                          {game.description || `Game klasik ${consoleData.name} siap dimainkan di browser.`}
                        </p>

                        {/* Meta Info */}
                        <div className="flex items-center gap-3 mt-3 text-[11px] font-tech text-slate-400">
                          <span className="flex items-center gap-1 text-amber-400">
                            <Star className="w-3 h-3 fill-current" />
                            {game.rating || 5.0}
                          </span>
                          <span>•</span>
                          <span>{game.playCount || 0} Kali Dimainkan</span>
                          {game.isFeatured && (
                            <>
                              <span>•</span>
                              <span className="text-emerald-400 flex items-center gap-1 font-bold">
                                <Flame className="w-3 h-3 fill-current" />
                                Unggulan
                              </span>
                            </>
                          )}
                        </div>
                        </div>
                      </div>

                      {/* Action Buttons: Main di Iframe & Buka Link Luar */}
                      <div className="flex items-center gap-2 px-4 pb-4 pt-3 mt-1 border-t border-blue-500/20">
                        <button
                          onClick={() => handleLaunchGame(game)}
                          className="flex-1 px-3 py-2 bg-gradient-to-r from-cyan-400 to-blue-600 hover:from-cyan-300 hover:to-blue-500 text-black font-orbitron font-bold text-xs rounded-xl shadow-sm flex items-center justify-center gap-1.5 transition-all transform active:scale-95 cursor-pointer"
                        >
                          <Play className="w-3.5 h-3.5 fill-current" />
                          <span>Mainkan di Iframe</span>
                        </button>

                        <a
                          href={resolveGameUrl(game.embedUrl)}
                          target="_blank"
                          rel="noopener noreferrer"
                          onClick={playClickSound}
                          className="px-3 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white rounded-xl border border-slate-700 text-xs font-tech font-bold flex items-center gap-1 transition-all cursor-pointer"
                          title="Buka Hyperlink Sumber Game di Tab Baru"
                        >
                          <ExternalLink className="w-3.5 h-3.5" />
                          <span className="hidden sm:inline">Tab Baru</span>
                        </a>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* TAB 2: EXPLORE PLAYRETROGAMES.ONLINE */}
          {activeTab === 'explore' && (
            <div className="space-y-4">
              <div className="pb-2 border-b border-slate-800">
                <h3 className="text-sm font-orbitron font-bold text-white flex items-center gap-2">
                  <Globe className="w-4 h-4 text-purple-400" />
                  <span>Jelajahi Portal Kategori Spesifik PlayRetroGames.online</span>
                </h3>
                <p className="text-xs text-slate-400 font-tech mt-0.5">
                  Link kategori spesifik untuk <strong>{consoleData.name}</strong> di PlayRetroGames.online. Kamu dapat memainkannya langsung di dalam <strong>Iframe GamePortal</strong> atau membuka di <strong>Tab Baru (Hyperlink)</strong>.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                {explorePortals.map((portal) => (
                  <div
                    key={portal.id}
                    className="bg-slate-900/90 hover:bg-slate-800/90 border border-slate-800 hover:border-purple-500/50 rounded-2xl p-4 transition-all duration-200 flex flex-col justify-between shadow-sm hover:shadow-neon-purple group"
                  >
                    <div>
                      {/* Header Portal */}
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <div className="w-8 h-8 rounded-lg bg-purple-950/80 border border-purple-500/40 flex items-center justify-center text-purple-300 shrink-0">
                            <Compass className="w-4 h-4" />
                          </div>
                          <div>
                            <h4 className="font-orbitron font-black text-xs sm:text-sm text-white group-hover:text-purple-300 transition-colors">
                              {portal.title}
                            </h4>
                            <span className="text-[10px] text-slate-400 font-tech">
                              {portal.provider}
                            </span>
                          </div>
                        </div>

                        <span className="px-2 py-0.5 rounded text-[9px] font-tech font-bold bg-purple-950 text-purple-300 border border-purple-500/40 shrink-0">
                          {portal.tag}
                        </span>
                      </div>

                      {/* Description */}
                      <p className="text-xs text-slate-400 font-tech mt-2.5">
                        {portal.description}
                      </p>

                      {/* Target URL Preview */}
                      <div className="mt-2.5 px-2.5 py-1 rounded-lg bg-slate-950/80 border border-slate-800 text-[10px] text-purple-300 font-mono truncate">
                        🔗 {portal.url}
                      </div>
                    </div>

                    {/* Dua Opsi: Iframe & Hyperlink Tab Baru */}
                    <div className="flex items-center gap-2 pt-3 mt-3 border-t border-slate-800/80">
                      {/* Opsi 1: Mainkan langsung di Iframe GamePortal */}
                      <button
                        onClick={() => handleLaunchPortalIframe(portal)}
                        className="flex-1 px-3 py-2 bg-gradient-to-r from-purple-500 to-indigo-600 hover:from-purple-400 hover:to-indigo-500 text-white font-orbitron font-bold text-xs rounded-xl shadow-neon-purple flex items-center justify-center gap-1.5 transition-all transform active:scale-95 cursor-pointer"
                        title="Jalankan di dalam Iframe GamePortal"
                      >
                        <Tv className="w-3.5 h-3.5" />
                        <span>Buka di Iframe</span>
                      </button>

                      {/* Opsi 2: Buka sebagai Hyperlink Tab Baru */}
                      <a
                        href={portal.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={playClickSound}
                        className="px-3 py-2 bg-slate-800 hover:bg-slate-700 text-purple-300 hover:text-white rounded-xl border border-purple-500/30 text-xs font-tech font-bold flex items-center gap-1 transition-all cursor-pointer"
                        title="Buka Hyperlink Website Asli di Tab Baru"
                      >
                        <ExternalLink className="w-3.5 h-3.5" />
                        <span>Tab Baru (Hyperlink)</span>
                      </a>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Modal Footer */}
        <div className="p-4 bg-slate-950/90 border-t border-slate-800 flex items-center justify-between text-xs text-slate-400 font-tech">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full animate-ping" style={{ backgroundColor: themeColor }} />
            <span className="text-slate-300">Ready to play</span>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => {
                playClickSound();
                onClose();
              }}
              className="px-4 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-orbitron font-semibold transition-all cursor-pointer"
            >
              Tutup
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ConsoleDetailModal;
