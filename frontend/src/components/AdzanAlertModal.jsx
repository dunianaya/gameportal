import React, { useEffect } from 'react';
import { Bell, X, Check, Clock, Volume2 } from 'lucide-react';

const AdzanAlertModal = ({ prayerInfo, onClose }) => {
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  if (!prayerInfo) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-4 animate-in fade-in duration-200"
      onClick={onClose}
    >
      <div
        className="glass-panel-glow max-w-md w-full rounded-3xl border-2 border-amber-400/80 shadow-[0_0_50px_rgba(245,158,11,0.35)] overflow-hidden animate-in zoom-in-95 duration-200"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Banner Glow Header */}
        <div className="p-6 bg-gradient-to-b from-amber-950/80 via-slate-900 to-gaming-darkest border-b border-amber-500/30 text-center relative">
          <button
            onClick={onClose}
            className="absolute top-4 right-4 p-1.5 text-slate-400 hover:text-white rounded-full bg-slate-800/60 hover:bg-slate-700 transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>

          {/* Mosque / Islamic Cyber Glow Icon */}
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-amber-500 to-amber-300 text-gaming-darkest flex items-center justify-center mx-auto mb-3.5 shadow-[0_0_25px_rgba(245,158,11,0.6)] animate-pulse">
            <span className="text-3xl">🕌</span>
          </div>

          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-500/20 border border-amber-400/50 text-amber-300 text-xs font-orbitron font-bold mb-2">
            <Bell className="w-3.5 h-3.5 animate-bounce" />
            <span>PENGINGAT WAKTU SHALAT</span>
          </div>

          <h2 className="text-2xl font-orbitron font-black text-white tracking-wide">
            WAKTU ADZAN {prayerInfo.name.toUpperCase()}
          </h2>
          <p className="text-amber-400 font-orbitron font-bold text-sm mt-1 flex items-center justify-center gap-1.5">
            <Clock className="w-4 h-4" />
            <span>Pukul {prayerInfo.time} WIB</span>
          </p>
        </div>

        {/* Message Body */}
        <div className="p-6 space-y-4 text-center">
          <p className="text-sm text-slate-200 font-medium leading-relaxed bg-slate-900/80 p-4 rounded-2xl border border-slate-800">
            "Waktu shalat <strong>{prayerInfo.name}</strong> telah tiba. Yuk istirahat sejenak dari bermain game, ambil air wudhu, dan tunaikan shalat tepat waktu."
          </p>

          <p className="text-xs text-slate-400 font-tech">
            {prayerInfo.isTest
              ? '✨ Ini adalah pratinjau tes pengingat adzan otomatis.'
              : 'Game dapat dijeda kapan saja. Ibadah nomor satu, gaming tetap seru!'}
          </p>

          {/* Action Buttons */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
            <button
              onClick={onClose}
              className="w-full sm:w-auto px-6 py-2.5 bg-gradient-to-r from-amber-500 to-amber-400 hover:from-amber-400 hover:to-amber-300 text-gaming-darkest font-orbitron font-black text-xs rounded-xl shadow-[0_0_20px_rgba(245,158,11,0.4)] transition-all cursor-pointer flex items-center justify-center gap-2"
            >
              <Check className="w-4 h-4 stroke-[3]" />
              <span>Siap, Saya Mau Shalat Dulu</span>
            </button>

            <button
              onClick={onClose}
              className="w-full sm:w-auto px-4 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-tech font-semibold rounded-xl border border-slate-700 transition-colors cursor-pointer"
            >
              Tutup Pengingat
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdzanAlertModal;

