import React, { useState, useEffect, useRef } from 'react';
import { 
  X, 
  Maximize2, 
  Minimize2, 
  RotateCw, 
  ExternalLink, 
  Gamepad2, 
  Sparkles, 
  Plus, 
  ListFilter,
  Loader2,
  Tv
} from 'lucide-react';
import api from '../services/api';
import HeaderPrayerClock from './HeaderPrayerClock';
import { playClickSound } from '../utils/audioSystem';
import { resolveGameUrl } from '../utils/urlHelper';

const GameIframeModal = ({ 
  consoleData, 
  initialGame, 
  onClose, 
  onOpenManageLinks, 
  onTriggerAdzanAlert 
}) => {
  const [selectedGame, setSelectedGame] = useState(null);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [iframeLoading, setIframeLoading] = useState(true);
  const [iframeKey, setIframeKey] = useState(0);
  const containerRef = useRef(null);

  // Set default game dari data console atau initialGame yang dipilih
  useEffect(() => {
    if (!consoleData) return;
    if (initialGame) {
      setSelectedGame(initialGame);
    } else if (consoleData.gameLinks && consoleData.gameLinks.length > 0) {
      setSelectedGame(consoleData.gameLinks[0]);
    } else {
      setSelectedGame({
        title: `${consoleData.name} Online Hub`,
        embedUrl: consoleData.defaultIframeUrl,
        genre: 'Classic',
        rating: 5.0,
      });
    }
    setIframeLoading(true);
  }, [consoleData, initialGame]);

  // Record play stat jika ada id game
  useEffect(() => {
    if (selectedGame?.id) {
      api.post(`/consoles/links/${selectedGame.id}/play`).catch(() => {});
    }
  }, [selectedGame]);

  // Handle Fullscreen
  const toggleFullscreen = () => {
    if (!containerRef.current) return;
    if (!document.fullscreenElement) {
      containerRef.current.requestFullscreen().then(() => setIsFullscreen(true)).catch(() => {});
    } else {
      document.exitFullscreen().then(() => setIsFullscreen(false)).catch(() => {});
    }
  };

  useEffect(() => {
    const handleFsChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };
    document.addEventListener('fullscreenchange', handleFsChange);
    return () => document.removeEventListener('fullscreenchange', handleFsChange);
  }, []);

  // Close on Escape (jika tidak sedang dalam browser fullscreen)
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && !document.fullscreenElement) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  if (!consoleData) return null;

  const currentEmbedUrl = resolveGameUrl(selectedGame?.embedUrl || consoleData.defaultIframeUrl);
  const isHttpParent =
    typeof window !== 'undefined' && window.location.protocol === 'http:';
  const isDragonBallBlocked =
    typeof currentEmbedUrl === 'string' && currentEmbedUrl.includes('dragonballbt3.online');
  const isNfsSecureContextBlocked =
    isHttpParent && typeof currentEmbedUrl === 'string' && currentEmbedUrl.includes('web.nfsmwo.com');
  const isIframeBlockedDomain = isDragonBallBlocked || isNfsSecureContextBlocked;

  const handleReloadIframe = () => {
    setIframeLoading(true);
    setIframeKey((prev) => prev + 1);
  };

  return (
    <div
      ref={containerRef}
      className="fixed inset-0 z-50 bg-black/95 flex flex-col overflow-hidden animate-in fade-in duration-200 select-none"
    >
      {/* Top Gaming HUD Bar */}
      <div className="h-14 sm:h-16 px-4 bg-gradient-to-r from-gaming-darkest via-slate-900 to-gaming-darkest border-b border-cyan-500/30 flex items-center justify-between gap-3 shrink-0 shadow-lg z-30">
        {/* Left: Console & Game Info */}
        <div className="flex items-center gap-3 min-w-0">
          {consoleData.logoUrl ? (
            <div className="h-10 w-12 rounded-xl bg-slate-950/80 border border-slate-800 p-1 flex items-center justify-center shrink-0 shadow-sm">
              <img
                src={consoleData.logoUrl}
                alt={consoleData.shortName}
                className="max-h-8 max-w-full object-contain filter drop-shadow-md"
                onError={(e) => {
                  e.currentTarget.style.display = 'none';
                  if (e.currentTarget.nextSibling) {
                    e.currentTarget.nextSibling.style.display = 'flex';
                  }
                }}
              />
              <span className="hidden items-center justify-center font-orbitron font-black text-xs text-sky-300">
                {consoleData.shortName.substring(0, 3)}
              </span>
            </div>
          ) : (
            <div
              className="w-9 h-9 rounded-xl flex items-center justify-center font-orbitron font-black text-xs text-white shrink-0 shadow-md border"
              style={{
                backgroundColor: consoleData.themeColor || '#00f0ff',
                borderColor: 'rgba(255,255,255,0.3)',
              }}
            >
              {consoleData.shortName.substring(0, 3)}
            </div>
          )}

          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <span className="font-orbitron font-bold text-xs sm:text-sm text-white truncate">
                {selectedGame?.title || consoleData.name}
              </span>
              <span className="hidden md:inline-flex px-2 py-0.5 rounded text-[10px] font-orbitron font-bold bg-cyan-950/80 border border-cyan-500/40 text-cyan-300">
                {consoleData.shortName}
              </span>
            </div>
            <p className="text-[11px] text-slate-400 font-tech truncate hidden sm:block">
              {consoleData.manufacturer} • {consoleData.generation} • Rating: ⭐ {selectedGame?.rating || '4.9'}
            </p>
          </div>
        </div>

        {/* Center: Game Selector Dropdown (jika console punya banyak game di MySQL) */}
        {consoleData.gameLinks && consoleData.gameLinks.length > 1 && (
          <div className="hidden lg:flex items-center gap-1.5 glass-panel px-3 py-1 rounded-xl border border-slate-700">
            <ListFilter className="w-3.5 h-3.5 text-cyan-400" />
            <span className="text-[11px] text-slate-400 font-tech">Pilih Game:</span>
            <select
              value={selectedGame?.id || ''}
              onChange={(e) => {
                const target = consoleData.gameLinks.find((g) => g.id === parseInt(e.target.value, 10));
                if (target) {
                  setSelectedGame(target);
                  setIframeLoading(true);
                }
              }}
              className="bg-transparent text-xs font-orbitron font-bold text-cyan-300 focus:outline-none cursor-pointer"
            >
              {consoleData.gameLinks.map((g) => (
                <option key={g.id} value={g.id} className="bg-slate-900 text-white">
                  {g.title} ({g.genre})
                </option>
              ))}
            </select>
          </div>
        )}

        {/* Right: Actions */}
        <div className="flex items-center gap-1.5 sm:gap-2">
          {/* Kelola Link MySQL Button */}
          <button
            onClick={() => onOpenManageLinks(consoleData)}
            className="px-2.5 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-cyan-300 text-xs font-tech font-bold rounded-xl border border-slate-700 flex items-center gap-1.5 transition-all cursor-pointer"
            title="Kelola & Tambah Link Database MySQL"
          >
            <Plus className="w-3.5 h-3.5 text-cyan-400" />
            <span className="hidden sm:inline">Kelola Link</span>
          </button>

          {/* Reload Iframe */}
          <button
            onClick={handleReloadIframe}
            className="p-2 text-slate-300 hover:text-cyan-400 hover:bg-slate-800 rounded-xl transition-colors cursor-pointer"
            title="Reload Game / Iframe"
          >
            <RotateCw className="w-4 h-4" />
          </button>

          {/* Open in New Window */}
          <a
            href={currentEmbedUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="px-2.5 py-1.5 bg-sky-500/20 hover:bg-sky-500 text-sky-300 hover:text-slate-950 border border-sky-400/40 rounded-xl text-xs font-orbitron font-bold flex items-center gap-1.5 transition-all cursor-pointer"
            title="Buka Langsung di Tab Baru (Solusi jika diblokir X-Frame-Options)"
          >
            <ExternalLink className="w-3.5 h-3.5" />
            <span className="hidden md:inline">Tab Baru</span>
          </a>

          {/* Toggle Fullscreen */}
          <button
            onClick={toggleFullscreen}
            className="p-2 text-slate-300 hover:text-cyan-400 hover:bg-slate-800 rounded-xl transition-colors cursor-pointer"
            title={isFullscreen ? 'Keluar Layar Penuh' : 'Layar Penuh (Fullscreen)'}
          >
            {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
          </button>

          {/* Close Modal */}
          <button
            onClick={onClose}
            className="p-2 text-red-400 hover:text-white hover:bg-red-600 rounded-xl transition-all cursor-pointer shadow-md"
            title="Tutup Game (Esc)"
          >
            <X className="w-4 h-4 stroke-[2.5]" />
          </button>
        </div>
      </div>

      {/* Main Iframe Canvas Display Area */}
      <div className="flex-1 relative bg-black flex items-center justify-center overflow-hidden">
        {isIframeBlockedDomain ? (
          <div className="w-full h-full bigpicture-bg flex items-center justify-center p-6">
            <div className="max-w-lg w-full rounded-3xl bg-[#071428]/95 border border-sky-400/35 shadow-[0_20px_60px_rgba(14,165,233,0.3)] p-6 sm:p-8 text-center space-y-5">
              {selectedGame?.coverImage && (
                <div className="w-full h-44 rounded-2xl overflow-hidden border border-sky-400/30">
                  <img
                    src={selectedGame.coverImage}
                    alt={selectedGame.title}
                    className="w-full h-full object-cover"
                  />
                </div>
              )}
              <div className="space-y-2">
                <h3 className="font-orbitron font-black text-xl text-white">
                  {selectedGame?.title || consoleData.name}
                </h3>
                <p className="text-xs sm:text-sm font-tech text-sky-200/80">
                  {isNfsSecureContextBlocked ? (
                    <>
                      Game ini (<code className="text-sky-300">web.nfsmwo.com</code>) membutuhkan{' '}
                      <code className="text-sky-300">HTTPS Secure Context</code> untuk Web Crypto API, sehingga perlu dibuka langsung di tab baru saat portal diakses lewat <code className="text-sky-300">HTTP</code>.
                    </>
                  ) : (
                    <>
                      Server game ini (<code className="text-sky-300">dragonballbt3.online</code>) mengaktifkan proteksi{' '}
                      <code className="text-sky-300">X-Frame-Options: sameorigin</code> sehingga browser melarangnya tampil di dalam iframe.
                    </>
                  )}
                </p>
              </div>
              <a
                href={currentEmbedUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={playClickSound}
                className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-2xl font-orbitron font-black text-xs sm:text-sm text-white bg-gradient-to-r from-blue-600 via-sky-500 to-cyan-500 hover:from-blue-500 hover:to-cyan-400 border border-sky-300/60 shadow-[0_0_25px_rgba(56,189,248,0.5)] transition-all"
              >
                <ExternalLink className="w-4 h-4" />
                <span>BUKA &amp; MAINKAN DI TAB BARU</span>
              </a>
            </div>
          </div>
        ) : (
          <>
            {/* Loading Spinner */}
            {iframeLoading && (
              <div className="absolute inset-0 z-10 bg-gaming-darkest/90 backdrop-blur-xs flex flex-col items-center justify-center p-4">
                <div className="w-16 h-16 rounded-2xl bg-cyan-950/80 border-2 border-cyan-400 flex items-center justify-center mb-4 shadow-neon-cyan animate-pulse">
                  <Gamepad2 className="w-8 h-8 text-cyan-400" />
                </div>
                <Loader2 className="w-7 h-7 text-cyan-400 animate-spin mb-3" />
                <h3 className="font-orbitron font-bold text-white text-base tracking-wide">
                  MEMUAT GAME EMULATOR...
                </h3>
                <p className="text-xs text-slate-400 font-tech mt-1 max-w-sm text-center">
                  Menghubungkan ke web game source dari database MySQL. Tunggu sejenak hingga aset game siap dimainkan.
                </p>
              </div>
            )}

            {/* The Iframe Container */}
            <iframe
              key={iframeKey}
              src={currentEmbedUrl}
              title={selectedGame?.title || consoleData.name}
              onLoad={() => setIframeLoading(false)}
              className="w-full h-full border-0"
              allow="autoplay; fullscreen; gamepad; midi"
              allowFullScreen
            />

            {/* Quick Fallback Notice for X-Frame-Options / SameOrigin Sites */}
            <div className="absolute top-3 right-3 z-20 flex items-center gap-2 px-3 py-1.5 rounded-xl bg-[#071428]/90 backdrop-blur-md border border-sky-400/30 text-[11px] font-tech text-sky-200 shadow-lg">
              <span className="hidden sm:inline">Layar kosong / diblokir situs asal?</span>
              <a
                href={currentEmbedUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="px-2.5 py-1 rounded-lg bg-sky-500 hover:bg-sky-400 text-slate-950 font-orbitron font-bold text-[10px] flex items-center gap-1 transition-colors"
              >
                <ExternalLink className="w-3 h-3" />
                <span>Buka di Tab Baru</span>
              </a>
            </div>
          </>
        )}

        {/* Floating Game Switcher Pill (untuk mobile / tablet jika ada banyak game) */}
        {consoleData.gameLinks && consoleData.gameLinks.length > 1 && (
          <div className="absolute bottom-4 left-4 z-20 flex lg:hidden items-center gap-1.5 glass-panel px-3 py-1.5 rounded-2xl border border-cyan-500/30">
            <Tv className="w-3.5 h-3.5 text-cyan-400" />
            <select
              value={selectedGame?.id || ''}
              onChange={(e) => {
                const target = consoleData.gameLinks.find((g) => g.id === parseInt(e.target.value, 10));
                if (target) {
                  setSelectedGame(target);
                  setIframeLoading(true);
                }
              }}
              className="bg-transparent text-xs font-orbitron font-bold text-cyan-300 focus:outline-none cursor-pointer max-w-[180px] truncate"
            >
              {consoleData.gameLinks.map((g) => (
                <option key={g.id} value={g.id} className="bg-slate-900 text-white">
                  {g.title}
                </option>
              ))}
            </select>
          </div>
        )}
      </div>

      {/* Prominent Footer Saat Bermain dengan WAKTU SHALAT DI TENGAH FOOTER (Sesuai Permintaan User!) */}
      <div className="h-14 sm:h-16 px-4 sm:px-6 bg-gradient-to-r from-gaming-darkest via-slate-900 to-gaming-darkest border-t-2 border-cyan-500/40 flex items-center justify-between gap-3 shadow-[0_-8px_30px_rgba(0,0,0,0.8)] shrink-0 z-30">
        {/* Left: Game & Emulation Status */}
        <div className="flex items-center gap-2.5 text-xs font-tech text-slate-300 min-w-0">
          <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse shadow-md shrink-0" />
          <span className="font-orbitron font-bold text-white truncate hidden sm:inline">
            {selectedGame?.title || consoleData.name}
          </span>
          <span className="text-[11px] text-cyan-400 font-semibold hidden md:inline">
            • Mode Bermain Aktif
          </span>
        </div>

        {/* Center: WAKTU SHALAT DI TENGAH FOOTER */}
        <div className="flex items-center justify-center">
          <HeaderPrayerClock onTriggerAdzanAlert={onTriggerAdzanAlert} />
        </div>

        {/* Right: Info Database & Controls */}
        <div className="flex items-center gap-2 text-xs font-tech text-slate-400 shrink-0">
          <span className="hidden lg:inline text-[11px] bg-slate-800/90 text-slate-300 px-2.5 py-1 rounded-xl border border-slate-700">
            Tersimpan di MySQL
          </span>
          <button
            onClick={onClose}
            className="px-3 py-1 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-orbitron font-semibold rounded-xl border border-slate-700 transition-colors cursor-pointer"
          >
            Tutup
          </button>
        </div>
      </div>
    </div>
  );
};

export default GameIframeModal;
