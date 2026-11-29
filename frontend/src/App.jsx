import React, { useState, useEffect } from 'react';
import { 
  Gamepad2, 
  Layers, 
  Box, 
  RotateCw,
  Sparkles, 
  LayoutGrid,
  Volume2,
  VolumeX,
  ShieldCheck,
  ShieldAlert,
  LogOut,
  User,
  Lock,
  Menu,
  X,
  Clock,
  Compass
} from 'lucide-react';
import api from './services/api';
import ThreeCanvas from './components/ThreeCanvas';
import ConsoleFlexWrapList from './components/ConsoleFlexWrapList';
import HeaderPrayerClock from './components/HeaderPrayerClock';
import ConsoleDetailModal from './components/ConsoleDetailModal';
import GameIframeModal from './components/GameIframeModal';
import AdzanAlertModal from './components/AdzanAlertModal';
import ManageLinksModal from './components/ManageLinksModal';
import AdminLoginModal from './components/AdminLoginModal';
import { bgmPlayer, playClickSound } from './utils/audioSystem';

const App = () => {
  const [consoles, setConsoles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [viewMode, setViewMode] = useState('2d'); // '2d' (Default Flex-Wrap List) | '3d' (Three.js Minecraft Walk)
  const [activeHubConsole, setActiveHubConsole] = useState(null); // Console popup (List Game DB + Explore Web)
  const [playingGame, setPlayingGame] = useState(null); // { console, game } for GameIframeModal
  const [manageLinksConsole, setManageLinksConsole] = useState(null);
  const [adzanAlert, setAdzanAlert] = useState(null);
  const [bgmPlaying, setBgmPlaying] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Superadmin Auth State
  const [isAdmin, setIsAdmin] = useState(false);
  const [adminUser, setAdminUser] = useState(null);
  const [loginModalOpen, setLoginModalOpen] = useState(false);

  // Inisialisasi token & sesi Superadmin dari localStorage
  useEffect(() => {
    const token = localStorage.getItem('gameportal_admin_token');
    const storedUser = localStorage.getItem('gameportal_admin_user');
    if (token) {
      setIsAdmin(true);
      if (storedUser) {
        try {
          setAdminUser(JSON.parse(storedUser));
        } catch (e) {}
      }
    }
  }, []);

  const fetchConsoles = async () => {
    setLoading(true);
    try {
      const res = await api.get('/consoles');
      if (res.data.success) {
        setConsoles(res.data.consoles || []);
      }
    } catch (err) {
      console.error('Gagal mengambil data console:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchConsoles();

    // Guard bgmPlayer.subscribe agar tidak error jika browser memakai HMR cache
    if (bgmPlayer && typeof bgmPlayer.subscribe === 'function') {
      const unsub = bgmPlayer.subscribe((playing) => {
        setBgmPlaying(Boolean(playing));
      });
      return () => unsub();
    }
  }, []);

  const handleToggleBgm = () => {
    playClickSound();
    if (bgmPlayer && typeof bgmPlayer.toggle === 'function') {
      const isNowPlaying = bgmPlayer.toggle();
      setBgmPlaying(isNowPlaying);
    }
  };

  const handleSelectConsole = (consoleItem) => {
    playClickSound();
    // Buka popup modal hub konsol (Tab Game DB & Tab Explore Luar)
    setActiveHubConsole(consoleItem);
  };

  const handleLaunchGame = (consoleData, gameOrPortal) => {
    // Tutup hub popup dan langsung jalankan di Fullscreen Iframe Player
    setActiveHubConsole(null);
    setPlayingGame({
      console: consoleData,
      game: gameOrPortal,
    });
  };

  const handleAdminLogout = () => {
    playClickSound();
    localStorage.removeItem('gameportal_admin_token');
    localStorage.removeItem('gameportal_admin_user');
    setIsAdmin(false);
    setAdminUser(null);
  };

  return (
    <div className="relative w-screen h-screen bigpicture-bg text-slate-100 overflow-hidden flex flex-col select-none">
      {/* Top Header: Brand (Left) • Desktop Prayer Clock (Center) • Desktop Controls & Mobile Hamburger (Right) */}
      <header className="h-16 px-4 sm:px-6 bg-[#061328]/90 backdrop-blur-xl border-b border-sky-400/25 flex items-center justify-between gap-3 z-30 shrink-0 select-none shadow-[0_4px_24px_rgba(3,10,24,0.6)]">
        {/* Left: Brand Logo & Title */}
        <div className="flex items-center gap-2.5 sm:gap-3 shrink-0">
          <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-2xl bg-gradient-to-tr from-blue-600 to-sky-400 p-0.5 shadow-[0_0_20px_rgba(56,189,248,0.45)] flex items-center justify-center shrink-0">
            <div className="w-full h-full bg-[#061328] rounded-[14px] flex items-center justify-center">
              <Gamepad2 className="w-5 h-5 text-sky-400" />
            </div>
          </div>
          <div>
            <h1 className="font-orbitron font-black text-sm sm:text-base tracking-wider text-white flex items-center gap-1.5">
              <span>GAMEPORTAL</span>
              <span className="text-[9px] px-1.5 py-0.5 rounded font-orbitron font-bold bg-sky-500 text-slate-950">
                BIG PICTURE
              </span>
            </h1>
            <p className="text-[10px] text-sky-200/65 font-tech hidden lg:block">
              26 Console Retro & Modern • Big Picture Blue Edition
            </p>
          </div>
        </div>

        {/* Center (Desktop Only): Minimalist Floating Prayer Clock */}
        <div className="hidden md:flex items-center justify-center">
          <HeaderPrayerClock onTriggerAdzanAlert={(prayer) => setAdzanAlert(prayer)} />
        </div>

        {/* Right (Desktop Only): Superadmin Mode • BGM Music Toggle • View Switcher (2D vs 3D) • Refresh */}
        <div className="hidden md:flex items-center gap-2 shrink-0">
          {/* Superadmin Mode Indicator / Login Button */}
          {isAdmin ? (
            <div className="flex items-center gap-1">
              <div 
                className="px-3 py-1.5 rounded-xl text-xs font-orbitron font-bold flex items-center gap-1.5 bg-amber-500/20 text-amber-300 border border-amber-500/60 shadow-[0_0_12px_rgba(245,158,11,0.25)]"
                title={`Login sebagai: ${adminUser?.name || 'Superadmin'}`}
              >
                <ShieldCheck className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                <span>SUPERADMIN</span>
              </div>
              <button
                onClick={handleAdminLogout}
                className="p-1.5 text-slate-400 hover:text-red-400 hover:bg-red-950/40 rounded-xl transition-colors cursor-pointer border border-transparent hover:border-red-500/30"
                title="Keluar dari Mode Superadmin"
              >
                <LogOut className="w-3.5 h-3.5" />
              </button>
            </div>
          ) : (
            <button
              onClick={() => {
                playClickSound();
                setLoginModalOpen(true);
              }}
              className="px-3 py-1.5 rounded-xl text-xs font-orbitron font-semibold flex items-center gap-1.5 bg-slate-900/80 hover:bg-slate-800 text-slate-400 hover:text-amber-300 border border-slate-800 hover:border-amber-500/40 transition-all cursor-pointer"
              title="Login Superadmin untuk Input & Kelola Link Game"
            >
              <Lock className="w-3.5 h-3.5 text-amber-400 shrink-0" />
              <span>Admin Login</span>
            </button>
          )}

          {/* Retro Chiptune / Synthwave BGM Button */}
          <button
            onClick={handleToggleBgm}
            className={`px-3 py-1.5 rounded-xl text-xs font-orbitron font-bold flex items-center gap-1.5 transition-all cursor-pointer border ${
              bgmPlaying
                ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/60 shadow-[0_0_15px_rgba(16,185,129,0.3)]'
                : 'bg-slate-900/80 text-slate-400 border-slate-800 hover:text-white'
            }`}
            title="Nyalakan / Matikan Musik Background Game (Chiptune Synthwave)"
          >
            {bgmPlaying ? (
              <>
                <Volume2 className="w-3.5 h-3.5 text-emerald-400 animate-pulse shrink-0" />
                <span>BGM: ON</span>
                <span className="flex gap-0.5 items-end h-3 shrink-0">
                  <span className="w-0.5 h-2 bg-emerald-400 animate-pulse" />
                  <span className="w-0.5 h-3 bg-emerald-400 animate-pulse delay-75" />
                  <span className="w-0.5 h-1.5 bg-emerald-400 animate-pulse delay-150" />
                </span>
              </>
            ) : (
              <>
                <VolumeX className="w-3.5 h-3.5 shrink-0" />
                <span>BGM: OFF</span>
              </>
            )}
          </button>

          {/* Mode Switcher: Big Picture 2D vs 3D */}
          <div className="bg-[#081933]/90 p-1 rounded-2xl flex items-center border border-blue-500/30 shrink-0">
            {/* Big Picture 2D Mode (Default) */}
            <button
              onClick={() => {
                playClickSound();
                setViewMode('2d');
              }}
              className={`px-3 py-1.5 rounded-xl text-xs font-orbitron font-bold flex items-center gap-1.5 transition-all cursor-pointer ${
                viewMode === '2d'
                  ? 'bg-gradient-to-r from-blue-600 to-sky-500 text-white shadow-[0_0_16px_rgba(56,189,248,0.45)]'
                  : 'text-sky-200/70 hover:text-white'
              }`}
              title="Mode Big Picture 2D"
            >
              <LayoutGrid className="w-3.5 h-3.5 shrink-0" />
              <span>Big Picture</span>
            </button>

            {/* 3D Walkthrough Minecraft Three.js */}
            <button
              onClick={() => {
                playClickSound();
                setViewMode('3d');
              }}
              className={`px-3 py-1.5 rounded-xl text-xs font-orbitron font-bold flex items-center gap-1.5 transition-all cursor-pointer ${
                viewMode === '3d'
                  ? 'bg-gradient-to-r from-blue-600 to-cyan-500 text-white shadow-[0_0_16px_rgba(56,189,248,0.45)]'
                  : 'text-sky-200/70 hover:text-white'
              }`}
              title="Mode 3D: Minecraft Walkthrough Navigation & Space Hub"
            >
              <Box className="w-3.5 h-3.5 shrink-0" />
              <span>Mode 3D</span>
            </button>
          </div>

          {/* Refresh DB Button */}
          <button
            onClick={() => {
              playClickSound();
              fetchConsoles();
            }}
            className="p-2 text-slate-400 hover:text-cyan-400 hover:bg-slate-800 rounded-xl transition-colors cursor-pointer shrink-0"
            title="Refresh Data dari MySQL"
          >
            <RotateCw className="w-4 h-4" />
          </button>
        </div>

        {/* Right (Mobile Only): Hamburger Menu Button (Sesuai Permintaan User: "bikin hamburger menu aja kalo di mobile.. jam shalat juga masukin ke hamburger menu") */}
        <div className="flex md:hidden items-center gap-2 shrink-0">
          <button
            onClick={() => {
              playClickSound();
              setMobileMenuOpen(!mobileMenuOpen);
            }}
            className={`px-3 py-1.5 rounded-xl border flex items-center gap-1.5 text-xs font-orbitron font-bold transition-all cursor-pointer ${
              mobileMenuOpen 
                ? 'bg-cyan-500 text-black border-cyan-400 shadow-neon-cyan' 
                : 'bg-slate-900/90 text-cyan-300 border-cyan-500/40 shadow-sm'
            }`}
            title="Buka Menu & Waktu Shalat"
          >
            {mobileMenuOpen ? <X className="w-4 h-4 stroke-[2.5]" /> : <Menu className="w-4 h-4 stroke-[2.5]" />}
            <span>{mobileMenuOpen ? 'TUTUP' : 'MENU'}</span>
          </button>
        </div>
      </header>

      {/* MOBILE SLIDE-DOWN HAMBURGER DRAWER (Sesuai Permintaan User) */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-40 bg-black/80 backdrop-blur-md flex flex-col justify-start p-4 pt-20 animate-in fade-in duration-150 md:hidden overflow-y-auto">
          <div className="w-full max-w-sm mx-auto bg-slate-950/95 border border-cyan-500/40 rounded-3xl p-5 space-y-4 shadow-2xl relative animate-in zoom-in-95 duration-150">
            {/* Header Drawer */}
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <span className="font-orbitron font-black text-sm text-cyan-300 flex items-center gap-1.5">
                <Compass className="w-4 h-4 text-cyan-400" />
                <span>MENU KONTROL & PENGATURAN</span>
              </span>
              <button
                onClick={() => {
                  playClickSound();
                  setMobileMenuOpen(false);
                }}
                className="w-7 h-7 rounded-lg bg-slate-800 flex items-center justify-center text-slate-400 hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* 1. Waktu Shalat Otomatis (Dimasukkan ke Hamburger Menu Sesuai Permintaan User) */}
            <div>
              <span className="text-[10px] font-orbitron font-bold text-slate-400 block mb-1.5 tracking-wider uppercase">
                ⏰ Waktu Shalat Otomatis (Subang / Indonesia)
              </span>
              <HeaderPrayerClock 
                isMobilePanel={true}
                onTriggerAdzanAlert={(prayer) => {
                  setMobileMenuOpen(false);
                  setAdzanAlert(prayer);
                }} 
              />
            </div>

            {/* 2. Switcher Mode 2D vs 3D */}
            <div>
              <span className="text-[10px] font-orbitron font-bold text-slate-400 block mb-1.5 tracking-wider uppercase">
                🕹️ Pilihan Mode Tampilan
              </span>
              <div className="grid grid-cols-2 gap-2">
                <button
                  onClick={() => {
                    playClickSound();
                    setViewMode('2d');
                    setMobileMenuOpen(false);
                  }}
                  className={`py-2.5 px-3 rounded-xl font-orbitron font-bold text-xs flex items-center justify-center gap-1.5 transition-all border ${
                    viewMode === '2d'
                      ? 'bg-cyan-500 text-black border-cyan-400 shadow-neon-cyan'
                      : 'bg-slate-900 text-slate-300 border-slate-800'
                  }`}
                >
                  <LayoutGrid className="w-4 h-4" />
                  <span>Mode 2D</span>
                </button>

                <button
                  onClick={() => {
                    playClickSound();
                    setViewMode('3d');
                    setMobileMenuOpen(false);
                  }}
                  className={`py-2.5 px-3 rounded-xl font-orbitron font-bold text-xs flex items-center justify-center gap-1.5 transition-all border ${
                    viewMode === '3d'
                      ? 'bg-purple-600 text-white border-purple-400 shadow-neon-purple'
                      : 'bg-slate-900 text-slate-300 border-slate-800'
                  }`}
                >
                  <Box className="w-4 h-4" />
                  <span>Mode 3D</span>
                </button>
              </div>
            </div>

            {/* 3. Background Music (BGM) */}
            <div>
              <span className="text-[10px] font-orbitron font-bold text-slate-400 block mb-1.5 tracking-wider uppercase">
                🎵 Musik Latar Game (Chiptune Synthwave)
              </span>
              <button
                onClick={handleToggleBgm}
                className={`w-full py-2.5 px-3.5 rounded-xl font-orbitron font-bold text-xs flex items-center justify-between border transition-all ${
                  bgmPlaying
                    ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/60 shadow-[0_0_15px_rgba(16,185,129,0.25)]'
                    : 'bg-slate-900 text-slate-400 border-slate-800'
                }`}
              >
                <div className="flex items-center gap-2">
                  {bgmPlaying ? <Volume2 className="w-4 h-4 text-emerald-400 animate-pulse" /> : <VolumeX className="w-4 h-4" />}
                  <span>Musik Background</span>
                </div>
                <span className="px-2 py-0.5 rounded text-[10px] bg-slate-950 font-bold border border-slate-800">
                  {bgmPlaying ? 'AKTIF (ON)' : 'MATI (OFF)'}
                </span>
              </button>
            </div>

            {/* 4. Superadmin Mode */}
            <div>
              <span className="text-[10px] font-orbitron font-bold text-slate-400 block mb-1.5 tracking-wider uppercase">
                👑 Hak Akses Superadmin
              </span>
              {isAdmin ? (
                <div className="p-3 rounded-xl bg-amber-500/15 border border-amber-500/40 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <ShieldCheck className="w-4 h-4 text-amber-400" />
                    <div>
                      <div className="text-xs font-orbitron font-bold text-amber-300">Superadmin Aktif</div>
                      <div className="text-[10px] text-slate-400 font-tech">Bisa input link game ke database</div>
                    </div>
                  </div>
                  <button
                    onClick={() => {
                      handleAdminLogout();
                      setMobileMenuOpen(false);
                    }}
                    className="px-2.5 py-1 rounded-lg bg-red-950/80 hover:bg-red-900 text-red-300 text-xs font-tech font-bold border border-red-500/40"
                  >
                    Keluar
                  </button>
                </div>
              ) : (
                <button
                  onClick={() => {
                    playClickSound();
                    setMobileMenuOpen(false);
                    setLoginModalOpen(true);
                  }}
                  className="w-full py-2.5 px-3.5 rounded-xl bg-slate-900 hover:bg-slate-850 text-slate-300 hover:text-amber-300 border border-slate-800 hover:border-amber-500/40 font-orbitron font-semibold text-xs flex items-center justify-center gap-2 transition-all cursor-pointer"
                >
                  <Lock className="w-4 h-4 text-amber-400" />
                  <span>Login Superadmin</span>
                </button>
              )}
            </div>

            {/* 5. Refresh Data Button */}
            <button
              onClick={() => {
                playClickSound();
                fetchConsoles();
                setMobileMenuOpen(false);
              }}
              className="w-full py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-400 hover:text-white border border-slate-800 text-xs font-tech font-bold flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
            >
              <RotateCw className="w-3.5 h-3.5" />
              <span>Segarkan Data Database</span>
            </button>
          </div>
        </div>
      )}

      {/* Main Interactive Viewport */}
      <main className="flex-1 relative overflow-hidden">
        {loading ? (
          <div className="w-full h-full flex flex-col items-center justify-center p-4">
            <div className="w-14 h-14 rounded-2xl bg-cyan-950/80 border border-cyan-400 flex items-center justify-center mb-3 shadow-neon-cyan animate-pulse">
              <Gamepad2 className="w-7 h-7 text-cyan-400 animate-spin" />
            </div>
            <p className="font-orbitron font-bold text-sm text-cyan-300">
              MEMUAT 26 CONSOLE TERSIMPAN DI MYSQL...
            </p>
          </div>
        ) : (
          <>
            {/* Mode 2D: Big Picture All-Games Library */}
            {viewMode === '2d' && (
              <div className="w-full h-full overflow-y-auto">
                <ConsoleFlexWrapList
                  consoles={consoles}
                  onSelectConsole={handleSelectConsole}
                  onLaunchGame={handleLaunchGame}
                />
              </div>
            )}

            {/* Mode 3D: Minecraft-Style Walkthrough Navigation */}
            {viewMode === '3d' && (
              <ThreeCanvas
                consoles={consoles}
                onSelectConsole={handleSelectConsole}
              />
            )}
          </>
        )}
      </main>

      {/* 1. Pop-up List Game di Database & Explore Web Luar */}
      {activeHubConsole && (
        <ConsoleDetailModal
          consoleData={activeHubConsole}
          isAdmin={isAdmin}
          onRequireAdminLogin={() => setLoginModalOpen(true)}
          onClose={() => setActiveHubConsole(null)}
          onLaunchGame={handleLaunchGame}
          onOpenManageLinks={(c) => {
            if (isAdmin) {
              setManageLinksConsole(c);
            }
          }}
        />
      )}

      {/* 2. Fullscreen Iframe Game Player Popup */}
      {playingGame && (
        <GameIframeModal
          consoleData={playingGame.console}
          initialGame={playingGame.game}
          onClose={() => setPlayingGame(null)}
          onOpenManageLinks={(c) => {
            if (isAdmin) {
              setManageLinksConsole(c);
            }
          }}
          onTriggerAdzanAlert={(prayer) => setAdzanAlert(prayer)}
        />
      )}

      {/* 3. Superadmin Login Modal */}
      <AdminLoginModal
        isOpen={loginModalOpen}
        onClose={() => setLoginModalOpen(false)}
        onLoginSuccess={(user) => {
          setIsAdmin(true);
          setAdminUser(user);
        }}
      />

      {/* 4. Adzan Alert Modal */}
      {adzanAlert && (
        <AdzanAlertModal
          prayerInfo={adzanAlert}
          onClose={() => setAdzanAlert(null)}
        />
      )}

      {/* 5. Manage Game Links MySQL Modal (Hanya Superadmin) */}
      {manageLinksConsole && (
        <ManageLinksModal
          consoleData={manageLinksConsole}
          onClose={() => setManageLinksConsole(null)}
          onRefreshConsoles={fetchConsoles}
        />
      )}
    </div>
  );
};

export default App;
