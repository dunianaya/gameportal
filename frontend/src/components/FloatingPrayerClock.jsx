import React, { useState, useEffect } from 'react';
import { Clock, Bell, Volume2, VolumeX, ChevronDown, ChevronUp, Sparkles, MapPin } from 'lucide-react';
import { getLocalPrayerTimes, playPrayerChime } from '../utils/prayerTimes';
import api from '../services/api';

const FloatingPrayerClock = ({ onTriggerAdzanAlert }) => {
  const [currentTime, setCurrentTime] = useState(new Date());
  const [prayers, setPrayers] = useState([]);
  const [nextPrayer, setNextPrayer] = useState(null);
  const [timeRemaining, setTimeRemaining] = useState('');
  const [isExpanded, setIsExpanded] = useState(true);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [lastAlertedPrayer, setLastAlertedPrayer] = useState(null);

  // 1. Fetch & Calculate Prayer Times
  useEffect(() => {
    // Ambil data lokal instan
    const localList = getLocalPrayerTimes();
    setPrayers(localList);

    // Sync ke backend jika ada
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
      .catch(() => {
        // Fallback tetap jalan dari perhitungan astronomis lokal
      });
  }, []);

  // 2. Real-time Clock & Prayer Time Detection Loop
  useEffect(() => {
    const timer = setInterval(() => {
      const now = new Date();
      setCurrentTime(now);

      if (prayers.length === 0) return;

      const currentMinutes = now.getHours() * 60 + now.getMinutes();
      const currentSeconds = now.getSeconds();

      // Cari waktu shalat berikutnya
      let upcoming = null;
      let minDiff = Infinity;

      for (const p of prayers) {
        if (p.name === 'Syuruq') continue; // Syuruq bukan waktu shalat fardhu

        const [h, m] = p.time.split(':').map(Number);
        const pMinutes = h * 60 + m;
        let diff = pMinutes - currentMinutes;

        // Cek apakah waktu shalat tepat sedang masuk sekarang (menit ini)
        if (diff === 0 && currentSeconds < 10 && lastAlertedPrayer !== p.name) {
          setLastAlertedPrayer(p.name);
          if (soundEnabled) {
            playPrayerChime();
          }
          if (onTriggerAdzanAlert) {
            onTriggerAdzanAlert(p);
          }
        }

        if (diff <= 0) {
          diff += 24 * 60; // Hari berikutnya
        }

        if (diff < minDiff) {
          minDiff = diff;
          upcoming = p;
        }
      }

      setNextPrayer(upcoming);

      // Hitung sisa waktu mundur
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

  const timeString = currentTime.toLocaleTimeString('id-ID', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  }).replace(/\./g, ':');

  const testAdzanManual = () => {
    if (soundEnabled) playPrayerChime();
    if (onTriggerAdzanAlert) {
      onTriggerAdzanAlert({
        name: nextPrayer?.name || 'Dzuhur',
        time: timeString.substring(0, 5),
        isTest: true,
      });
    }
  };

  return (
    <div className="fixed top-4 right-4 z-40 select-none">
      <div className="glass-panel-glow rounded-2xl border border-cyan-500/40 shadow-neon-cyan overflow-hidden w-72 sm:w-80 transition-all duration-300">
        {/* Header HUD Bar */}
        <div className="px-3.5 py-2.5 bg-gradient-to-r from-gaming-dark to-slate-900 flex items-center justify-between border-b border-cyan-500/20">
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse shadow-md" />
            <div className="flex flex-col">
              <span className="font-orbitron font-bold text-xs text-cyan-300 tracking-wider flex items-center gap-1">
                <Clock className="w-3.5 h-3.5 text-cyan-400" />
                <span>WIB • {timeString}</span>
              </span>
              <span className="text-[10px] text-slate-400 font-tech flex items-center gap-1">
                <MapPin className="w-2.5 h-2.5 text-slate-500" /> Waktu Shalat Otomatis
              </span>
            </div>
          </div>

          <div className="flex items-center gap-1">
            <button
              onClick={() => setSoundEnabled(!soundEnabled)}
              className={`p-1.5 rounded-lg text-xs transition-colors cursor-pointer ${
                soundEnabled ? 'text-cyan-400 hover:bg-cyan-950/60' : 'text-slate-500 hover:bg-slate-800'
              }`}
              title={soundEnabled ? 'Suara Adzan Aktif' : 'Suara Adzan Senyap'}
            >
              {soundEnabled ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
            </button>

            <button
              onClick={() => setIsExpanded(!isExpanded)}
              className="p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 transition-colors cursor-pointer"
            >
              {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
            </button>
          </div>
        </div>

        {/* Live Countdown to Next Prayer */}
        {nextPrayer && (
          <div className="px-3.5 py-1.5 bg-cyan-950/50 flex items-center justify-between text-xs border-b border-cyan-500/20">
            <span className="text-slate-300 font-tech font-semibold flex items-center gap-1.5">
              <Sparkles className="w-3 h-3 text-amber-400" />
              Menuju <strong className="text-amber-400 font-orbitron">{nextPrayer.name}</strong>:
            </span>
            <span className="font-orbitron font-bold text-cyan-300 tracking-widest text-[11px] bg-slate-900/90 px-2 py-0.5 rounded border border-cyan-500/30">
              {timeRemaining || '00:00:00'}
            </span>
          </div>
        )}

        {/* Expanded Prayer List (Subuh, Dzuhur, Ashar, Maghrib, Isya) */}
        {isExpanded && (
          <div className="p-3 space-y-2 bg-gaming-darkest/95">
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
                      <span className={`block font-tech text-[10px] uppercase font-bold ${
                        isNext ? 'text-amber-300' : 'text-slate-400'
                      }`}>
                        {p.name}
                      </span>
                      <span className={`block font-orbitron font-bold text-xs mt-0.5 ${
                        isNext ? 'text-cyan-300' : 'text-slate-200'
                      }`}>
                        {p.time}
                      </span>
                    </div>
                  );
                })}
            </div>

            {/* Test Alert Button */}
            <div className="pt-1 flex items-center justify-between gap-2">
              <span className="text-[10px] text-slate-400 font-tech">
                Alert popup saat adzan
              </span>
              <button
                onClick={testAdzanManual}
                className="px-2.5 py-1 text-[10px] font-orbitron font-semibold text-cyan-400 bg-cyan-950/70 hover:bg-cyan-900/80 border border-cyan-500/40 rounded-lg transition-all cursor-pointer flex items-center gap-1"
                title="Coba notifikasi adzan"
              >
                <Bell className="w-3 h-3 text-amber-400" />
                <span>Tes Alert</span>
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default FloatingPrayerClock;

