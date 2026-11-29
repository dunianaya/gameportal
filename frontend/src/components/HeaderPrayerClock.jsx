import React, { useState, useEffect, useRef } from 'react';
import { Clock, Bell, Volume2, VolumeX, Sparkles, ChevronDown, ChevronUp } from 'lucide-react';
import { getLocalPrayerTimes, playPrayerChime } from '../utils/prayerTimes';
import api from '../services/api';

const HeaderPrayerClock = ({ onTriggerAdzanAlert, isMobilePanel = false }) => {
  const [currentTime, setCurrentTime] = useState(new Date());
  const [prayers, setPrayers] = useState([]);
  const [nextPrayer, setNextPrayer] = useState(null);
  const [timeRemaining, setTimeRemaining] = useState('');
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [lastAlertedPrayer, setLastAlertedPrayer] = useState(null);
  const [showDropdown, setShowDropdown] = useState(false);
  const dropdownRef = useRef(null);

  // 1. Fetch & Calculate Prayer Times
  useEffect(() => {
    const localList = getLocalPrayerTimes();
    setPrayers(localList);

    api.get('/prayer-times')
      .then((res) => {
        if (res.data?.success && res.data.data?.raw) {
          const raw = res.data.data.raw;
          setPrayers([
            { name: 'Subuh', time: raw.subuh },
            { name: 'Dzuhur', time: raw.dzuhur },
            { name: 'Ashar', time: raw.ashar },
            { name: 'Maghrib', time: raw.maghrib },
            { name: 'Isya', time: raw.isya },
          ]);
        }
      })
      .catch(() => {});
  }, []);

  // 2. Real-time Clock & Auto Adzan Detection
  useEffect(() => {
    const timer = setInterval(() => {
      const now = new Date();
      setCurrentTime(now);

      if (prayers.length === 0) return;

      const currentMinutes = now.getHours() * 60 + now.getMinutes();
      const currentSeconds = now.getSeconds();

      let upcoming = null;
      let minDiff = Infinity;

      for (const p of prayers) {
        if (p.name === 'Syuruq') continue;

        const [h, m] = p.time.split(':').map(Number);
        const pMinutes = h * 60 + m;
        let diff = pMinutes - currentMinutes;

        // Cek detik awal adzan masuk
        if (diff === 0 && currentSeconds < 10 && lastAlertedPrayer !== p.name) {
          setLastAlertedPrayer(p.name);
          if (soundEnabled) playPrayerChime();
          if (onTriggerAdzanAlert) onTriggerAdzanAlert(p);
        }

        if (diff <= 0) diff += 24 * 60;

        if (diff < minDiff) {
          minDiff = diff;
          upcoming = p;
        }
      }

      setNextPrayer(upcoming);

      if (upcoming) {
        const [uh, um] = upcoming.time.split(':').map(Number);
        let targetMs = new Date(now.getFullYear(), now.getMonth(), now.getDate(), uh, um, 0).getTime();
        if (targetMs <= now.getTime()) {
          targetMs += 24 * 60 * 60 * 1000;
        }
        const diffMs = targetMs - now.getTime();
        const remH = Math.floor(diffMs / (1000 * 60 * 60));
        const remM = Math.floor((diffMs % (1000 * 60 * 60)) / (1000 * 60));
        const remS = Math.floor((diffMs % (1000 * 60)) / 1000);

        setTimeRemaining(
          `${String(remH).padStart(2, '0')}:${String(remM).padStart(2, '0')}:${String(remS).padStart(2, '0')}`
        );
      }
    }, 1000);

    return () => clearInterval(timer);
  }, [prayers, lastAlertedPrayer, soundEnabled, onTriggerAdzanAlert]);

  // Click outside to close dropdown
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setShowDropdown(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const timeString = currentTime.toLocaleTimeString('id-ID', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  }).replace(/\./g, ':');

  const testAdzanManual = (e) => {
    e.stopPropagation();
    if (soundEnabled) playPrayerChime();
    if (onTriggerAdzanAlert) {
      onTriggerAdzanAlert({
        name: nextPrayer?.name || 'Dzuhur',
        time: timeString.substring(0, 5),
        isTest: true,
      });
    }
  };

  // MODE 1: EMBEDDED INSIDE MOBILE HAMBURGER MENU (Sesuai Permintaan User)
  if (isMobilePanel) {
    return (
      <div className="w-full glass-panel-glow rounded-2xl p-3.5 border border-cyan-500/40 shadow-neon-cyan select-none">
        {/* Header: Clock WIB & Next Prayer Countdown */}
        <div className="flex items-center justify-between pb-2.5 mb-2.5 border-b border-slate-800">
          <div className="flex items-center gap-2">
            <Clock className="w-4 h-4 text-cyan-400 animate-spin-slow" />
            <span className="font-orbitron font-bold text-sm text-white">{timeString}</span>
            <span className="text-[10px] text-cyan-300 font-tech font-bold px-1.5 py-0.2 rounded bg-cyan-950/80 border border-cyan-500/30">
              WIB
            </span>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              onClick={() => setSoundEnabled(!soundEnabled)}
              className={`p-1.5 rounded-lg text-xs transition-colors cursor-pointer ${
                soundEnabled ? 'text-cyan-400 bg-cyan-950/60' : 'text-slate-500 bg-slate-800'
              }`}
              title={soundEnabled ? 'Suara Adzan Aktif' : 'Suara Adzan Senyap'}
            >
              {soundEnabled ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
            </button>
            <button
              onClick={testAdzanManual}
              className="px-2 py-1 text-[10px] font-orbitron font-semibold text-cyan-300 bg-cyan-950/80 border border-cyan-500/40 rounded-lg hover:bg-cyan-900 transition-all flex items-center gap-1 cursor-pointer"
            >
              <Bell className="w-3 h-3 text-amber-400" />
              <span>Tes</span>
            </button>
          </div>
        </div>

        {/* Next Prayer Highlight Banner */}
        {nextPrayer && (
          <div className="mb-2.5 px-3 py-1.5 rounded-xl bg-gradient-to-r from-amber-950/60 to-slate-900 border border-amber-500/30 flex items-center justify-between">
            <span className="text-amber-400 font-orbitron font-bold text-xs flex items-center gap-1.5">
              <span>🕌 Menuju {nextPrayer.name}</span>
              <span className="text-slate-400 text-[10px] font-tech">({nextPrayer.time})</span>
            </span>
            <span className="font-orbitron font-black text-xs text-cyan-300 bg-slate-950 px-2 py-0.5 rounded-md border border-cyan-500/40">
              {timeRemaining || '00:00:00'}
            </span>
          </div>
        )}

        {/* 5 Prayers Grid */}
        <div className="grid grid-cols-5 gap-1 text-center">
          {prayers
            .filter((p) => p.name !== 'Syuruq')
            .map((p) => {
              const isNext = nextPrayer?.name === p.name;
              return (
                <div
                  key={p.name}
                  className={`p-1.5 rounded-xl border transition-all ${
                    isNext
                      ? 'bg-gradient-to-b from-cyan-950 to-slate-900 border-cyan-400 shadow-neon-cyan'
                      : 'bg-slate-900/80 border-slate-800/80'
                  }`}
                >
                  <span
                    className={`block font-tech text-[10px] uppercase font-bold ${
                      isNext ? 'text-amber-300' : 'text-slate-400'
                    }`}
                  >
                    {p.name}
                  </span>
                  <span
                    className={`block font-orbitron font-bold text-xs mt-0.5 ${
                      isNext ? 'text-cyan-300' : 'text-slate-200'
                    }`}
                  >
                    {p.time}
                  </span>
                </div>
              );
            })}
        </div>
      </div>
    );
  }

  // MODE 2: MINIMALIST FLOATING PILL UNTUK DESKTOP HEADER
  return (
    <div ref={dropdownRef} className="relative select-none">
      {/* Minimalist Center Header Pill */}
      <div
        onClick={() => setShowDropdown(!showDropdown)}
        className="glass-panel px-2 sm:px-3 py-1 sm:py-1.5 rounded-full border border-cyan-500/40 hover:border-cyan-400/80 shadow-neon-cyan flex items-center gap-1.5 sm:gap-2.5 cursor-pointer transition-all duration-200 group max-w-full shrink-0"
        title="Klik untuk melihat jadwal 5 waktu shalat"
      >
        {/* Real-time Clock */}
        <div className="flex items-center gap-1 text-[11px] sm:text-xs font-orbitron font-bold text-white tracking-wider">
          <Clock className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-cyan-400 group-hover:animate-spin shrink-0" />
          <span className="hidden sm:inline">{timeString}</span>
          <span className="sm:hidden">{timeString.substring(0, 5)}</span>
          <span className="text-[9px] sm:text-[10px] text-cyan-300 font-tech hidden sm:inline">WIB</span>
        </div>

        <span className="w-px h-3 bg-slate-700 shrink-0" />

        {/* Next Prayer Countdown Pill */}
        {nextPrayer && (
          <div className="flex items-center gap-1 sm:gap-1.5 text-xs shrink-0">
            <span className="text-amber-400 font-orbitron font-bold text-[10px] sm:text-[11px] flex items-center gap-0.5 sm:gap-1">
              <span>🕌 {nextPrayer.name}</span>
              <span className="text-slate-400 text-[10px] font-tech hidden md:inline">({nextPrayer.time})</span>
            </span>
            <span className="font-orbitron font-bold text-[9px] sm:text-[10px] text-cyan-300 bg-slate-900/90 px-1 sm:px-1.5 py-0.5 rounded border border-cyan-500/30">
              {timeRemaining || '00:00:00'}
            </span>
          </div>
        )}

        {/* Dropdown Toggle indicator */}
        <div className="text-slate-400 group-hover:text-white transition-colors shrink-0">
          {showDropdown ? <ChevronUp className="w-3 h-3 sm:w-3.5 sm:h-3.5" /> : <ChevronDown className="w-3 h-3 sm:w-3.5 sm:h-3.5" />}
        </div>
      </div>

      {/* Sleek Minimalist Dropdown Schedule Popover */}
      {showDropdown && (
        <div className="absolute top-11 left-1/2 -translate-x-1/2 z-50 glass-panel-glow w-72 sm:w-80 rounded-2xl p-3 border border-cyan-500/40 shadow-2xl animate-in zoom-in-95 duration-150">
          <div className="flex items-center justify-between border-b border-slate-800 pb-2 mb-2.5">
            <span className="text-xs font-orbitron font-bold text-cyan-300 flex items-center gap-1.5">
              <Sparkles className="w-3 h-3 text-amber-400" />
              <span>Jadwal Waktu Shalat Hari Ini</span>
            </span>
            <button
              onClick={(e) => {
                e.stopPropagation();
                setSoundEnabled(!soundEnabled);
              }}
              className={`p-1 rounded-lg text-xs transition-colors cursor-pointer ${
                soundEnabled ? 'text-cyan-400 hover:bg-cyan-950/60' : 'text-slate-500 hover:bg-slate-800'
              }`}
              title={soundEnabled ? 'Suara Adzan Aktif' : 'Suara Adzan Senyap'}
            >
              {soundEnabled ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
            </button>
          </div>

          {/* 5 Prayers Grid */}
          <div className="grid grid-cols-5 gap-1 text-center">
            {prayers
              .filter((p) => p.name !== 'Syuruq')
              .map((p) => {
                const isNext = nextPrayer?.name === p.name;
                return (
                  <div
                    key={p.name}
                    className={`p-1.5 rounded-xl border transition-all ${
                      isNext
                        ? 'bg-gradient-to-b from-cyan-950 to-slate-900 border-cyan-400 shadow-neon-cyan'
                        : 'bg-slate-900/60 border-slate-800/80 hover:border-slate-700'
                    }`}
                  >
                    <span
                      className={`block font-tech text-[10px] uppercase font-bold ${
                        isNext ? 'text-amber-300' : 'text-slate-400'
                      }`}
                    >
                      {p.name}
                    </span>
                    <span
                      className={`block font-orbitron font-bold text-xs mt-0.5 ${
                        isNext ? 'text-cyan-300' : 'text-slate-200'
                      }`}
                    >
                      {p.time}
                    </span>
                  </div>
                );
              })}
          </div>

          {/* Footer Action: Test Alert Button */}
          <div className="mt-2.5 pt-2 border-t border-slate-800/80 flex items-center justify-between text-[11px] text-slate-400 font-tech">
            <span>Alert otomatis saat adzan</span>
            <button
              onClick={testAdzanManual}
              className="px-2.5 py-1 text-[10px] font-orbitron font-semibold text-cyan-400 bg-cyan-950/80 hover:bg-cyan-900 border border-cyan-500/40 rounded-lg transition-all cursor-pointer flex items-center gap-1 shadow-sm"
            >
              <Bell className="w-3 h-3 text-amber-400" />
              <span>Tes Alert</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default HeaderPrayerClock;

