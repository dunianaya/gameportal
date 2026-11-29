// Perhitungan Waktu Shalat Astronomis Presisi Tinggi (Standar Kemenag RI / Jakarta / Subang WIB)
export function getLocalPrayerTimes(date = new Date(), lat = -6.2088, lng = 106.8456, timezone = 7) {
  const dayOfYear = Math.floor((date - new Date(date.getFullYear(), 0, 0)) / 1000 / 60 / 60 / 24);
  const B = (2 * Math.PI * (dayOfYear - 81)) / 365;
  const equationOfTimeMinutes = 9.87 * Math.sin(2 * B) - 7.53 * Math.cos(B) - 1.5 * Math.sin(B);
  const solarNoonMinutes = 12 * 60 + timezone * 60 - (lng / 15) * 60 - equationOfTimeMinutes;

  // Sudut Deklinasi Matahari
  const delta = 23.45 * Math.sin((360 / 365) * (dayOfYear + 284) * (Math.PI / 180));
  const deltaRad = delta * (Math.PI / 180);
  const latRad = lat * (Math.PI / 180);

  // Fungsi sudut waktu (Hour Angle)
  const calcHourAngle = (altitudeDeg) => {
    const altRad = altitudeDeg * (Math.PI / 180);
    const cosHA = (Math.sin(altRad) - Math.sin(latRad) * Math.sin(deltaRad)) / (Math.cos(latRad) * Math.cos(deltaRad));
    if (cosHA > 1) return 0;
    if (cosHA < -1) return 180;
    return (Math.acos(cosHA) * 180) / Math.PI;
  };

  // Standar Kemenag: Subuh -20°, Isya -18°, Terbit/Maghrib -0.833°
  const haSubuh = calcHourAngle(-20);
  const haSunrise = calcHourAngle(-0.833);
  const haMaghrib = calcHourAngle(-0.833);
  const haIsya = calcHourAngle(-18);

  // Ashar: bayangan objek = panjang objek + bayangan saat zawal
  const noonSunAltitude = 90 - Math.abs(lat - delta);
  const noonSunAltRad = noonSunAltitude * (Math.PI / 180);
  const minShadow = 1 / Math.tan(noonSunAltRad);
  const asharAltRad = Math.atan(1 / (1 + minShadow));
  const asharAltDeg = (asharAltRad * 180) / Math.PI;
  const haAshar = calcHourAngle(asharAltDeg);

  // Konversi ke menit dari tengah malam (dengan ikhtiyat 2-3 menit)
  const subuhMin = solarNoonMinutes - (haSubuh * 4) + 2;
  const syuruqMin = solarNoonMinutes - (haSunrise * 4) - 2;
  const dzuhurMin = solarNoonMinutes + 3;
  const asharMin = solarNoonMinutes + (haAshar * 4) + 2;
  const maghribMin = solarNoonMinutes + (haMaghrib * 4) + 3;
  const isyaMin = solarNoonMinutes + (haIsya * 4) + 2;

  const toTimeObj = (name, totalMinutes, icon) => {
    let m = Math.round(totalMinutes);
    if (m < 0) m += 24 * 60;
    m = m % (24 * 60);
    const hours = Math.floor(m / 60);
    const mins = m % 60;
    const timeStr = `${String(hours).padStart(2, '0')}:${String(mins).padStart(2, '0')}`;
    return {
      name,
      time: timeStr,
      minutes: m,
      icon,
    };
  };

  return [
    toTimeObj('Subuh', subuhMin, 'Sunrise'),
    toTimeObj('Syuruq', syuruqMin, 'Sun'),
    toTimeObj('Dzuhur', dzuhurMin, 'Sun'),
    toTimeObj('Ashar', asharMin, 'Sunset'),
    toTimeObj('Maghrib', maghribMin, 'Moon'),
    toTimeObj('Isya', isyaMin, 'Stars'),
  ];
}

// Suara Chime Audio Alert Waktu Shalat via Web Audio API (tanpa butuh file mp3 eksternal)
export function playPrayerChime() {
  try {
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    if (!AudioContext) return;
    const ctx = new AudioContext();

    const notes = [440, 554.37, 659.25, 880]; // A4, C#5, E5, A5
    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, ctx.currentTime + idx * 0.25);

      gain.gain.setValueAtTime(0, ctx.currentTime + idx * 0.25);
      gain.gain.linearRampToValueAtTime(0.25, ctx.currentTime + idx * 0.25 + 0.05);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + idx * 0.25 + 1.2);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start(ctx.currentTime + idx * 0.25);
      osc.stop(ctx.currentTime + idx * 0.25 + 1.3);
    });
  } catch (err) {
    console.log('Audio chime not allowed or failed:', err);
  }
}

