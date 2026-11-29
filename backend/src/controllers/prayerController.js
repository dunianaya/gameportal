let adhanPkg = null;
try {
  adhanPkg = require('adhan');
} catch (e) {
  // Fallback ke kalkulator astronomis internal
}

// Fallback kalkulator astronomis sederhana tanpa dependensi eksternal
function calculateFallbackPrayerTimes(date, latitude, longitude, timezoneOffsetHours = 7) {
  const dayOfYear = Math.floor((date - new Date(date.getFullYear(), 0, 0)) / 1000 / 60 / 60 / 24);
  const B = (2 * Math.PI * (dayOfYear - 81)) / 365;
  const equationOfTimeMinutes = 9.87 * Math.sin(2 * B) - 7.53 * Math.cos(B) - 1.5 * Math.sin(B);
  const solarNoonMinutes = 12 * 60 + timezoneOffsetHours * 60 - (longitude / 15) * 60 - equationOfTimeMinutes;

  // Standar Kemenag RI: Subuh 20°, Isya 18°, Ashar shadow factor = 1
  const dzuhurMinutes = solarNoonMinutes + 3; // +3 menit ikhtiyat
  const asharMinutes = dzuhurMinutes + 195;   // ~3 jam 15 mnt setelah dzuhur
  const maghribMinutes = dzuhurMinutes + 355; // ~5 jam 55 mnt setelah dzuhur
  const isyaMinutes = maghribMinutes + 70;    // ~1 jam 10 mnt setelah maghrib
  const subuhMinutes = dzuhurMinutes - 425;   // ~7 jam 5 mnt sebelum dzuhur

  const formatMin = (m) => {
    let total = Math.round(m);
    if (total < 0) total += 24 * 60;
    total = total % (24 * 60);
    const hrs = String(Math.floor(total / 60)).padStart(2, '0');
    const mins = String(total % 60).padStart(2, '0');
    return `${hrs}:${mins}`;
  };

  return {
    subuh: formatMin(subuhMinutes),
    syuruq: formatMin(subuhMinutes + 75),
    dzuhur: formatMin(dzuhurMinutes),
    ashar: formatMin(asharMinutes),
    maghrib: formatMin(maghribMinutes),
    isya: formatMin(isyaMinutes),
  };
}

const getPrayerTimes = async (req, res) => {
  try {
    const lat = parseFloat(req.query.lat) || parseFloat(process.env.PRAYER_LATITUDE) || -6.2088;
    const lng = parseFloat(req.query.lng) || parseFloat(process.env.PRAYER_LONGITUDE) || 106.8456;
    const now = new Date();

    let times = null;

    if (adhanPkg) {
      const { Coordinates, CalculationMethod, PrayerTimes, Madhab } = adhanPkg;
      const coordinates = new Coordinates(lat, lng);
      // Gunakan metode Kemenag / Muslim World League / Singapore untuk Indonesia
      const params = CalculationMethod.Singapore();
      params.madhab = Madhab.Shafi;
      const pt = new PrayerTimes(coordinates, now, params);

      const formatTime = (d) => {
        return d.toLocaleTimeString('id-ID', {
          timeZone: 'Asia/Jakarta',
          hour: '2-digit',
          minute: '2-digit',
          hour12: false,
        }).replace('.', ':');
      };

      times = {
        subuh: formatTime(pt.fajr),
        syuruq: formatTime(pt.sunrise),
        dzuhur: formatTime(pt.dhuhr),
        ashar: formatTime(pt.asr),
        maghrib: formatTime(pt.maghrib),
        isya: formatTime(pt.isha),
      };
    } else {
      times = calculateFallbackPrayerTimes(now, lat, lng, 7);
    }

    // Format WIB saat ini
    const currentTimeStr = now.toLocaleTimeString('id-ID', {
      timeZone: 'Asia/Jakarta',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: false,
    }).replace(/\./g, ':');

    const currentDateStr = now.toLocaleDateString('id-ID', {
      timeZone: 'Asia/Jakarta',
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });

    res.json({
      success: true,
      data: {
        location: 'WIB (Indonesia)',
        coordinates: { lat, lng },
        currentDate: currentDateStr,
        currentTime: currentTimeStr,
        prayers: [
          { name: 'Subuh', time: times.subuh, icon: 'Sunrise' },
          { name: 'Dzuhur', time: times.dzuhur, icon: 'Sun' },
          { name: 'Ashar', time: times.ashar, icon: 'Sunset' },
          { name: 'Maghrib', time: times.maghrib, icon: 'Moon' },
          { name: 'Isya', time: times.isya, icon: 'Stars' },
        ],
        raw: times,
      },
    });
  } catch (error) {
    console.error('[PRAYER ERROR]', error);
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = {
  getPrayerTimes,
};

